"""Checks for tools/vo/repace.py (no audio): python3 tools/vo/test_repace.py"""
import copy, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repace import LineMap, remap_shot, build_maps  # noqa: E402

ok = 0


def eq(a, b, what):
    global ok
    if isinstance(a, float) or isinstance(b, float):
        good = abs(a - b) < 1e-3
    else:
        good = a == b
    if not good:
        raise AssertionError(f'{what}: got {a!r}, want {b!r}')
    ok += 1


SHOT = {
    'i': 0, 'dur': 4.0, 'macro': 'replayFreeze',
    'args': {'shot': {'macro': 'duel', 'args': {'contactAt': 0.75, 'dur': 1.4}}, 'freezeAt': 1.05, 'dur': 2.7,
             'inner': {'macro': 'duel', 'args': {'contactAt': 0.5}}},
    'ui': [
        {'type': 'var', 'verdict': 'NO GOAL', 't': 0.0, 'at': 0.3},          # at > t: shot seconds
        {'type': 'var', 'verdict': 'GOAL', 't': 1.0, 'at': 0.5},             # at <= t: relative to t
        {'type': 'counter', 'style': 'badge', 'from': 1, 'to': 2, 't': -1, 'dur': 99, 'at': 2.0},
        {'type': 'stat', 't': 1.0, 'dur': 2.0, 'rowAt': [1.5, 2.5]},
        {'type': 'decide', 't': 1.0, 'countAt': 1.6, 'step': 0.5, 'count': 3, 'revealAt': 3.4},
        {'type': 'tally', 't': 0.5, 'flips': [{'year': 1966, 't': 1.0}]},
    ],
    'punch': [{'t': 2.0, 'mul': 1.2}],
    'stingAt': [1.0, 3.0],
    'acts': {'ref': [{'t': 0, 'pose': 'a'}, {'t': 2.0, 'pose': 'b', 'look': [0, 0.1]}]},
    'patch': {'camera': [{'t': 0, 'frame': 'ms'}, {'t': 4.0, 'frame': 'cu'}], 'freezeAt': 1.0, 'freezeCam': {'t': 1.2, 'dur': 0.6, 'zoom': 1.3}},
    'add': {'sfx': [{'t': 1.0, 'src': 'x'}], 'shake': [{'t': 2.0, 'amt': 1, 'dur': 0.4}], 'marks': [{'type': 'ring', 'at': [[540, 1500]], 't': 1.0}]},
    'cuts': [
        {'at': 0, 'macro': 'portrait', 'args': {'dur': 1.0}, 'ui': [{'type': 'stamp', 't': 0.2}], 'punch': [{'t': 0.5, 'mul': 1.1}]},
        {'at': 2.0, 'ui': [{'type': 'stamp', 't': 0.4, 'dur': 1.0}], 'camera': [{'t': 0.0}, {'t': 1.0}], 'stingAt': [0.5],
         'macro': 'splitScreen', 'args': {'a': {'macro': 'refereeCall.1', 'args': {'dur': 0.9}}, 'b': {'macro': 'x', 'args': {'t': 0.3}}, 'dur': 4.2},
         'add': {'sfx': [{'t': 0.1, 'src': 'y'}]}, 'acts': {'p': [{'t': 0.19}]}},
    ],
}

# ---- identity
m = LineMap(4.0)
eq(remap_shot(SHOT, m) is SHOT, True, 'identity map returns the shot unchanged')

# ---- stretch: tempo 1.25 -> every time x 0.8
m = LineMap(4.0, tempo=1.25)
s = remap_shot(copy.deepcopy(SHOT), m)
eq(s['dur'], 3.2, 'stretched dur')
eq(s['args'], SHOT['args'], 'args (inner shot clock) untouched')
eq(s['cuts'][1]['args'], SHOT['cuts'][1]['args'], 'split a/b args untouched')
eq(s['ui'][0]['at'], 0.24, 'var at (shot seconds) scaled')
eq(s['ui'][1]['t'], 0.8, 'var t scaled')
eq(s['ui'][1]['at'], 0.4, 'var at (relative) scaled')
eq(s['ui'][2]['t'], -1, 'badge t=-1 kept')
eq(s['ui'][2]['dur'], 99, 'badge dur 99 kept')
eq(s['ui'][2]['at'], 1.6, 'counter at scaled')
eq(s['ui'][3]['dur'], 1.6, 'ui dur scaled as an interval')
eq(s['ui'][3]['rowAt'], [1.2, 2.0], 'stat rowAt')
eq(s['ui'][4]['countAt'], 1.28, 'decide countAt')
eq(s['ui'][4]['revealAt'], 2.72, 'decide revealAt')
eq(s['ui'][4]['step'], 0.4, 'decide step')
eq(s['ui'][5]['flips'][0]['t'], 0.8, 'tally flips t')
eq(s['punch'][0]['t'], 1.6, 'punch')
eq(s['stingAt'], [0.8, 2.4], 'stingAt')
eq(s['acts']['ref'][1]['t'], 1.6, 'acts t')
eq(s['acts']['ref'][1]['look'], [0, 0.1], 'acts look untouched')
eq(s['patch']['camera'][1]['t'], 3.18, 'patch camera key at the end pulled inside the line (dur - 0.02)')
eq(s['patch']['freezeAt'], 0.8, 'patch freezeAt')
eq(s['patch']['freezeCam']['t'], 0.96, 'freezeCam t')
eq(s['patch']['freezeCam']['dur'], 0.48, 'freezeCam dur')
eq(s['add']['sfx'][0]['t'], 0.8, 'add sfx t')
eq(s['add']['shake'][0]['dur'], 0.32, 'add shake dur')
eq(s['add']['marks'][0]['at'], [[540, 1500]], 'mark positions untouched')
eq(s['cuts'][0]['at'], 0.0, 'cut at 0 stays 0')
eq(s['cuts'][0]['ui'][0]['t'], 0.16, 'segment ui t (segment seconds) scaled')
eq(s['cuts'][1]['at'], 1.6, 'cut at scaled')
eq(s['cuts'][1]['ui'][0]['t'], 0.32, 'segment ui t: f(2.4) - 1.6')
eq(s['cuts'][1]['ui'][0]['dur'], 0.8, 'segment ui dur')
eq(s['cuts'][1]['camera'][1]['t'], 0.8, 'segment camera')
eq(s['cuts'][1]['stingAt'], [0.4], 'segment stingAt')
eq(s['cuts'][1]['add']['sfx'][0]['t'], 0.08, 'segment add sfx')
eq(s['cuts'][1]['acts']['p'][0]['t'], 0.152, 'segment acts')
eq(SHOT['ui'][0]['at'], 0.3, 'input not mutated')

# ---- pre-pause 0.6 + post-hold 0.7
m = LineMap(4.0, pre=0.6, post=0.7)
s = remap_shot(copy.deepcopy(SHOT), m)
eq(s['dur'], 5.3, 'pre+post dur')
eq(s['ui'][0]['t'], 0.6, 'var t shifted')
eq(s['ui'][0]['at'], 0.9, 'var at (shot s) shifted')
eq(s['ui'][1]['at'], 0.5, 'var at (relative) unchanged by a shift')
eq(s['ui'][3]['dur'], 2.0, 'dur unchanged by a shift')
eq(s['ui'][4]['step'], 0.5, 'decide step unchanged by a shift')
eq(s['punch'][0]['t'], 2.6, 'punch shifted')
eq(s['patch']['camera'][0]['t'], 0.6, 'camera key 0 shifted')
eq(s['cuts'][0]['at'], 0.0, 'head cut stays at 0')
eq(s['cuts'][0]['ui'][0]['t'], 0.8, 'head cut segment times shifted by the pause')
eq(s['cuts'][1]['at'], 2.6, 'cut shifted')
eq(s['cuts'][1]['ui'][0]['t'], 0.4, 'later segment: segment seconds unchanged')
eq(s['args'], SHOT['args'], 'args untouched (pre)')

# ---- split inside the line at 2.5 s, pause 0.9
m = LineMap(4.0, split_at=2.5, split=0.9)
s = remap_shot(copy.deepcopy(SHOT), m)
eq(s['dur'], 4.9, 'split dur')
eq(s['punch'][0]['t'], 2.0, 'before the split: unchanged')
eq(s['stingAt'], [1.0, 3.9], 'after the split: +0.9')
eq(s['ui'][3]['dur'], 2.9, 'an overlay spanning the split grows')
eq(s['cuts'][1]['at'], 2.0, 'cut before the split unchanged')
eq(s['cuts'][1]['ui'][0]['t'], 0.4, 'segment time before the split')
eq(s['cuts'][1]['ui'][0]['dur'], 1.9, 'segment overlay spanning the split grows')
eq(s['cuts'][1]['stingAt'], [1.4], 'segment sting at the split point (2.0+0.5) moves with it')
eq(s['patch']['camera'][1]['t'], 4.88, 'end key: 4.0 + 0.9, pulled to dur - 0.02')

# ---- end gap
m = LineMap(4.0, gap_delta=-0.35)
eq(m.dur, 3.65, 'gap shortened')
eq(m(3.0), 3.0, 'speech untouched by the end gap')

# ---- build_maps: chapters, gaps, matches, split word
vo = {
    'durs': [2.0, 3.0, 2.0, 2.5],
    'lines': ['One two.', 'Three four five.', 'No goal.', 'Down? It is.'],
    'chapters': [{'id': 'a', 'start': 0.0, 'n': 2}, {'id': 'b', 'start': 5.0, 'n': 2}],
    'words': [{'w': 'One', 's': 0.1, 'e': 0.4}, {'w': 'two.', 's': 0.5, 'e': 0.9},
              {'w': 'Three', 's': 2.1, 'e': 2.4}, {'w': 'four', 's': 2.5, 'e': 2.8}, {'w': 'five.', 's': 2.9, 'e': 3.3},
              {'w': 'No', 's': 5.1, 'e': 5.3}, {'w': 'goal.', 's': 5.4, 'e': 5.8},
              {'w': 'Down?', 's': 7.1, 'e': 7.5}, {'w': 'It', 's': 7.9, 'e': 8.0}, {'w': 'is.', 's': 8.1, 'e': 8.4}],
}
spec = {'chapters': {'a': {'tempo': 1.25, 'gap': 0.2, 'fromGap': 0.6}},
        'lines': [{'match': 'No goal', 'pre': 0.6, 'post': 0.7}, {'match': 'Down?', 'split': {'word': 'It', 'pause': 0.9}}]}
maps, starts, chap = build_maps(vo, spec)
eq([mm.tempo for mm in maps], [1.25, 1.25, 1.0, 1.0], 'chapter tempo applies to its lines only')
eq(maps[1].gap_delta, 0.2 - 0.6 / 1.25, 'end gap on the chapter\'s last line only')
eq(maps[0].gap_delta, 0.0, 'no gap change inside the chapter')
eq(maps[1].dur, round(3.0 / 1.25 + 0.2 - 0.48, 3), 'last line dur')
eq((maps[2].pre, maps[2].post), (0.6, 0.7), 'pre/post by match')
eq(maps[3].split_at, 0.7, 'split in the middle of the gap before "It" (7.5..7.9 -> 0.7 into a line that starts at 7.0)')

print(f'repace: {ok} checks OK')
