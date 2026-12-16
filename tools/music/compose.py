"""
Parallel Pitch music composer: procedural background score, code only (no samples, no AI, no external modules).

Input JSON (written by scripts/music.mjs):
  {"id": "...", "total": 27.4, "seed": "...", "sections": [{"start": 0, "end": 4.1, "mood": "intro"}, ...]}
  optional "hits": [seconds, ...]  (tom + kick stings, from shot.stingAt)
  optional "chapters": [{"start": s, "key": semitones, "bpm": +-bpm, "db": +-dB, "style": "piano"}, ...] with
    "chapter": index on each section (long videos): every chapter gets its own key and tempo (offsets from the
    seed's root and bpm), a level offset (0.4 s ramps at the chapter starts) and optionally a piano-led sparse style.
Moods: intro, tension, build, action, triumph, groove, calm, review, drop.
  review: heartbeat tension (kick lub-dub on every bar's beats, 16th hats, dark Phrygian pad, tension arp)
  drop:   HARD silence: everything that started before the drop (music, drums, bass, their reverb tails) is cut
          with a 30 ms cosine fade that ends exactly on the drop's start; a boom lands on the first frame after it

Sound: hybrid sports/cinematic score. Synthesised drums (kick, snare, clap, hats, toms), sub bass that
follows the chords, detuned saw pad, plucked arpeggio, brass-like stabs, felt-piano for calm parts, risers
into big moments, side-chain pump from the kick, short room reverb, soft-clip bus.
Tempo and key come from the seed, so every Short gets its own track; section changes snap to the beat.

Usage: python tools/music/compose.py timeline.json out.wav
"""
import sys, json, hashlib
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100


def H(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)


# ------------------------------------------------------------------ synth helpers

def tt(d):
    return np.arange(int(max(0.0, d) * SR)) / SR


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.2, hold=None):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    hold = n - r if hold is None else int(hold * SR)
    e = np.zeros(n)
    i = 0
    for seg in (np.linspace(0, 1, max(1, a)), np.linspace(1, s, max(1, d))):
        k = min(len(seg), n - i)
        e[i:i + k] = seg[:k]
        i += k
    if hold > i:
        e[i:min(n, hold)] = s
        i = min(n, hold)
    k = min(r, n - i)
    if k > 0:
        e[i:i + k] = np.linspace(e[i - 1] if i else s, 0, k)
    return e


def lpf(x, f, q=0.7):
    f = min(max(f, 30), SR / 2.2)
    b, a = signal.iirfilter(2, f, btype='low', ftype='butter', fs=SR)
    return signal.lfilter(b, a, x)


def hpf(x, f):
    b, a = signal.iirfilter(2, f, btype='high', ftype='butter', fs=SR)
    return signal.lfilter(b, a, x)


def bpf(x, lo, hi):
    sos = signal.butter(2, [lo, hi], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def saw(f, t, phase=0.0):
    # band-limited-ish saw: sum of harmonics up to Nyquist (cheap for low counts)
    out = np.zeros(len(t))
    nmax = int(min(40, (SR / 2.5) / max(f, 1)))
    for k in range(1, nmax + 1):
        out += np.sin(2 * np.pi * k * f * t + phase * k) / k
    return out * 0.6


def note_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ------------------------------------------------------------------ instruments

def kick(rng):
    d = 0.5
    t = tt(d)
    f = 48 + 110 * np.exp(-t / 0.035)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28)
    click = hpf(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.004) * 0.25
    return np.tanh((x + click) * 1.6) * 0.9


def snare(rng):
    d = 0.35
    t = tt(d)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.06) * 0.6
    nz = bpf(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t / 0.11)
    return (body + nz * 0.9) * 0.7


def clap(rng):
    d = 0.3
    t = tt(d)
    x = np.zeros(len(t))
    for k, dt in enumerate([0, 0.011, 0.022]):
        i = int(dt * SR)
        n = bpf(rng.standard_normal(len(t) - i), 900, 5000) * np.exp(-np.arange(len(t) - i) / SR / (0.012 if k < 2 else 0.12))
        x[i:] += n
    return x * 0.5


def hat(rng, open_=False):
    d = 0.35 if open_ else 0.06
    t = tt(d)
    return hpf(rng.standard_normal(len(t)), 7000) * np.exp(-t / (0.12 if open_ else 0.018)) * 0.35


def tom(f, rng):
    d = 0.6
    t = tt(d)
    fr = f * (1 + 0.6 * np.exp(-t / 0.05))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.25) * 0.8


def boom(rng):
    """cinematic low impact for section hits"""
    d = 2.5
    t = tt(d)
    f = 38 + 60 * np.exp(-t / 0.15)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    x += lpf(rng.standard_normal(len(t)), 300) * np.exp(-t / 0.4) * 0.4
    return np.tanh(x * 1.4) * 0.9


def riser(d, rng):
    t = tt(d)
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    hop = 1024
    for i in range(0, len(t), hop):
        k = i / len(t)
        out[i:i + hop] = bpf(n[max(0, i - 4096):i + hop], 200 + 5000 * k ** 2, 400 + 9000 * k ** 2)[-len(out[i:i + hop]):]
    return out * (t / d) ** 2 * 0.5


def pad_chord(notes, d, bright=0.5):
    t = tt(d)
    L = np.zeros(len(t))
    R = np.zeros(len(t))
    for m in notes:
        f = note_hz(m)
        for det, side in ((-0.09, 0), (0.0, 2), (0.09, 1)):
            v = saw(f * 2 ** (det / 12), t, phase=det * 7)
            if side in (0, 2):
                L += v
            if side in (1, 2):
                R += v
    e = adsr(len(t), 0.25, 0.4, 0.8, 0.5)
    cut = 900 + 2600 * bright
    return np.stack([lpf(L, cut) * e, lpf(R, cut) * e], 1) * 0.08


def bass_note(m, d, drive=1.0):
    t = tt(d)
    f = note_hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * saw(f, t)
    e = adsr(len(t), 0.005, 0.15, 0.75, 0.06)
    return np.tanh(x * drive) * e * 0.5


def pluck(m, d, bright=0.6):
    t = tt(min(d, 0.6))
    f = note_hz(m)
    x = saw(f, t) + 0.5 * np.sin(2 * np.pi * f * 2 * t)
    cut = 600 + 5000 * bright * np.exp(-t / 0.08)
    # time-varying filter approximated by 2 bands
    y = lpf(x, 900) * 0.6 + lpf(x, 600 + 5000 * bright) * np.exp(-t / 0.07) * 0.6
    return y * np.exp(-t / 0.18) * 0.22


def stab(notes, d):
    """brass-ish stab: saw stack, quick filter opening"""
    t = tt(min(d, 0.5))
    x = np.zeros(len(t))
    for m in notes:
        f = note_hz(m)
        x += saw(f, t) + saw(f * 1.003, t)
    y = lpf(x, 2400) * np.minimum(1, t / 0.01) * np.exp(-t / 0.22)
    return y * 0.05


def piano(m, d):
    t = tt(min(d, 2.5))
    f = note_hz(m)
    x = np.zeros(len(t))
    for k, a in enumerate([1, 0.45, 0.25, 0.12, 0.06]):
        fk = f * (k + 1) * (1 + 0.0004 * k * k)
        x += a * np.sin(2 * np.pi * fk * t) * np.exp(-t / (1.4 / (k + 1)))
    hammer = lpf(np.random.default_rng(m).standard_normal(len(t)), 3000) * np.exp(-t / 0.006) * 0.1
    return (x + hammer) * np.minimum(1, t / 0.003) * 0.16


# ------------------------------------------------------------------ harmony

MINOR = [0, 2, 3, 5, 7, 8, 10]
MAJOR = [0, 2, 4, 5, 7, 9, 11]
PHRYGIAN = [0, 1, 3, 5, 7, 8, 10]  # semitone rub on the 2nd degree (review)
PROG = {
    'intro': ('minor', [0, 5, 2, 6]),
    'tension': ('minor', [0, 0, 5, 4]),
    'build': ('minor', [0, 5, 2, 6]),
    'action': ('minor', [0, 6, 5, 6]),
    'triumph': ('major', [0, 4, 5, 3]),
    'groove': ('major', [0, 5, 3, 4]),
    'calm': ('major', [0, 3, 5, 4]),
    'review': ('phrygian', [0, 0, 1, 0]),
    'drop': ('minor', [0, 0, 0, 0]),
}


def chord(root, mode, deg):
    sc = MINOR if mode == 'minor' else PHRYGIAN if mode == 'phrygian' else MAJOR
    tones = [sc[(deg + k) % 7] + 12 * ((deg + k) // 7) for k in (0, 2, 4)]
    return [root + x for x in tones]


# ------------------------------------------------------------------ arrangement per mood

LAYERS = {
    #          kick  snare  hats  bass  pad  arp  stab  piano  toms
    'intro':   (0,    0,     0,    1,    1,   0,   0,    0,     1),
    'tension': (1,    0,     1,    1,    1,   1,   0,    0,     0),
    'build':   (1,    0,     1,    1,    1,   1,   0,    0,     1),
    'action':  (1,    1,     1,    1,    1,   1,   1,    0,     0),
    'triumph': (1,    1,     1,    1,    1,   1,   1,    0,     1),
    'groove':  (1,    1,     1,    1,    1,   1,   0,    0,     0),
    'calm':    (0,    0,     0,    1,    1,   0,   0,    1,     0),
    'review':  (1,    0,     1,    1,    1,   1,   0,    0,     0),
    'drop':    (0,    0,     0,    0,    0,   0,   0,    0,     0),
}


GATE = 0.03  # s: the cosine fade that closes everything before a drop


def gate_fade(k):
    """k samples of a cosine fade 1 -> 0"""
    return 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, max(1, k)))


def compose(tl):
    seed = tl.get('seed', tl['id'])
    rng = np.random.default_rng(H(seed) % (2 ** 32))
    total = float(tl['total'])
    bpm0 = [100, 104, 110, 116, 120, 124][H(seed + 'bpm') % 6]
    root0 = 45 + (H(seed + 'key') % 7)  # A2..D#3 region for bass, chords an octave+ up
    chapters = tl.get('chapters') or []
    n = int((total + 3) * SR)
    drums = np.zeros((n, 2))
    music = np.zeros((n, 2))
    bassbus = np.zeros(n)
    hits = []  # kick times for side-chain

    K, S, C = kick(rng), snare(rng), clap(rng)
    HC, HO = hat(rng), hat(rng, True)

    cut_at = [None]  # the drop start that closes the sounds being placed (None = no gate)

    def put(buf, x, at, gain=1.0, pan=0.0, gate=True):
        i = int(at * SR)
        if i >= len(buf) or i < 0:
            return
        if x.ndim == 1:
            l, r = (1 - max(0, pan)), (1 + min(0, pan))
            x = np.stack([x * l, x * r], 1) if buf.ndim == 2 else x
        k = min(len(x), len(buf) - i)
        x = x[:k] * gain
        c = cut_at[0] if gate else None
        if c is not None:
            # hard gate: nothing placed before a drop sounds inside it (30 ms cosine fade ending on the drop)
            j = int(round(c * SR)) - i
            if j <= 0:
                return
            if j < k:
                g = int(GATE * SR)
                x = x[:j].copy()
                a = max(0, j - g)
                shp = gate_fade(j - a)
                x[a:j] *= shp[:, None] if x.ndim == 2 else shp
                k = j
        buf[i:i + k] += x

    secs = tl['sections']
    # per section: chapter key / tempo / style
    for s in secs:
        ch = chapters[s['chapter']] if chapters and s.get('chapter') is not None and s['chapter'] < len(chapters) else {}
        s['bpm'] = bpm0 + int(ch.get('bpm', 0))
        s['root'] = root0 + int(ch.get('key', 0))
        s['style'] = ch.get('style')
    # snap section starts to the beat grid (of the section's own tempo), except at drops: a drop starts and ends
    # exactly on its cut, so the silence and the boom after it land on the picture
    for i, s in enumerate(secs):
        at_drop = s['mood'] == 'drop' or (i > 0 and secs[i - 1]['mood'] == 'drop')
        bt = 60.0 / s['bpm']
        s['qs'] = s['start'] if at_drop else round(s['start'] / bt) * bt
        if i > 0:
            s['qs'] = max(s['qs'], secs[i - 1]['qs'])
    drops = [s['qs'] for s in secs if s['mood'] == 'drop']
    next_drop = lambda t: next((d for d in drops if d > t + 1e-6), None)
    bpm, root = secs[0]['bpm'] if secs else bpm0, secs[0]['root'] if secs else root0
    for si, s in enumerate(secs):
        bpm, root = s['bpm'], s['root']
        beat = 60.0 / bpm
        bar = 4 * beat
        piano_only = s['style'] == 'piano' and s['mood'] != 'drop'
        cut_at[0] = None if s['mood'] == 'drop' else next_drop(s['qs'] - 1e-3)
        mood = s['mood'] if s['mood'] in LAYERS else 'groove'
        mode, prog = PROG[mood]
        kk, sn, hh, bs, pd, ar, st, pn, tm = LAYERS[mood]
        if piano_only:  # piano-led, sparse: felt piano + a low soft pad + a bass note per bar, no drums
            kk, sn, hh, bs, pd, ar, st, pn, tm = 0, 0, 0, 1, 1, 0, 0, 1, 0
        a = s['qs']
        b = secs[si + 1]['qs'] if si + 1 < len(secs) else total + 0.5
        nxt = secs[si + 1]['mood'] if si + 1 < len(secs) else None
        if mood == 'drop':
            # silence; the next section enters on a boom (and a short riser inside the drop leads into it)
            if si + 1 < len(secs):
                put(music, boom(rng), b, 0.8, gate=False)
                put(music, HO, b, 0.45, gate=False)
                if nxt in ('action', 'triumph', 'review') and b - a > 0.6:
                    d = min(1.2, (b - a) * 0.6)
                    put(music, np.stack([riser(d, rng)] * 2, 1), b - d, 0.3, gate=False)
            continue
        if b - a < beat * 0.5:
            continue
        prev = secs[si - 1]['mood'] if si > 0 else None
        # big hit when entering action / triumph (not after a drop: the drop already put its boom here)
        if mood in ('action', 'triumph') and si > 0 and prev != 'drop' and not piano_only:
            put(music, boom(rng), a, 0.75)
            put(music, HO, a, 0.5)
        # riser into the next big section, and into a review bed
        if nxt in ('action', 'triumph', 'review') and b - a > 1.2 and not piano_only:
            d = min(2.0, b - a)
            put(music, np.stack([riser(d, rng)] * 2, 1), b - d, 0.35)
        t = a
        bi = int(round(a / beat))
        while t < b - 1e-6:
            step = bi % 16  # position in a 4-bar phrase (beats)
            deg = prog[(bi // 4) % 4]
            ch = chord(root + 12, mode, deg)
            # once per bar: pad + bass + piano
            if bi % 4 == 0 or t == a:
                dur = min(bar, b - t)
                if pd:
                    put(music, pad_chord(ch, dur + 0.3, 0.1 if piano_only else 0.75 if mood in ('triumph', 'action') else 0.0 if mood == 'review' else 0.35), t, 0.6 if piano_only else 0.9 if mood != 'calm' else 0.7)
                if pn:
                    for k, m in enumerate(ch):
                        put(music, piano(m + 12, dur), t + k * (beat * 0.5 if piano_only else 0.12), 1.5 if piano_only else 0.8, pan=(k - 1) * 0.3)
            if bs:
                bm = chord(root - 12, mode, deg)[0]
                if mood in ('action', 'triumph', 'groove') and not piano_only:
                    for h8 in (0, 0.5):
                        put(bassbus, bass_note(bm + (12 if (h8 and step % 2) else 0), beat / 2 * 0.95, 1.6), t + h8 * beat)
                elif piano_only:
                    if bi % 4 == 0 or t == a:
                        put(bassbus, bass_note(bm, beat * 3.5, 1.0), t, 0.7)
                elif bi % 2 == 0 or mood in ('tension', 'review'):
                    put(bassbus, bass_note(bm, beat * (2 if mood not in ('tension', 'review') else 1) * 0.95, 1.2), t)
            if ar:
                pat = [0, 1, 2, 1] if mood not in ('tension', 'review') else [0, 0, 1, 0]
                for q in range(2):
                    m = ch[pat[(bi * 2 + q) % 4]] + 12
                    put(music, pluck(m, beat / 2, 0.8 if mood in ('action', 'triumph') else 0.45), t + q * beat / 2, 0.8, pan=0.35 if q else -0.35)
            if st and step % 8 in (0, 3):
                put(music, np.stack([stab(ch, beat)] * 2, 1), t + (0.5 * beat if step % 8 == 3 else 0), 1.0)
            # drums
            if kk:
                kick_on = (step % 4 == 0) or (mood in ('action', 'triumph') and step % 2 == 0) or (mood == 'groove' and step % 8 == 7)
                if mood in ('tension', 'review'):
                    kick_on = step % 4 == 0
                if kick_on:
                    put(drums, K, t, 1.0)
                    hits.append(t)
                    if mood == 'review':  # heartbeat: lub-dub
                        put(drums, K, t + 0.28 * beat, 0.6)
            if sn and step % 4 in (1, 3):
                put(drums, S, t, 0.8)
                put(drums, C, t, 0.45)
            if hh and mood == 'review':
                for q in range(4):
                    put(drums, HC, t + q * beat / 4, 0.35, pan=0.25)
            elif hh:
                for q in range(2 if mood != 'triumph' else 4):
                    put(drums, HC, t + q * beat / (2 if mood != 'triumph' else 4), 0.55 if q % 2 else 0.8, pan=0.25)
                if mood in ('triumph', 'action') and step % 4 == 3:
                    put(drums, HO, t + beat / 2, 0.45, pan=-0.2)
            if tm and step % 4 == 0 and mood in ('intro', 'build', 'triumph'):
                put(drums, tom(note_hz(root - 12), rng), t, 0.6)
                if mood != 'intro':
                    put(drums, tom(note_hz(root - 5), rng), t + beat * 0.75, 0.4)
            # snare roll in the last bar before triumph
            if nxt == 'triumph' and b - t <= bar + 1e-6 and sn and not piano_only:
                for q in range(4):
                    put(drums, S, t + q * beat / 4, 0.25 + 0.15 * q)
            t += beat
            bi += 1

    # stings from the plan (shot.stingAt): tom + kick on each, so a build climbs audibly with every hit
    for h in tl.get('hits', []):
        hs = next((x for x in reversed(secs) if x['qs'] <= h + 1e-6), secs[0] if secs else None)
        hr = hs['root'] if hs else root0
        cut_at[0] = next_drop(h)
        put(drums, tom(note_hz(hr - 7), rng), h, 0.8)
        put(drums, K, h, 0.9)
        hits.append(h)

    # side-chain pump: music and bass duck on each kick
    env = np.ones(n)
    for h in hits:
        i = int(h * SR)
        k = min(int(0.28 * SR), n - i)
        if k > 0:
            env[i:i + k] = np.minimum(env[i:i + k], 1 - 0.55 * np.exp(-np.arange(k) / SR / 0.09))
    music *= env[:, None]
    bassbus *= env
    # room reverb on the music bus, one slice per stretch between drops: a slice's tail is gated at the next drop
    # start (30 ms cosine), so no reverb rings into a drop or comes back after it
    irn = int(1.6 * SR)
    t = np.arange(irn) / SR
    irs = []
    for c in range(2):
        ir = rng.standard_normal(irn) * np.exp(-t / 0.35)
        ir = lpf(ir, 5000)
        ir /= np.sqrt((ir ** 2).sum()) * 6
        irs.append(ir)
    rv = np.zeros_like(music)
    edges = [0] + [int(round(d * SR)) for d in drops] + [n]
    for a0, b0 in zip(edges[:-1], edges[1:]):
        if b0 <= a0:
            continue
        for c in range(2):
            y = signal.fftconvolve(music[a0:b0, c], irs[c])
            if b0 < n:  # gate at the drop
                y = y[:b0 - a0]
                g = min(int(GATE * SR), len(y))
                y[len(y) - g:] *= gate_fade(g)
            k = min(len(y), n - a0)
            rv[a0:a0 + k, c] += y[:k]
    mix = drums * 0.9 + music + rv * 0.6 + np.stack([lpf(bassbus, 900)] * 2, 1) * 0.9
    mix = hpf(mix.T, 28).T
    mix = np.tanh(mix * 1.3) / np.tanh(1.3)
    mix = mix[: int(total * SR)]
    # per-chapter level (dB), 0.4 s ramps at the chapter starts
    if chapters:
        tt_ = np.arange(len(mix)) / SR
        lvl = np.zeros(len(mix))
        prev_db = 0.0
        for c in chapters:
            db = float(c.get('db', 0))
            k = np.clip((tt_ - c['start']) / 0.4, 0, 1)
            lvl += (db - prev_db) * k
            prev_db = db
        mix *= (10 ** (lvl / 20))[:, None]
    # loop-friendly ends: short fades so the restart of the Short is clean
    f = int(0.25 * SR)
    mix[:f] *= np.linspace(0, 1, f)[:, None]
    mix[-f:] *= np.linspace(1, 0, f)[:, None]
    mix /= np.abs(mix).max() + 1e-9
    return (mix * 0.89), bpm0, root0


if __name__ == '__main__':
    tl = json.load(open(sys.argv[1], encoding='utf8'))
    out, bpm, root = compose(tl)
    wavfile.write(sys.argv[2], SR, (out * 32767).astype(np.int16))
    print(f'{tl["id"]}: {len(out) / SR:.1f}s, {bpm} bpm, root midi {root}' + (f', {len(tl["chapters"])} chapters' if tl.get('chapters') else ''))
