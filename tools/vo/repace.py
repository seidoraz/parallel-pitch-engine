"""
Re-pace a long voiceover WITHOUT a re-record, and move the shot plan with it.

  python3 tools/vo/repace.py tools/vo/specs/var-v7.json [--dry] [--force]

Spec (JSON; paths relative to the repo root):
  {
    "vo":     "src/episodes/vo/VarWorldCups6.json",   # {durs, words, lines, chapters}
    "audio":  "public/vo/VarWorldCups6.mp3",
    "plan":   "docs/var-shots-v6.json",               # optional: {shots: [one entry per VO line]}
    "script": "docs/var-script-v6.json",              # optional: the TTS script, for each chapter's current end gap
    "chapters": {"c7_rapid": {"tempo": 1.10, "gap": 0.25}, "c2_1966": {"gap": 0.6}},
    "lines": [
      {"i": 15, "pre": 0.6, "post": 0.7},              # by index ...
      {"match": "VAR says goal", "pre": 0.5},          # ... or by the start of the line's text
      {"match": "And that trophy cabinet", "split": {"word": "It's", "pause": 0.9}}
    ]
  }

  chapters.<id>.tempo  speed factor (1.10 = 10 % faster): the chapter's audio is time-stretched with ffmpeg atempo
                       (pitch preserved); every time inside the chapter's lines is multiplied by 1/tempo.
  chapters.<id>.gap    the chapter's NEW end gap, in the sense of the TTS script's `gap` (silence added after the
                       chapter's last line on top of the line's own tail). The current gap comes from `script`
                       (or chapters.<id>.fromGap). Only silence is trimmed/added at the very end of the last line.
  lines[].pre          seconds of silence inserted BEFORE line i: that line's times move later by `pre`, its dur grows.
  lines[].post         seconds of silence held AFTER line i (its dur grows; its times do not move).
  lines[].split        {word, pause}: silence inserted INSIDE the line, in the gap before `word` (first match of the
                       word in the line): the words from there on and every plan time at/after that point move later.

Plan remapping (per affected line, f = the line's own time map old -> new, in line/shot seconds):
  * top-level shot-second fields: ui[] t/at/rowAt/countAt/revealAt/flips[].t/items[].flipAt, punch[].t, stingAt[],
    acts.<id>[].t, add.{fx,sfx,cues,shake,marks,props,ui}[].t, patch.{camera[].t, freezeAt, freezeCam.t, ui, fx, ...},
    dur fields as intervals (new dur = f(t+dur) - f(t)); `dur` >= 50 (always-on badges) and negative `t` are kept.
    var `at` follows the interpreter's rule: shot seconds when at > t, else relative to t.
  * cuts[].at -> f(at) (a cut at 0 stays at 0); every time inside a cut segment is segment seconds:
    rel -> f(at + rel) - at'.
  * `args` (anywhere: args.shot, args.inner, split a/b, ...) are macro seconds and are NOT touched: the retime
    rescales them to the new line length.
  * shot `dur` = the new VO line length.
Writes the audio, the VO JSON and the plan in place; the previous versions go to <file>.pre-repace.<ext>.
A VO JSON that already carries `repaced` is refused unless --force (re-applying would double the stretch).
"""
import copy, hashlib, json, os, subprocess, sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SR = 44100
BIG_DUR = 50.0  # ui dur at or above this = "always on" (badges): never remapped
EPS = 1e-9


# ------------------------------------------------------------------ the per-line time map

class LineMap:
    """old line seconds -> new line seconds: x / tempo, then +split pause at/after `split_at` (old seconds),
    then +pre. `dur` = new line length; `old` = old line length."""

    def __init__(self, old, tempo=1.0, pre=0.0, post=0.0, split_at=None, split=0.0, gap_delta=0.0):
        self.old, self.tempo, self.pre, self.post = old, tempo, pre, post
        self.split_at, self.split = split_at, split
        self.gap_delta = gap_delta  # change of the trailing silence (new seconds)
        self.dur = round(old / tempo + gap_delta + (split if split_at is not None else 0.0) + pre + post, 3)
        self.clamped = []

    @property
    def identity(self):
        return abs(self.tempo - 1) < EPS and self.pre == 0 and self.post == 0 and self.split_at is None and self.gap_delta == 0

    def __call__(self, t, note=True):
        u = t / self.tempo
        if self.split_at is not None and t >= self.split_at - EPS:
            u += self.split
        u += self.pre
        # a time past the new end (the end gap was shortened) is pulled inside the line
        lim = self.dur - 0.02
        if u > lim:
            if note:
                self.clamped.append((round(t, 3), round(u, 3)))
            u = lim
        return u


# ------------------------------------------------------------------ plan remapping

def r3(x):
    return round(x + 0.0, 3)


def _iv(o, f):
    """remap an object's t (and dur as an interval); f is a time map in the object's own clock"""
    if not isinstance(o, dict):
        return o
    o = dict(o)
    t = o.get('t')
    if isinstance(t, (int, float)) and not isinstance(t, bool):
        if t >= 0:
            nt = f(t)
            d = o.get('dur')
            if isinstance(d, (int, float)) and not isinstance(d, bool) and d < BIG_DUR:
                o['dur'] = r3(max(0.01, f(t + d, False) - nt))
            o['t'] = r3(nt)
    return o


def remap_ui(u, f):
    if not isinstance(u, dict):
        return u
    t0 = u.get('t', 0) if isinstance(u.get('t'), (int, float)) else 0
    o = _iv(u, f)
    nt0 = o.get('t', 0) if isinstance(o.get('t'), (int, float)) else 0
    typ = o.get('type')
    at = o.get('at')
    if isinstance(at, (int, float)) and at < BIG_DUR:
        if typ == 'var' and 't' in u and at <= t0:
            o['at'] = r3(f(t0 + at) - nt0)  # relative to the overlay (old rule)
        else:
            o['at'] = r3(f(at)) if at >= 0 else at  # shot seconds (counter, var at > t, ...)
    if isinstance(o.get('rowAt'), list):
        o['rowAt'] = [r3(f(x)) for x in o['rowAt']]
    if typ == 'decide':
        n = o.get('count', 3)
        c0 = o.get('countAt', t0 + 0.7)
        if isinstance(o.get('countAt'), (int, float)):
            o['countAt'] = r3(f(o['countAt']))
        if isinstance(o.get('revealAt'), (int, float)):
            o['revealAt'] = r3(f(o['revealAt']))
        if isinstance(o.get('step'), (int, float)):
            o['step'] = r3((f(c0 + n * o['step'], False) - f(c0, False)) / n)
    if isinstance(o.get('flips'), list):
        o['flips'] = [{**x, 't': r3(f(x['t']))} if isinstance(x, dict) and isinstance(x.get('t'), (int, float)) else x for x in o['flips']]
    if isinstance(o.get('items'), list):  # pre-expanded tally: flipAt is relative to the overlay
        o['items'] = [{**x, 'flipAt': r3(f(t0 + x['flipAt']) - nt0)} if isinstance(x, dict) and isinstance(x.get('flipAt'), (int, float)) else x for x in o['items']]
    return o


EVENT_LISTS = ('fx', 'sfx', 'cues', 'shake', 'marks', 'props')


def remap_add(add, f):
    if not isinstance(add, dict):
        return add
    o = dict(add)
    for k in EVENT_LISTS:
        if isinstance(o.get(k), list):
            o[k] = [_iv(x, f) for x in o[k]]
    if isinstance(o.get('ui'), list):
        o['ui'] = [remap_ui(u, f) for u in o['ui']]
    return o


def remap_dress(d, f):
    """the shot-level keys a plan shot or a cut segment may carry (never `args`)"""
    o = dict(d)
    if isinstance(o.get('ui'), list):
        o['ui'] = [remap_ui(u, f) for u in o['ui']]
    if isinstance(o.get('punch'), list):
        o['punch'] = [{**p, 't': r3(f(p['t']))} for p in o['punch']]
    if isinstance(o.get('stingAt'), list):
        o['stingAt'] = [r3(f(x)) for x in o['stingAt']]
    if isinstance(o.get('acts'), dict):
        o['acts'] = {k: [_iv(a, f) for a in v] if isinstance(v, list) else v for k, v in o['acts'].items()}
    if isinstance(o.get('add'), dict):
        o['add'] = remap_add(o['add'], f)
    if isinstance(o.get('camera'), list):  # cut segments: camera keys in segment seconds
        o['camera'] = [_iv(k, f) for k in o['camera']]
    if isinstance(o.get('patch'), dict):
        p = dict(o['patch'])
        if isinstance(p.get('camera'), list):
            p['camera'] = [_iv(k, f) for k in p['camera']]
        if isinstance(p.get('freezeAt'), (int, float)):
            p['freezeAt'] = r3(f(p['freezeAt']))
        if isinstance(p.get('freezeCam'), dict):
            p['freezeCam'] = _iv(p['freezeCam'], f)
        if isinstance(p.get('ui'), list):
            p['ui'] = [remap_ui(u, f) for u in p['ui']]
        for k in EVENT_LISTS:
            if isinstance(p.get(k), list):
                p[k] = [_iv(x, f) for x in p[k]]
        if isinstance(p.get('stingAt'), list):
            p['stingAt'] = [r3(f(x)) for x in p['stingAt']]
        if isinstance(p.get('punch'), list):
            p['punch'] = [{**q, 't': r3(f(q['t']))} for q in p['punch']]
        o['patch'] = p
    return o


def remap_shot(shot, m):
    """one plan entry through LineMap m (args untouched)"""
    if m.identity:
        return shot
    s = remap_dress(shot, m)
    if isinstance(shot.get('cuts'), list):
        cuts = []
        for c in shot['cuts']:
            a = c['at']
            na = 0.0 if a <= EPS else r3(m(a))
            g = (lambda a, na: (lambda rel, note=True: m(a + rel, note) - na))(a, na)
            nc = remap_dress(c, g)
            nc['at'] = na
            cuts.append(nc)
        s['cuts'] = cuts
    s['dur'] = m.dur
    return s


# ------------------------------------------------------------------ audio

def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def atempo(x, k):
    if abs(k - 1) < EPS:
        return x
    chain = []
    r = k
    while r > 2.0:
        chain.append('atempo=2.0'); r /= 2.0
    while r < 0.5:
        chain.append('atempo=0.5'); r /= 0.5
    chain.append(f'atempo={r:.6f}')
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', ','.join(chain), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         input=x.astype(np.float32).tobytes(), check=True, capture_output=True).stdout
    y = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).copy()
    return fit(y, int(round(len(x) / k)))


def fit(x, n):
    if len(x) >= n:
        return x[:n]
    return np.concatenate([x, np.zeros((n - len(x), 2), np.float32)])


def fade_edges(x, i, ms=5):
    """5 ms fade-out before and fade-in after sample i (where silence gets inserted), so the cut never clicks"""
    k = int(SR * ms / 1000)
    a = max(0, i - k)
    x[a:i] *= np.linspace(1, 0, i - a, dtype=np.float32)[:, None]
    b = min(len(x), i + k)
    x[i:b] *= np.linspace(0, 1, b - i, dtype=np.float32)[:, None]
    return x


def silence(sec):
    return np.zeros((int(round(sec * SR)), 2), np.float32)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12) if len(x) else -240.0


# ------------------------------------------------------------------ main

def find_line(lines, spec):
    if 'i' in spec:
        return spec['i']
    hits = [i for i, l in enumerate(lines) if l.startswith(spec['match'])] or [i for i, l in enumerate(lines) if spec['match'] in l]
    if len(hits) != 1:
        raise SystemExit(f'repace: "{spec["match"]}" matches lines {hits}')
    return hits[0]


def build_maps(vo, spec, script=None):
    durs, lines, chapters = vo['durs'], vo['lines'], vo['chapters']
    starts = np.concatenate([[0], np.cumsum(durs)])
    chap_of, last_of = {}, {}
    for c in chapters:
        i0 = int(round(np.searchsorted(starts, c['start'] - 1e-6)))
        for i in range(i0, i0 + c['n']):
            chap_of[i] = c['id']
        last_of[c['id']] = i0 + c['n'] - 1
    old_gap = {c['id']: c.get('gap') for c in (script or {}).get('chapters', [])}
    per = {i: {'tempo': 1.0, 'pre': 0.0, 'post': 0.0, 'split_at': None, 'split': 0.0, 'gap_delta': 0.0} for i in range(len(durs))}
    for cid, cs in spec.get('chapters', {}).items():
        if cid not in last_of:
            raise SystemExit(f'repace: no chapter {cid}')
        k = float(cs.get('tempo', 1.0))
        for i, c in chap_of.items():
            if c == cid:
                per[i]['tempo'] = k
        if 'gap' in cs:
            g0 = cs.get('fromGap', old_gap.get(cid))
            if g0 is None:
                raise SystemExit(f'repace: chapter {cid}: current gap unknown (give "script" or "fromGap")')
            per[last_of[cid]]['gap_delta'] = float(cs['gap']) - float(g0) / k
    words = vo['words']
    for ls in spec.get('lines', []):
        i = find_line(lines, ls)
        per[i]['pre'] += float(ls.get('pre', 0))
        per[i]['post'] += float(ls.get('post', 0))
        if 'split' in ls:
            w = ls['split']['word']
            lw = [x for x in words if starts[i] - 0.01 <= x['s'] < starts[i + 1] - 0.001]
            j = next((j for j, x in enumerate(lw) if x['w'].strip() == w), None)
            if j is None or j == 0:
                raise SystemExit(f'repace: line {i}: word "{w}" not found (or first word: use pre)')
            per[i]['split_at'] = round((lw[j - 1]['e'] + lw[j]['s']) / 2 - starts[i], 4)
            per[i]['split'] = float(ls['split']['pause'])
    maps = [LineMap(durs[i], **per[i]) for i in range(len(durs))]
    return maps, starts, chap_of


def apply(spec, dry=False, force=False):
    P = lambda p: os.path.join(ROOT, p)
    vo = json.load(open(P(spec['vo']), encoding='utf8'))
    if vo.get('repaced') and not force:
        raise SystemExit(f'repace: {spec["vo"]} was already re-paced ({vo["repaced"]["spec"]}); use --force to stack another pass')
    script = json.load(open(P(spec['script']), encoding='utf8')) if spec.get('script') else None
    maps, starts, chap_of = build_maps(vo, spec, script)
    durs = vo['durs']
    audio = decode(P(spec['audio']))
    need = int(round(starts[-1] * SR))
    audio = fit(audio, need)

    # 1. stretch each chapter block in one atempo pass (smoother than line by line), then cut it into lines
    segs = []
    for c in vo['chapters']:
        ids = [i for i in range(len(durs)) if chap_of[i] == c['id']]
        a, b = int(round(starts[ids[0]] * SR)), int(round(starts[ids[-1] + 1] * SR))
        k = maps[ids[0]].tempo
        block = atempo(audio[a:b], k)
        for i in ids:
            la = int(round((starts[i] * SR - a) / k))
            lb = int(round((starts[i + 1] * SR - a) / k))
            segs.append(block[la:lb].copy())
    # 2. per line: end gap, inside-line split, pre, post; exact length
    out, new_durs = [], []
    for i, (seg, m) in enumerate(zip(segs, maps)):
        if m.gap_delta < 0:
            cut = int(round(-m.gap_delta * SR))
            lost = rms_db(seg[len(seg) - cut:])
            if lost > -50:
                print(f'  ! line {i}: trimmed end gap is not silent ({lost:.1f} dBFS)')
            seg = seg[:len(seg) - cut]
        elif m.gap_delta > 0:
            seg = np.concatenate([seg, silence(m.gap_delta)])
        if m.split_at is not None:
            j = int(round(m.split_at / m.tempo * SR))
            seg = fade_edges(seg, j)
            seg = np.concatenate([seg[:j], silence(m.split), seg[j:]])
        if m.pre:
            seg = np.concatenate([silence(m.pre), fade_edges(seg, 0)])
        if m.post:
            seg = np.concatenate([seg, silence(m.post)])
        seg = fit(seg, int(round(m.dur * SR)))
        out.append(seg)
        new_durs.append(m.dur)
    new_audio = np.concatenate(out)
    new_starts = np.concatenate([[0], np.cumsum(new_durs)])

    # 3. words / chapters
    words = []
    for w in vo['words']:
        i = int(np.searchsorted(starts, w['s'] + 0.01, side='right') - 1)
        i = min(max(i, 0), len(durs) - 1)
        m, s0, n0 = maps[i], starts[i], new_starts[i]
        nw = {**w, 's': r3(n0 + m(w['s'] - s0)), 'e': r3(n0 + m(w['e'] - s0))}
        if 'until' in w:
            nw['until'] = r3(min(n0 + m(w['until'] - s0), n0 + m.dur - 0.02))
        words.append(nw)
    for m in maps:
        m.clamped.clear()  # word clamps are expected at shortened end gaps (until); plan clamps are reported
    chapters = [{**c, 'start': r3(new_starts[int(np.searchsorted(starts, c['start'] - 1e-6))])} for c in vo['chapters']]
    h = hashlib.md5(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:8]
    new_vo = {**vo, 'durs': new_durs, 'words': words, 'chapters': chapters,
              'repaced': {'spec': spec.get('name', h), 'hash': h, 'from': r3(starts[-1]), 'to': r3(new_starts[-1])}}

    # 4. plan
    plan = None
    if spec.get('plan'):
        plan = json.load(open(P(spec['plan']), encoding='utf8'))
        if len(plan['shots']) != len(durs):
            raise SystemExit(f'repace: plan has {len(plan["shots"])} shots for {len(durs)} lines')
        plan['shots'] = [remap_shot(s, m) for s, m in zip(plan['shots'], maps)]
        for i, m in enumerate(maps):
            if m.clamped:
                print(f'  ! plan line {i}: times past the new end pulled in: {m.clamped}')

    for i, m in enumerate(maps):
        if not m.identity:
            print(f'  L{i:02d} {durs[i]:.2f} -> {m.dur:.2f}  tempo {m.tempo:g} pre {m.pre:g} post {m.post:g} gapΔ {m.gap_delta:+.3f}' + (f' split@{m.split_at}+{m.split}' if m.split_at is not None else ''))
    print(f'total {starts[-1]:.2f} s -> {new_starts[-1]:.2f} s')
    if dry:
        return new_vo, plan, new_audio
    for key, ext in (('audio', None), ('vo', None), ('plan', None)):
        if spec.get(key):
            src = P(spec[key])
            root, e = os.path.splitext(src)
            bak = f'{root}.pre-repace{e}'
            with open(src, 'rb') as fi, open(bak, 'wb') as fo:
                fo.write(fi.read())
            print(f'  backup -> {os.path.relpath(bak, ROOT)}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-ar', str(SR), '-b:a', '192k', P(spec['audio'])],
                   input=new_audio.astype(np.float32).tobytes(), check=True)
    json.dump(new_vo, open(P(spec['vo']), 'w', encoding='utf8'), ensure_ascii=False)
    if plan is not None:
        json.dump(plan, open(P(spec['plan']), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    return new_vo, plan, new_audio


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__)
        sys.exit(1)
    spec = json.load(open(args[0], encoding='utf8'))
    spec.setdefault('name', os.path.basename(args[0]))
    apply(spec, dry='--dry' in sys.argv, force='--force' in sys.argv)
