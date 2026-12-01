import sys, json, numpy as np, subprocess
sys.path.insert(0, '/home/claude/2d-video/audio')
import sfx, music
from dsp import SR, write_wav, secs
ep = json.load(open(sys.argv[1])); T = ep['total']; eng = '/home/claude/parallel-pitch-engine'
out = np.zeros((secs(T + 1), 2), np.float32)
def put(x, at, gain):
    if x.ndim == 1: x = np.stack([x, x], 1)
    i = secs(max(0, at)); x = x[:len(out) - i]; out[i:i + len(x)] += x * (10 ** (gain / 20))
sh = ep['shots']
# music: build-up → action → triumph → calm outro
def mood(s):
    t = s['set']; say = s['say'].lower()
    if t == 'stadium' and ('champions' in say or 'final' in say): return 'triumph', 1.0
    if t == 'stadium' or 'goal' in say or 'bang' in say or 'left foot' in say: return 'action', 0.95
    if s['transition'] == 'glitch': return 'tension', 0.8
    if s['i'] == len(sh): return 'epic', 0.6
    return 'epic' if s['i'] == 1 else 'playful', 0.7
segs = [{'start': s['start'], 'end': s['start'] + s['dur'], 'mood': mood(s)[0], 'intensity': mood(s)[1]} for s in sh]
put(music.render_score(segs, T, 3), 0, 0)
for s in sh:
    a, t, say = s['start'], s['set'], s['say'].lower()
    if s['transition'] in ('whip', 'zoom'): put(sfx.make('whoosh'), a - 0.12, -9)
    if s['transition'] == 'flash': put(sfx.make('impact'), a, -8)
    if s['transition'] == 'glitch': put(sfx.make('glitch'), a, -10)
    if t in ('stadium', 'arena') or (s['set'] == 'studio' and s['i'] == 1): put(sfx.make('murmur', dur=s['dur'] + 0.4), a, -15)
    if t == 'press': put(sfx.make('flash'), a + 0.6, -10); put(sfx.make('flash'), a + 1.9, -12)
    if t == 'locker': put(sfx.make('pop'), a + 0.3, -14)
    if s['dur'] <= 1.65 and t == 'stadium': put(sfx.make('kick'), a + 0.4, -3); put(sfx.make('impact'), a + 0.42, -9)
    if s['say'] == '' and t == 'stadium': put(sfx.make('riser', dur=1.2), a, -14)
    if s['transition'] == 'flash' and s['i'] > 1: put(sfx.make('cheer', dur=min(3.5, s['dur'] + 0.6)), a, -6)
    pass  # no stinger: the Short loops
out = out[:secs(T)]; out /= max(1e-6, np.abs(out).max()) / 0.85
wav = f'/home/claude/work/pp/{ep["id"]}-bed.wav'; write_wav(wav, out)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-20:TP=-2', '-b:a', '192k', f'{eng}/public/music/{ep["id"]}.mp3'], check=True)
print('bed ok', T)
