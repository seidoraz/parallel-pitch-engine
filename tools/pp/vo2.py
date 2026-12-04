# Continuous VO: one ElevenLabs take for the whole script, cut per shot with tight gaps -> shot durations + word timings.
import json, sys, os, base64, urllib.request, subprocess, re
key = open(os.path.expanduser('~/.secrets/eleven.env')).read().split('=', 1)[1].strip()
cfg = json.load(open(sys.argv[1])); eid = cfg['id']; lines = cfg['lines']; GAP = cfg.get('gap', 0.07); MIN = cfg.get('min', 0.9)
eng = '/home/claude/parallel-pitch-engine'; wd = f'/home/claude/work/pp/{eid}-v2'; os.makedirs(wd, exist_ok=True)
text = ' '.join(lines)
raw = f'{wd}/take.mp3'
if not os.path.exists(raw + '.json') or json.load(open(raw + '.json'))['text'] != text:
    vs = {'stability': 0.55, 'similarity_boost': 0.75, 'style': 0.3, 'speed': cfg.get('speed', 1.08)}
    body = {'text': text, 'model_id': 'eleven_v4', 'voice_settings': vs}
    try:
        r = json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/1SM7GgM6IMuvQlz2BwM3/with-timestamps', data=json.dumps(body).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json'}), timeout=180))
    except urllib.error.HTTPError as e:
        print('retry without speed', e.code, e.read()[:200]); vs.pop('speed')
        r = json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/1SM7GgM6IMuvQlz2BwM3/with-timestamps', data=json.dumps(body).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json'}), timeout=180))
    open(raw, 'wb').write(base64.b64decode(r['audio_base64']))
    json.dump({'text': text, 'al': r.get('normalized_alignment') or r['alignment']}, open(raw + '.json', 'w'))
al = json.load(open(raw + '.json'))['al']; ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
full = ''.join(ch)
pos = 0; durs = []; words = []; clips = []; t = 0.0
for i, ln in enumerate(lines):
    if not ln.strip():
        durs.append(MIN); clips.append(('sil', MIN)); t += MIN; continue
    a = full.find(ln, pos); assert a >= 0, ln; b = a + len(ln) - 1; pos = b + 1
    s0 = max(0, st[a] - 0.03); s1 = en[b] + 0.06
    L = s1 - s0; d = max(MIN, L + GAP)
    clips.append(('cut', s0, s1, d)); 
    for m in re.finditer(r'\S+', ln):
        wa, wb = a + m.start(), a + m.end() - 1
        words.append({'w': m.group(), 's': round(t + 0.04 + st[wa] - s0, 3), 'e': round(t + 0.04 + en[wb] - s0, 3), 'until': round(t + d - 0.02, 3)})
    durs.append(round(d, 3)); t += d
# assemble: each shot = 40ms lead + speech + pad to shot length
parts = []
for k, c in enumerate(clips):
    f = f'{wd}/p{k:02d}.wav'
    if c[0] == 'sil': subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f'anullsrc=r=44100:cl=mono', '-t', f'{c[1]:.3f}', f], check=True)
    else: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', f'atrim={c[1]:.3f}:{c[2]:.3f},asetpts=PTS-STARTPTS,adelay=40,afade=t=out:st={c[2]-c[1]-0.02:.3f}:d=0.06,apad,atrim=0:{c[3]:.3f}', '-ar', '44100', '-ac', '1', f], check=True)
    parts.append(f)
open(f'{wd}/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
os.makedirs(f'{eng}/public/vo', exist_ok=True); os.makedirs(f'{eng}/src/episodes/vo', exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{wd}/list.txt', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '2', '-b:a', '192k', f'{eng}/public/vo/{eid}.mp3'], check=True)
json.dump({'durs': durs, 'words': words}, open(f'{eng}/src/episodes/vo/{eid}.json', 'w'))
print(eid, 'total', round(sum(durs), 2), 'durs', durs)
