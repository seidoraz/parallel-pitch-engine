"""
Procedural FALLBACK sound effects for the SFX layer (public/sfx/*.wav, 48 kHz stereo).

These are stand-ins so every Short has a full sound layer today. Real CC0 recordings dropped into
public/sfx/ with the same file names replace them automatically (see public/sfx/LICENSES.md).
Never overwrites a file that is listed as a real recording in LICENSES.md.

Usage:  python tools/sfx/synth.py            (writes every missing / synthetic file)
        python tools/sfx/synth.py --force    (rewrites all synthetic files)
"""
import os, sys, re
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sfx')
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def bp(x, lo, hi, order=4):
    sos = signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def lp(x, f, order=4):
    return signal.sosfilt(signal.butter(order, f, 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=4):
    return signal.sosfilt(signal.butter(order, f, 'highpass', fs=SR, output='sos'), x)


def env(d, a=0.005, r=0.2, curve=4.0):
    n = int(d * SR)
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    tt = np.arange(n - na) / SR
    e[na:] = np.exp(-tt / max(1e-4, r) * (curve / 4))
    return e


def reverb(x, size=0.6, wet=0.35, decay=0.5):
    """cheap convolution reverb with an exponentially decaying noise IR (stereo decorrelated)"""
    n = int(size * SR)
    tt = np.arange(n) / SR
    irl = rng.standard_normal(n) * np.exp(-tt / (decay / 6.9))
    irr = rng.standard_normal(n) * np.exp(-tt / (decay / 6.9))
    irl, irr = lp(irl, 6000), lp(irr, 6000)
    irl /= np.abs(irl).sum() ** 0.5 * 8
    irr /= np.abs(irr).sum() ** 0.5 * 8
    L = np.pad(signal.fftconvolve(x, irl), (0, 1))[: len(x) + n]
    R = np.pad(signal.fftconvolve(x, irr), (0, 1))[: len(x) + n]
    dry = np.pad(x, (0, n))
    return np.stack([dry * (1 - wet) + L * wet * 3, dry * (1 - wet) + R * wet * 3], 1)


def stereo(x, width=0.0):
    if x.ndim == 2:
        return x
    if width <= 0:
        return np.stack([x, x], 1)
    d = int(0.011 * SR * width)
    return np.stack([x, np.concatenate([np.zeros(d), x[:-d]]) if d else x], 1)


def norm(x, peak=0.89):
    m = np.abs(x).max()
    return x / m * peak if m > 0 else x


def fade(x, fi=0.01, fo=0.05):
    n = len(x)
    a, b = int(fi * SR), int(fo * SR)
    e = np.ones(n)
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[n - b:] = np.linspace(1, 0, b)
    return x * (e[:, None] if x.ndim == 2 else e)


# ---------------------------------------------------------------- crowd

def crowd_layer(d, density=60, pitch=1.0, energy=0.5, seed=0):
    """many voices = band-limited noise with slowly wandering formants + sparse shouts"""
    r = np.random.default_rng(seed)
    n = int(d * SR)
    out = np.zeros(n)
    base = bp(r.standard_normal(n), 250 * pitch, 3200 * pitch, 2)
    # slow swell of the whole crowd
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * (0.13 + r.random() * 0.1) * t(d) + r.random() * 6)
    out += base * lfo * 0.6
    # individual shouts: short formant bursts
    for _ in range(int(density * d)):
        st = r.integers(0, max(1, n - int(0.6 * SR)))
        dur = 0.15 + r.random() * 0.45
        f0 = (120 + r.random() * 160) * pitch
        tt = t(dur)
        voice = signal.sawtooth(2 * np.pi * (f0 * (1 + 0.05 * np.sin(2 * np.pi * 5 * tt))) * tt)
        for fmt in (500 + r.random() * 300, 1100 + r.random() * 500):
            voice = voice + bp(voice, fmt * 0.8, fmt * 1.25, 2) * 2
        e = np.sin(np.pi * np.clip(tt / dur, 0, 1)) ** 1.5
        seg = voice * e * (0.04 + 0.08 * r.random()) * (0.5 + energy)
        out[st:st + len(seg)] += seg[: n - st]
    out = lp(out, 5500)
    return out


def crowd_bed(d=12.0):
    """stadium ambience, loopable"""
    L = crowd_layer(d, 70, 1.0, 0.4, 1)
    R = crowd_layer(d, 70, 1.03, 0.4, 2)
    x = np.stack([L, R], 1)
    # loop: crossfade the tail into the head
    k = int(1.0 * SR)
    x[:k] = x[:k] * np.linspace(0, 1, k)[:, None] + x[-k:] * np.linspace(1, 0, k)[:, None]
    return norm(x[:-k], 0.5)


def crowd_swell(d=4.5):
    """goal roar: fast rise, long sustain, decay"""
    L = crowd_layer(d, 220, 1.08, 1.2, 3)
    R = crowd_layer(d, 220, 1.12, 1.2, 4)
    x = np.stack([L, R], 1)
    tt = t(d)
    e = np.clip(tt / 0.35, 0, 1) ** 0.6 * np.exp(-np.clip(tt - 1.6, 0, None) / 1.6)
    x = x * e[:, None]
    x += stereo(hp(noise(d), 800) * e * 0.08, 0.5)  # air of the roar
    return norm(fade(x, 0.005, 0.4), 0.89)


def chant(d=6.0):
    """rhythmic terrace chant: 'O-LE, O-LE' on a 2-beat pulse with claps"""
    n = int(d * SR)
    out = np.zeros((n, 2))
    bpm = 118
    beat = 60 / bpm
    notes = [(0, 1.0, 330), (1, 1.0, 392), (2.5, 0.5, 330), (3, 1.0, 392)]
    bar = 4 * beat
    for b0 in np.arange(0, d, bar):
        for (pos, ln, f) in notes:
            st = b0 + pos * beat
            if st >= d:
                continue
            dur = ln * beat * 0.95
            tt = t(dur)
            voices = np.zeros(len(tt))
            for v in range(24):
                fv = f * (1 + rng.normal(0, 0.012)) * (0.5 if v % 3 == 0 else 1)
                voices += signal.sawtooth(2 * np.pi * fv * tt + rng.random() * 6)
            for fmt in (700, 1200, 2600):
                voices = voices + bp(voices, fmt * 0.85, fmt * 1.2, 2) * 1.5
            e = np.clip(tt / 0.05, 0, 1) * np.clip((dur - tt) / 0.08, 0, 1)
            seg = lp(voices, 4000) * e * 0.02
            i = int(st * SR)
            out[i:i + len(seg)] += stereo(seg[: n - i], 0.4)
    # claps on 2 and 4
    for b0 in np.arange(beat, d, 2 * beat):
        c = hp(noise(0.08), 900) * env(0.08, 0.001, 0.02)
        i = int(b0 * SR)
        for k in range(12):
            j = i + int(rng.random() * 0.02 * SR)
            out[j:j + len(c)] += stereo(c[: n - j] * 0.04)
    bed = crowd_bed(d + 1.2)
    out[: min(n, len(bed))] += bed[:n] * 0.5
    return norm(fade(out, 0.3, 0.6), 0.75)


def despair(d=2.5):
    """collective groan: falling pitch"""
    tt = t(d)
    x = np.zeros(len(tt))
    for v in range(40):
        f0 = 180 + rng.random() * 120
        f = f0 * (1 - 0.35 * tt / d)
        x += signal.sawtooth(2 * np.pi * np.cumsum(f) / SR + rng.random() * 6)
    x = bp(x, 300, 1500, 2) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 0.8
    return norm(stereo(lp(x, 2500), 0.6), 0.7)


# ---------------------------------------------------------------- ball

def kick(take=0):
    """foot on ball: low thump (pitch drop) + leather slap + grass tick"""
    r = np.random.default_rng(10 + take)
    d = 0.45
    tt = t(d)
    f = 95 + 120 * np.exp(-tt / 0.018) + take * 8
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 0.09)
    slap = bp(r.standard_normal(len(tt)), 900, 4200) * env(d, 0.0005, 0.012) * 0.9
    tick = hp(r.standard_normal(len(tt)), 5000) * env(d, 0.0002, 0.004) * 0.3
    x = thump * 1.1 + slap + tick
    return norm(stereo(x), 0.95)


def header():
    d = 0.35
    tt = t(d)
    f = 140 + 160 * np.exp(-tt / 0.012)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 0.05) + bp(noise(d), 700, 2500) * env(d, 0.0005, 0.01) * 0.6
    return norm(stereo(x), 0.9)


def net():
    """ball into the net: swish + rope rattle"""
    d = 1.2
    tt = t(d)
    sw = bp(noise(d), 1500, 7000) * env(d, 0.01, 0.18) * 0.8
    rattle = np.zeros(len(tt))
    for k in range(18):
        st = int((0.02 + rng.random() * 0.35) * SR)
        c = bp(noise(0.05), 2000, 6000) * env(0.05, 0.0005, 0.01)
        rattle[st:st + len(c)] += c * (0.25 + 0.4 * rng.random())
    thud = np.sin(2 * np.pi * 70 * tt) * env(d, 0.002, 0.06) * 0.5
    return norm(reverb(sw + rattle + thud, 0.4, 0.2, 0.5), 0.85)


def post():
    """ball off the woodwork/aluminium: inharmonic metallic clang"""
    d = 2.2
    tt = t(d)
    x = np.zeros(len(tt))
    for (f, a, dec) in [(523, 1, 0.9), (1347, 0.7, 0.6), (2433, 0.5, 0.4), (3711, 0.35, 0.25), (5190, 0.2, 0.15)]:
        x += a * np.sin(2 * np.pi * f * tt + rng.random()) * np.exp(-tt / dec)
    k = kick(1)[:, 0]
    x[: len(k)] += k * 0.7
    hit = bp(noise(d), 1000, 8000) * env(d, 0.0005, 0.01) * 0.8
    return norm(reverb((x * 0.5 + hit), 0.8, 0.25, 0.9), 0.9)


# ---------------------------------------------------------------- whistle

def whistle(kind='short'):
    """referee pea whistle: ~2.9 kHz with the pea's fast trill + breath"""
    pat = {'short': [(0, 0.35)], 'final': [(0, 0.45), (0.6, 0.45), (1.2, 1.1)], 'double': [(0, 0.25), (0.35, 0.3)]}[kind]
    d = pat[-1][0] + pat[-1][1] + 0.6
    n = int(d * SR)
    out = np.zeros(n)
    for (st, ln) in pat:
        tt = t(ln)
        trill = 1 + 0.035 * np.sign(np.sin(2 * np.pi * 38 * tt))
        f = 2900 * trill
        tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
        breath = bp(rng.standard_normal(len(tt)), 2000, 6000) * 0.25
        e = np.clip(tt / 0.02, 0, 1) * np.clip((ln - tt) / 0.04, 0, 1)
        i = int(st * SR)
        out[i:i + len(tt)] += (tone + breath) * e
    return norm(reverb(out, 0.9, 0.3, 1.1), 0.8)


# ---------------------------------------------------------------- feet

def step_grass(take=0):
    r = np.random.default_rng(30 + take)
    d = 0.18
    x = lp(r.standard_normal(int(d * SR)), 2500) * env(d, 0.002, 0.03)
    x += np.sin(2 * np.pi * 60 * t(d)) * env(d, 0.001, 0.02) * 0.6
    for k in range(5):  # blades
        st = int(r.random() * 0.05 * SR)
        c = hp(r.standard_normal(int(0.01 * SR)), 3000) * 0.2
        x[st:st + len(c)] += c
    return x


def boots_run(d=3.0, bpm=170):
    n = int(d * SR)
    out = np.zeros(n)
    for k, st in enumerate(np.arange(0, d - 0.2, 60 / bpm)):
        s = step_grass(k % 4) * (0.7 + 0.3 * rng.random())
        i = max(0, int((st + rng.normal(0, 0.006)) * SR))
        out[i:i + len(s)] += s[: n - i]
    return norm(stereo(out, 0.2), 0.6)


def tunnel_steps(d=3.5, bpm=112):
    """studs on concrete in a tiled tunnel: clacks + long slap-back reverb"""
    n = int(d * SR)
    out = np.zeros(n)
    for k, st in enumerate(np.arange(0.1, d - 0.4, 60 / bpm)):
        for p in range(3):  # three players, slightly out of step
            j = max(0, int((st + p * 0.07 + rng.normal(0, 0.01)) * SR))
            c = bp(rng.standard_normal(int(0.04 * SR)), 1500, 6000) * env(0.04, 0.0003, 0.006) * (0.5 + 0.3 * rng.random())
            c += np.sin(2 * np.pi * 180 * t(0.04)) * env(0.04, 0.0005, 0.01) * 0.3
            out[j:j + len(c)] += c[: n - j]
    rv = reverb(out, 1.4, 0.55, 1.6)
    return norm(fade(rv[:n], 0.05, 0.3), 0.6)


# ---------------------------------------------------------------- rooms

def room_tone(d=10.0):
    """locker room: low HVAC hum, faint distant crowd through walls, tiny drips"""
    tt = t(d)
    hum = 0.25 * np.sin(2 * np.pi * 50 * tt) + 0.1 * np.sin(2 * np.pi * 100 * tt)
    air = lp(noise(d), 400) * 0.6
    far = lp(crowd_layer(d, 20, 1.0, 0.2, 9), 600) * 0.6
    x = stereo(hum * 0.15 + air + far, 0.6)
    k = int(0.8 * SR)
    x[:k] = x[:k] * np.linspace(0, 1, k)[:, None] + x[-k:] * np.linspace(1, 0, k)[:, None]
    return norm(x[:-k], 0.35)


def shutter():
    """press camera: mirror slap + shutter click"""
    d = 0.25
    x = np.zeros(int(d * SR))
    for st, a in [(0, 1.0), (0.055, 0.7)]:
        c = bp(noise(0.02), 1500, 9000) * env(0.02, 0.0002, 0.004) * a
        i = int(st * SR)
        x[i:i + len(c)] += c
    return norm(stereo(x), 0.7)


def whoosh(d=0.45):
    """camera whip: band-pass sweep of air"""
    tt = t(d)
    x = noise(d)
    out = np.zeros(len(x))
    hop = 512
    for i in range(0, len(x) - hop, hop):
        k = i / len(x)
        fc = 300 + 3500 * np.sin(np.pi * k) ** 2
        seg = bp(x[max(0, i - 2048):i + hop], fc * 0.7, fc * 1.4, 2)[-hop:]
        out[i:i + hop] = seg
    out *= np.sin(np.pi * tt / d) ** 2
    return norm(stereo(out, 0.8), 0.7)


def paper():
    """newspaper slapped down"""
    d = 0.5
    x = bp(noise(d), 600, 6000) * env(d, 0.001, 0.05)
    x += np.sin(2 * np.pi * 90 * t(d)) * env(d, 0.001, 0.04) * 0.6
    crinkle = np.zeros(len(x))
    for k in range(25):
        st = int((0.03 + rng.random() * 0.3) * SR)
        c = hp(noise(0.006), 3000) * (0.05 + 0.1 * rng.random())
        crinkle[st:st + len(c)] += c
    return norm(stereo(x + crinkle), 0.8)


def tick():
    d = 0.08
    x = bp(noise(d), 2500, 8000) * env(d, 0.0002, 0.004) + np.sin(2 * np.pi * 1800 * t(d)) * env(d, 0.0002, 0.01) * 0.4
    return norm(stereo(x), 0.6)


# ------------------------------------------------------------------ VAR / edit hits (v6)

def var_beep():
    """VAR 'check' chime: two tones 880 -> 1320 Hz, 90 ms each, slight digital grit (bit-crush)"""
    d = 0.4
    x = np.zeros(int(d * SR))
    for st, f in [(0.0, 880.0), (0.12, 1320.0)]:
        tt = t(0.09)
        tone = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt) + 0.08 * np.sign(np.sin(2 * np.pi * f * tt)))
        e = np.minimum(1, tt / 0.004) * np.minimum(1, (0.09 - tt) / 0.02)
        i = int(st * SR)
        x[i:i + len(tt)] += tone * e
    x = np.round(x * 24) / 24  # grit
    y = reverb(x, 0.25, 0.18, 0.25)[: len(x)]
    return norm(y, 0.8)


def stamp():
    """heavy rubber stamp: 70-90 Hz thump + paper slap"""
    d = 0.3
    tt = t(d)
    f = 70 + 30 * np.exp(-tt / 0.03)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 0.07)
    slap = bp(noise(d), 700, 5000) * env(d, 0.0005, 0.018) * 0.7
    knock = bp(noise(d), 200, 900) * env(d, 0.0005, 0.03) * 0.5
    return norm(stereo(np.tanh((thump + slap + knock) * 1.8), 0.2), 0.89)


def impact():
    """cinematic sub hit: sine drop 60 -> 35 Hz + noise burst + 1.2 s tail"""
    d = 1.5
    tt = t(d)
    f = 35 + 25 * np.exp(-tt / 0.18) + 60 * np.exp(-tt / 0.015)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.45)
    burst = lp(noise(d), 2500) * env(d, 0.0005, 0.06) * 0.8
    crack = hp(noise(d), 3000) * env(d, 0.0002, 0.01) * 0.3
    x = np.tanh((sub * 1.3 + burst + crack) * 1.5)
    y = reverb(x, 1.2, 0.3, 1.1)[: len(x)]
    y *= np.minimum(1, (d - tt) / 0.2)[:, None]
    return norm(y, 0.89)


def riser_fx(d=2.0):
    """filtered-noise + tonal riser, ends on a clean cut"""
    tt = t(d)
    x = noise(d)
    out = np.zeros(len(x))
    hop = 512
    for i in range(0, len(x) - hop, hop):
        k = i / len(x)
        fc = 250 + 7000 * k ** 2
        out[i:i + hop] = bp(x[max(0, i - 2048):i + hop], fc * 0.6, fc * 1.5, 2)[-hop:]
    f = 110 * 2 ** (2.5 * tt / d)  # tonal sweep up 2.5 octaves
    tone = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * 0.25
    y = (out + tone) * (tt / d) ** 2.2
    y[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return norm(stereo(y, 0.7), 0.85)


def glitch():
    """bit-crushed digital stutter (glitch transitions, VAR scan)"""
    d = 0.25
    x = np.zeros(int(d * SR))
    pos = 0
    k = 0
    while pos < len(x):
        n = int((0.012 + 0.02 * rng.random()) * SR)
        seg = np.sign(np.sin(2 * np.pi * (300 + 2400 * rng.random()) * t(n / SR))) * (0.4 + 0.6 * rng.random())
        if k % 3 == 2:
            seg = bp(noise(n / SR), 1000, 8000) * 1.5
        x[pos:pos + n] = seg[: len(x) - pos]
        pos += n + int(0.004 * SR * rng.random())
        k += 1
    x = np.round(x * 6) / 6
    x = x[:: 3].repeat(3)[: len(x)]  # sample-rate crush
    x *= np.minimum(1, (d - t(d)) / 0.03)
    return norm(stereo(x, 0.4), 0.7)


def tile_flip():
    """split-flap board flip (the tally)"""
    d = 0.15
    x = np.zeros(int(d * SR))
    for st, a, lo in [(0, 1.0, 1800), (0.028, 0.6, 1200), (0.05, 0.35, 900)]:
        c = bp(noise(0.015), lo, 7000) * env(0.015, 0.0002, 0.003) * a
        c += np.sin(2 * np.pi * 420 * t(0.015)) * env(0.015, 0.0002, 0.005) * a * 0.5
        i = int(st * SR)
        x[i:i + len(c)] += c
    return norm(stereo(x, 0.3), 0.75)


def heartbeat():
    """low double thump ('lub-dub'), loopable 1.6 s"""
    d = 1.6
    x = np.zeros(int(d * SR))
    for st, a in [(0.0, 1.0), (0.28, 0.65)]:
        tt = t(0.25)
        f = 45 + 25 * np.exp(-tt / 0.03)
        thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.07) * np.minimum(1, tt / 0.004)
        i = int(st * SR)
        x[i:i + len(tt)] += lp(thump, 180) * a
    return norm(stereo(np.tanh(x * 1.5)), 0.85)


SOUNDS = {
    'crowd_bed': crowd_bed,
    'crowd_swell': crowd_swell,
    'crowd_chant': chant,
    'crowd_despair': despair,
    'kick_1': lambda: kick(0),
    'kick_2': lambda: kick(1),
    'kick_3': lambda: kick(2),
    'header': header,
    'net': net,
    'post': post,
    'whistle_short': lambda: whistle('short'),
    'whistle_final': lambda: whistle('final'),
    'boots_run': boots_run,
    'tunnel_steps': tunnel_steps,
    'room_tone': room_tone,
    'shutter': shutter,
    'whoosh': whoosh,
    'paper': paper,
    'tick': tick,
    'var_beep': var_beep,
    'stamp': stamp,
    'impact': impact,
    'riser': riser_fx,
    'glitch': glitch,
    'tile_flip': tile_flip,
    'heartbeat': heartbeat,
}


def real_files():
    """names marked as real recordings in LICENSES.md (never overwritten)"""
    p = os.path.join(ROOT, 'LICENSES.md')
    if not os.path.exists(p):
        return set()
    out = set()
    for line in open(p, encoding='utf8'):
        m = re.match(r'\|\s*`?([a-z0-9_]+)\.wav`?\s*\|\s*(real|REAL)', line)
        if m:
            out.add(m.group(1))
    return out


if __name__ == '__main__':
    os.makedirs(ROOT, exist_ok=True)
    force = '--force' in sys.argv
    keep = real_files()
    for name, fn in SOUNDS.items():
        path = os.path.join(ROOT, name + '.wav')
        if name in keep or (os.path.exists(path) and not force):
            continue
        x = np.asarray(fn(), dtype=np.float64)
        x = stereo(x) if x.ndim == 1 else x
        wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
        print('wrote', name, f'{len(x) / SR:.2f}s')
