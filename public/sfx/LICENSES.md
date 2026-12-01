# Sound effects: sources and licences

Every file here is played by the engine's sound layer (`src/engine/sound.ts`). Right now all of them are
**synthetic fallbacks** made by `python tools/sfx/synth.py` (code-generated, no licence needed).

To use a real recording: save it here under the **same file name** (48 kHz WAV, stereo or mono, trimmed,
no silence at the start), then change its row below to `real` with the source and licence.
`synth.py` never overwrites a file marked `real`.

Only CC0 / royalty-free sources that allow commercial use on YouTube without attribution problems:
Freesound (filter "Creative Commons 0"), Pixabay Sound Effects, Sonniss GDC Game Audio Bundle.

| file | status | what it must sound like | source | licence |
|---|---|---|---|---|
| `crowd_bed.wav` | synthetic | stadium ambience, steady murmur, loopable, 10+ s | | |
| `crowd_swell.wav` | synthetic | goal roar: instant rise, ~3 s peak, decay | | |
| `crowd_chant.wav` | synthetic | terrace chant / singing with claps, 6+ s, loopable | | |
| `crowd_despair.wav` | synthetic | collective groan "ohhh" (miss / defeat) | | |
| `kick_1.wav` | synthetic | foot strikes ball hard (close, dry) | | |
| `kick_2.wav` | synthetic | another take of a hard kick | | |
| `kick_3.wav` | synthetic | another take of a hard kick | | |
| `header.wav` | synthetic | ball off a head | | |
| `net.wav` | synthetic | ball hitting the net (swish + rattle) | | |
| `post.wav` | synthetic | ball off the post (metal clang) | | |
| `whistle_short.wav` | synthetic | single referee whistle blast | | |
| `whistle_final.wav` | synthetic | final whistle: three blasts, long last one | | |
| `boots_run.wav` | synthetic | boots sprinting on grass, ~3 s | | |
| `tunnel_steps.wav` | synthetic | studs on concrete in a tunnel, reverb, several players | | |
| `room_tone.wav` | synthetic | quiet locker room tone, loopable | | |
| `shutter.wav` | synthetic | press camera shutter | | |
| `whoosh.wav` | synthetic | short air whoosh for whip cuts (subtle) | | |
| `paper.wav` | synthetic | newspaper slapped on a desk | | |
| `tick.wav` | synthetic | clock tick | | |
