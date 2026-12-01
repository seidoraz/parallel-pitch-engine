# Natural VO: keep ONE continuous take (no cutting inside speech). Only long silences between lines are shortened,
# cut in the middle of the silence with short fades. Shot boundaries sit in the middle of each kept gap.
import json, sys, os, subprocess, re
cfg = json.load(open(sys.argv[1])); eid = cfg['id']; lines = cfg['lines']; KEEP = cfg.get('keepGap', 0.22); TAIL = cfg.get('tail', 0.5)
eng = '/home/claude/parallel-pitch-engine'; wd = f'/home/claude/work/pp/{eid}-v2'
raw = f'{wd}/take.mp3'; al = json.load(open(raw + '.json'))['al']
ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
full = ''.join(ch); pos = 0; seg = []
for ln in lines:
    a = full.find(ln, pos); assert a >= 0, ln; b = a + len(ln) - 1; pos = b + 1; seg.append((a, b))
# keep-intervals in take time: [start_i, end_i], gaps between lines shrink to KEEP
spans = []
for i, (a, b) in enumerate(seg):
    s0 = max(0, st[a] - (0.06 if i == 0 else 0)); s1 = en[b]
    spans.append([s0, s1])
pieces = []  # (take_from, take_to)
for i, (s0, s1) in enumerate(spans):
    lo = s0 if i == 0 else None
    pieces.append([s0, s1])
# merge: piece i = from (prev end + gap/2 trimmed) to (end + kept half gap)
out_pieces = []; tl = []  # timeline mapping
for i in range(len(spans)):
    s0, s1 = spans[i]
    pre = 0 if i == 0 else min(KEEP / 2, (s0 - spans[i - 1][1]) / 2)
    post = TAIL if i == len(spans) - 1 else min(KEEP / 2, (spans[i + 1][0] - s1) / 2)
    out_pieces.append((s0 - pre, s1 + post, pre))
# build audio + timings
t = 0.0; durs = []; words = []; files = []
for i, (f0, f1, pre) in enumerate(out_pieces):
    d = f1 - f0; a, b = seg[i]
    for m in re.finditer(r'\S+', lines[i]):
        wa, wb = a + m.start(), a + m.end() - 1
        words.append({'w': m.group(), 's': round(t + st[wa] - f0, 3), 'e': round(t + en[wb] - f0, 3), 'until': round(t + d - 0.02, 3)})
    fn = f'{wd}/n{i:02d}.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', f'atrim={f0:.4f}:{f1:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0,d-0.012):.4f}:d=0.012', '-ar', '44100', '-ac', '1', fn], check=True)
    files.append(fn); durs.append(round(d, 3)); t += d
open(f'{wd}/list3.txt', 'w').write(''.join(f"file '{p}'\n" for p in files))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{wd}/list3.txt', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '2', '-b:a', '192k', f'{eng}/public/vo/{eid}.mp3'], check=True)
json.dump({'durs': durs, 'words': words, 'lines': lines}, open(f'{eng}/src/episodes/vo/{eid}.json', 'w'))
print(eid, 'total', round(t, 2), durs)
