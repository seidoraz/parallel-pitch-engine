"""Long-form voiceover: one ElevenLabs take per chapter (safer than one 6-minute take), merged into one track.
Usage: python3 tools/vo/long.py docs/var-script.json VarWorldCups
Writes public/vo/<Id>.mp3 and src/episodes/vo/<Id>.json {durs, words, lines, chapters:[{id,start,n}]}.
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
script, eid = sys.argv[1], sys.argv[2]
spec = json.load(open(script, encoding='utf8'))
GAP = 0.45  # breath between chapters
parts, durs, words, lines, chapters, t = [], [], [], [], [], 0.0
os.makedirs(os.path.join(ROOT, 'out', 'vo'), exist_ok=True)
for c in spec['chapters']:
    cid = f"{eid}_{c['id']}"
    cfg = {'id': cid, 'lines': c['lines'], 'minDur': c.get('minDur') or [1.2] * len(c['lines']), 'speed': c.get('speed', 1.05), 'keepGap': 0.18}
    inp = os.path.join(ROOT, 'out', 'vo', f'{cid}.in.json')
    json.dump(cfg, open(inp, 'w', encoding='utf8'))
    vo_json = os.path.join(ROOT, 'src', 'episodes', 'vo', f'{cid}.json')
    if not os.path.exists(vo_json) or json.load(open(vo_json)).get('estimated', True):
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'vo', 'voice.py'), inp], check=True)
    v = json.load(open(vo_json, encoding='utf8'))
    d = list(v['durs']); d[-1] += c.get('gap', GAP)
    chapters.append({'id': c['id'], 'start': round(t, 3), 'n': len(d)})
    for w in v['words']:
        words.append({**w, 's': w['s'] + t, 'e': w['e'] + t, **({'until': w['until'] + t} if 'until' in w else {})})
    durs += d; lines += v['lines']
    parts.append((os.path.join(ROOT, 'public', 'vo', f'{cid}.mp3'), sum(d)))
    t += sum(d)
# concat with each chapter padded to its exact length
fc, ins = '', []
for i, (f, L) in enumerate(parts):
    ins += ['-i', f]
    fc += f'[{i}]apad,atrim=0:{L:.3f},asetpts=N/SR/TB[a{i}];'
fc += ''.join(f'[a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[o]'
out = os.path.join(ROOT, 'public', 'vo', f'{eid}.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', fc, '-map', '[o]', '-ar', '44100', '-b:a', '192k', out], check=True)
json.dump({'durs': durs, 'words': words, 'lines': lines, 'chapters': chapters, 'estimated': False}, open(os.path.join(ROOT, 'src', 'episodes', 'vo', f'{eid}.json'), 'w', encoding='utf8'))
print(f'{eid}: {t:.1f}s, {len(durs)} lines, {len(chapters)} chapters')
