"""Speed up a finished voiceover without a new take (pitch stays): python3 tools/vo/tempo.py <Id> 1.16
Stretches public/vo/<Id>.mp3 and every time in src/episodes/vo/<Id>.json. Running it again with another factor starts
from the untouched take (kept in out/vo/<Id>/base.*)."""
import json, os, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
vid, k = sys.argv[1], float(sys.argv[2])
mp3, js = f'{ROOT}/public/vo/{vid}.mp3', f'{ROOT}/src/episodes/vo/{vid}.json'
base = f'{ROOT}/out/vo/{vid}/base'
v = json.load(open(js, encoding='utf8'))
if 'tempo' not in v:
    shutil.copy(mp3, base + '.mp3'); shutil.copy(js, base + '.json')
v = json.load(open(base + '.json', encoding='utf8'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', base + '.mp3', '-af', f'atempo={k}', '-ar', '44100', '-b:a', '192k', mp3], check=True)
v['durs'] = [round(d / k, 4) for d in v['durs']]
for w in v['words']:
    for f in ('s', 'e', 'until'):
        if f in w:
            w[f] = round(w[f] / k, 3)
v['tempo'] = k
json.dump(v, open(js, 'w', encoding='utf8'), ensure_ascii=False)
print(vid, f"{sum(v['durs']):.1f}s")
