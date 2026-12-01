"""
Cut the Pixabay recordings in tools/sfx/src/ into the engine's sound slots (public/sfx/<slot>.wav, 48 kHz stereo).

Each slot picks its part of the recording automatically (steadiest stretch of crowd noise, the moment the
crowd erupts, single kicks / whistle blasts by onset detection), trims silence, fades the edges, makes
loops seamless and normalises loudness per kind of sound. Source mp3s stay out of git (tools/sfx/src/ is
ignored); their pages and licence are listed in public/sfx/LICENSES.md.

Usage: python tools/sfx/import_pixabay.py
"""
import os, subprocess, io
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
OUT = os.path.join(HERE, '..', '..', 'public', 'sfx')


def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, name), '-f', 'wav', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    sr, x = wavfile.read(io.BytesIO(raw))
    return x.astype(np.float64) / 32768.0


def rms_curve(x, win=0.05):
    m = x.mean(1) if x.ndim == 2 else x
    n = int(win * SR)
    k = len(m) // n
    return np.sqrt((m[: k * n].reshape(k, n) ** 2).mean(1) + 1e-12), n


def onsets(x, thresh_db=-30, min_gap=0.25):
    """start samples of transients (energy jumps)"""
    r, n = rms_curve(x, 0.01)
    db = 20 * np.log10(r)
    rise = np.diff(db, prepend=db[0])
    peak = db.max()
    out = []
    for i in range(1, len(db)):
        if db[i] > peak + thresh_db and rise[i] > 6 and (not out or (i * n - out[-1]) > min_gap * SR):
            out.append(i * n)
    return out


def seg(x, a, b):
    a, b = max(0, int(a * SR)), min(len(x), int(b * SR))
    return x[a:b].copy()


def trim(x, db=-45):
    r, n = rms_curve(x, 0.005)
    on = np.where(20 * np.log10(r) > 20 * np.log10(r.max()) + db)[0]
    if not len(on):
        return x
    return x[max(0, on[0] * n - int(0.002 * SR)): min(len(x), (on[-1] + 1) * n + int(0.02 * SR))]


def fade(x, fi=0.005, fo=0.05):
    n = len(x)
    e = np.ones(n)
    a, b = min(n // 2, int(fi * SR)), min(n // 2, int(fo * SR))
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[n - b:] = np.linspace(1, 0, b)
    return x * e[:, None]


def loopable(x, xf=1.0):
    k = int(xf * SR)
    y = x[:-k].copy()
    y[:k] = x[:k] * np.linspace(0, 1, k)[:, None] + x[-k:] * np.linspace(1, 0, k)[:, None]
    return y


def steadiest(x, length, hop=0.5):
    """window of `length` s with the most even loudness (no announcer spikes / gaps)"""
    r, n = rms_curve(x, 0.1)
    w = int(length / 0.1)
    best, bi = 1e9, 0
    for i in range(0, max(1, len(r) - w), int(hop / 0.1)):
        d = 20 * np.log10(r[i:i + w])
        s = d.std() - 0.15 * d.mean()  # even, and not the quietest stretch
        if s < best:
            best, bi = s, i
    return x[bi * n: bi * n + int(length * SR)]


def biggest_rise(x, before=0.25, length=5.0):
    """start a little before the steepest loudness climb (the goal roar)"""
    r, n = rms_curve(x, 0.1)
    d = 20 * np.log10(r)
    sm = np.convolve(d, np.ones(5) / 5, 'same')
    gain = np.array([sm[min(len(sm) - 1, i + 8)] - sm[i] for i in range(len(sm))])
    i = int(np.argmax(gain[: max(1, len(gain) - int(length / 0.1))]))
    return seg(x, i * 0.1 - before, i * 0.1 - before + length)


def level(x, peak_db=None, rms_db=None):
    if peak_db is not None:
        return x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    r = np.sqrt((x ** 2).mean() + 1e-12)
    y = x / r * 10 ** (rms_db / 20)
    m = np.abs(y).max()
    return y / m * 0.97 if m > 0.97 else y


def reverb(x, size=1.2, wet=0.35, decay=1.4):
    rng = np.random.default_rng(3)
    n = int(size * SR)
    t = np.arange(n) / SR
    out = np.zeros((len(x) + n, 2))
    for c in range(2):
        ir = rng.standard_normal(n) * np.exp(-t / (decay / 6.9))
        ir = signal.sosfilt(signal.butter(2, 5000, 'lowpass', fs=SR, output='sos'), ir)
        ir /= np.sqrt((ir ** 2).sum())
        out[:, c] = np.pad(x[:, c], (0, n)) * (1 - wet) + np.pad(signal.fftconvolve(x[:, c], ir), (0, 1))[: len(x) + n] * wet
    return out


def save(name, x):
    os.makedirs(OUT, exist_ok=True)
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    print(f'{name:14s} {len(x) / SR:6.2f}s  peak {20 * np.log10(np.abs(x).max() + 1e-9):6.1f} dB')


F = {
    'stadium': 'freesound_community-soccer-stadium-10-6709.mp3',
    'roar': 'freesound_community-crazy-soccer-crowd-cheering-72194.mp3',
    'rhythm': 'gregorquendel-free-crowd-cheering-sounds-02-strong-cheering-rhythmic-cheering-116190.mp3',
    'groan': 'universfield-crowd-disappointment-reaction-352718.mp3',
    'kick': 'freesound_community-soccer-ball-kick-37625.mp3',
    'kicks': 'freesound_community-soccer-kicks-65164.mp3',
    'net': 'forza1903-a-football-hits-the-net-goal-313216.mp3',
    'whistle': 'framptones-referee-whistle-coach-whistle-sports-whistle-291816.mp3',
    'grass': 'freesound_community-running-on-grass-26845.mp3',
    'concrete': 'freesound_community-concrete-footsteps-6752.mp3',
    'room': 'freesound_community-room-tone-42-74466.mp3',
    'shutter': 'universfield-camera-shutter-199580.mp3',
    'whoosh': 'dragon-studio-simple-whoosh-382724.mp3',
    'paper': 'freesound_community-newspaper-on-table-43969.mp3',
    'tick': 'freesound_community-clock-tick-76039.mp3',
}

if __name__ == '__main__':
    # beds (loopable, moderate level: the engine sets the mix gain)
    save('crowd_bed', loopable(level(steadiest(load(F['stadium']), 21.0), rms_db=-20)))
    save('crowd_chant', loopable(level(steadiest(load(F['rhythm']), 13.0), rms_db=-18)))
    save('room_tone', loopable(level(steadiest(load(F['room']), 16.0), rms_db=-30)))
    save('boots_run', fade(level(steadiest(load(F['grass']), 6.0), rms_db=-20), 0.05, 0.3))
    save('tunnel_steps', fade(level(reverb(steadiest(load(F['concrete']), 5.0)), rms_db=-20), 0.05, 0.6))

    # crowd one-shots
    save('crowd_swell', fade(level(biggest_rise(load(F['roar']), 0.2, 5.0), rms_db=-15), 0.01, 1.2))
    save('crowd_despair', fade(level(trim(load(F['groan'])), rms_db=-17), 0.01, 0.4))

    # kicks: the single kick + the two strongest from the series; header = a softer hit from the series
    save('kick_1', fade(level(trim(load(F['kick'])), peak_db=-1), 0.001, 0.08))
    ks = load(F['kicks'])
    hits = []
    for o in onsets(ks):
        s = ks[o: o + int(0.6 * SR)]
        hits.append((np.abs(s).max(), o))
    hits.sort(reverse=True)
    for name, (_, o) in zip(['kick_2', 'kick_3'], hits[:2]):
        save(name, fade(level(trim(ks[max(0, o - 240): o + int(0.6 * SR)]), peak_db=-1), 0.001, 0.1))
    soft = hits[len(hits) // 2][1] if len(hits) > 2 else hits[-1][1]
    save('header', fade(level(trim(ks[max(0, soft - 240): soft + int(0.5 * SR)]), peak_db=-2), 0.001, 0.1))

    save('net', fade(level(trim(load(F['net'])), peak_db=-1), 0.002, 0.3))

    # whistle: segment the blasts; short = a clean single blast, final = short, short, long
    w = load(F['whistle'])
    r, n = rms_curve(w, 0.01)
    on = 20 * np.log10(r) > 20 * np.log10(r.max()) - 20
    blasts, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            if (j - i) * 0.01 > 0.12:
                blasts.append((i * n, j * n))
            i = j
        else:
            i += 1
    print('whistle blasts:', [(round(a / SR, 2), round((b - a) / SR, 2)) for a, b in blasts])
    by_len = sorted(blasts, key=lambda ab: ab[1] - ab[0])
    short = by_len[len(by_len) // 2]
    long_ = by_len[-1]
    tail = int(0.35 * SR)
    blast = lambda ab: fade(w[max(0, ab[0] - 240): ab[1] + tail], 0.003, 0.25)
    save('whistle_short', level(blast(short), peak_db=-1))
    gap = np.zeros((int(0.18 * SR), 2))
    save('whistle_final', level(np.concatenate([blast(short), gap, blast(short), gap, blast(long_)]), peak_db=-1))

    save('shutter', fade(level(trim(load(F['shutter'])), peak_db=-2), 0.001, 0.05))
    save('whoosh', fade(level(trim(load(F['whoosh'])), peak_db=-3), 0.005, 0.08))
    p = load(F['paper'])
    po = max(onsets(p), key=lambda o: np.abs(p[o: o + 4800]).max())
    save('paper', fade(level(trim(p[max(0, po - 480): po + int(0.9 * SR)]), peak_db=-2), 0.002, 0.2))
    tk = load(F['tick'])
    to = onsets(tk)[2] if len(onsets(tk)) > 2 else onsets(tk)[0]
    save('tick', fade(level(tk[max(0, to - 120): to + int(0.25 * SR)], peak_db=-3), 0.001, 0.05))
