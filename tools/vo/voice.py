"""
Voiceover for one Short: one continuous ElevenLabs take, long gaps between lines shortened (never cut inside
speech), shot durations + word timings for captions and lip-sync.

Input JSON: {"id": "...", "lines": ["...", "", ...], "minDur": [2.4, 1.6, ...], "speed": 1.0, "keepGap": 0.22, "tail": 0.4}
  lines   = one per shot, in order; "" = shot without speech (keeps minDur seconds of silence)
  minDur  = the shot's designed length; a spoken shot is never shorter than its line, silent shots use it as is
Output: public/vo/<id>.mp3 and src/episodes/vo/<id>.json {durs, words, lines, estimated}
Key: env ELEVENLABS_API_KEY or ~/.secrets/eleven.env (KEY=...). Never printed.
Without a key: no mp3, estimated timings (2.6 words/s) so the Short can still be built and previewed.
The take is cached in out/vo/<id>/ and only regenerated when the text changes.

Usage: python tools/vo/voice.py out/vo/<id>.in.json
"""
import json, sys, os, re, base64, subprocess, urllib.request, urllib.error

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VOICE_ID = os.environ.get('PP_VOICE_ID', '1SM7GgM6IMuvQlz2BwM3')
MODEL = os.environ.get('PP_TTS_MODEL', 'eleven_v4')


def api_key():
    k = os.environ.get('ELEVENLABS_API_KEY')
    if k:
        return k.strip()
    p = os.path.expanduser('~/.secrets/eleven.env')
    if os.path.exists(p):
        for line in open(p, encoding='utf8'):
            if '=' in line and line.strip() and not line.startswith('#'):
                return line.split('=', 1)[1].strip()
    return None


def tts(text, key, speed):
    vs = {'stability': 0.55, 'similarity_boost': 0.75, 'style': 0.3, 'speed': speed}
    body = {'text': text, 'model_id': MODEL, 'voice_settings': vs}
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps'
    req = lambda b: urllib.request.Request(url, data=json.dumps(b).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(req(body), timeout=180))
    except urllib.error.HTTPError as e:
        if e.code in (400, 422):  # some models reject `speed`
            vs.pop('speed')
            return json.load(urllib.request.urlopen(req(body), timeout=180))
        raise


def ff(*a):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)


def main():
    cfg = json.load(open(sys.argv[1], encoding='utf8'))
    eid, lines = cfg['id'], cfg['lines']
    mind = cfg.get('minDur') or [1.6] * len(lines)
    KEEP, TAIL = cfg.get('keepGap', 0.22), cfg.get('tail', 0.4)
    wd = os.path.join(ROOT, 'out', 'vo', eid)
    os.makedirs(wd, exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'src', 'episodes', 'vo'), exist_ok=True)
    spoken = [ln for ln in lines if ln.strip()]
    text = ' '.join(spoken)
    key = api_key()
    out_json = os.path.join(ROOT, 'src', 'episodes', 'vo', f'{eid}.json')

    if not key:
        # estimated timings: 2.6 words/s, shot at least its designed length
        t, durs, words = 0.0, [], []
        for i, ln in enumerate(lines):
            ws = re.findall(r'\S+', ln)
            speak = len(ws) / 2.6
            d = max(mind[i], speak + 0.35) if ws else mind[i]  # no real voice: keep the designed pacing
            for k, w in enumerate(ws):
                s = t + 0.12 + k / 2.6
                words.append({'w': w, 's': round(s, 3), 'e': round(s + 0.32, 3), 'until': round(t + d - 0.02, 3)})
            durs.append(round(d, 3))
            t += d
        json.dump({'durs': durs, 'words': words, 'lines': lines, 'estimated': True}, open(out_json, 'w', encoding='utf8'))
        print(f'{eid}: no ElevenLabs key -> estimated timings only ({t:.1f}s), no voice file')
        return

    raw = os.path.join(wd, 'take.mp3')
    meta = raw + '.json'
    if not (os.path.exists(meta) and json.load(open(meta, encoding='utf8'))['text'] == text and cfg.get('speed', 1.0) == json.load(open(meta, encoding='utf8')).get('speed', 1.0)):
        r = tts(text, key, cfg.get('speed', 1.0))
        open(raw, 'wb').write(base64.b64decode(r['audio_base64']))
        json.dump({'text': text, 'speed': cfg.get('speed', 1.0), 'al': r.get('normalized_alignment') or r['alignment']}, open(meta, 'w', encoding='utf8'))
        print(f'{eid}: new take ({len(text)} chars)')
    else:
        print(f'{eid}: take cached')
    al = json.load(open(meta, encoding='utf8'))['al']
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    full = ''.join(ch)

    # locate each spoken line in the take
    pos, seg = 0, []
    for ln in spoken:
        a = full.find(ln, pos)
        if a < 0:
            raise SystemExit(f'line not found in the take: {ln!r}')
        b = a + len(ln) - 1
        pos = b + 1
        seg.append((a, b))
    spans = [(max(0.0, st[a] - (0.06 if i == 0 else 0)), en[b]) for i, (a, b) in enumerate(seg)]

    t, durs, words, files, si = 0.0, [], [], [], 0
    for i, ln in enumerate(lines):
        if not ln.strip():
            d = mind[i]
            f = os.path.join(wd, f'p{i:02d}.wav')
            ff('-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', f'{d:.3f}', f)
            files.append(f)
            durs.append(round(d, 3))
            t += d
            continue
        s0, s1 = spans[si]
        pre = 0.06 if si == 0 else min(KEEP / 2, (s0 - spans[si - 1][1]) / 2)
        post = TAIL if si == len(spans) - 1 else min(KEEP / 2, (spans[si + 1][0] - s1) / 2)
        f0, f1 = s0 - pre, s1 + post
        speech = f1 - f0
        # tight to the voice, but an action shot is never squeezed below 60% of its designed length
        d = max(speech, 0.6 * mind[i])
        a, b = seg[si]
        for m in re.finditer(r'\S+', ln):
            wa, wb = a + m.start(), a + m.end() - 1
            words.append({'w': m.group(), 's': round(t + st[wa] - f0, 3), 'e': round(t + en[wb] - f0, 3), 'until': round(t + d - 0.02, 3)})
        f = os.path.join(wd, f'p{i:02d}.wav')
        ff('-i', raw, '-af', f'atrim={f0:.4f}:{f1:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0, speech - 0.012):.4f}:d=0.012,apad,atrim=0:{d:.4f}', '-ar', '44100', '-ac', '1', f)
        files.append(f)
        durs.append(round(d, 3))
        t += d
        si += 1
    lst = os.path.join(wd, 'list.txt')
    open(lst, 'w', encoding='utf8').write(''.join(f"file '{p.replace(os.sep, '/')}'\n" for p in files))
    os.makedirs(os.path.join(ROOT, 'public', 'vo'), exist_ok=True)
    ff('-f', 'concat', '-safe', '0', '-i', lst, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '2', '-b:a', '192k', os.path.join(ROOT, 'public', 'vo', f'{eid}.mp3'))
    json.dump({'durs': durs, 'words': words, 'lines': lines, 'estimated': False}, open(out_json, 'w', encoding='utf8'))
    print(f'{eid}: voice {t:.1f}s, {len(durs)} shots')


if __name__ == '__main__':
    main()
