# Sound design

`sfx.js` mixes the voice with synthesised effects (no samples, no music) and normalises the result. You only write `SOUND(fx, S, E, L, dur)` in story.js. `S(i)`/`E(i)`/`L(i)` are the start/end/length of shot `i` (0-based, in SHOTS order). A soft room tone is already laid under everything.

Gains are small numbers: beds around `.004–.012`, one-shots around `.01–.04`. The voice must stay clearly on top. If an effect is audible on its own in a quiet part, it's loud enough.

## Helpers in `fx`

| Helper | Use |
|---|---|
| `birds(t0, t1, g, pan?)` | daytime, outdoors |
| `cricket(t0, t1, freq≈4300, pan, g)` | evening/night (use two at different freqs/pans) |
| `wind(t0, t1, g)` · `brook(t0, t1, g)` · `fan(t0, t1, g)` · `ac(t0, t1, g)` | ambience beds |
| `babble(t0, t1, g)` | crowd/classroom murmur |
| `laughs(t0, t1, g)` | children laughing/playing |
| `steps(t0, t1, dt, g)` | footsteps (dt .1 running, .5 walking) |
| `rustle(t, len, g)` | paper, leaves, cloth, unwrapping |
| `thud(t, g)` · `thud2(t, g)` · `kick(t, g)` | impacts, a bag landing, a fall, a ball kick |
| `whoosh(t, len, g)` · `swish(t, g)` | throws, a cane, quick moves |
| `clink(t, g)` · `bangles(t, g)` | steel glasses, amma's bangles |
| `clang(t, g)` · `bell(t, g, n)` · `templeBell(t, g)` | school bell, cycle bell, temple |
| `crow(t, g)` · `cluck(t, g)` · `rooster(t, g)` | village animals (rooster = morning) |
| `tick(t0, t1, g)` | clock (waiting, night) |
| `gulp(t, g)` · `sob(t0, t1, g)` · `beat(t, g)` | swallowing, crying, a heartbeat (fear, tension) |
| `chime(t, n, g)` | soft rising notes for tender/realisation moments (keep g ≈ .003) |
| `chalk`, `crackle` (fire/sparkler), `plop` (water), `scrub` (brushing), `chain`, `clack` (sticks, keyboard), `whirr`, `buzz` (spinning toy, phone), `roll` (tyres, carts), `engine` (bus) | specific actions |
| `noiseHit`, `tone`, `bed` | raw building blocks for anything else |

## Example

```js
function SOUND(fx, S, E, L, dur) {
  const { birds, cricket, steps, laughs, thud2, clang, chime, wind } = fx;
  birds(0, E(5), .006); wind(0, dur, .004);
  [1.2, 1.6, 2.0, 2.4].forEach(h => clang(S(6) + h, .03));   // the school bell, 4 hits in shot 6
  steps(S(7), E(7), .11, .014); laughs(S(7), E(7), .01);
  thud2(S(8) + .62, .035);                                    // the bag lands on the cot
  cricket(S(12), E(15), 4300, -.4, .005); cricket(S(12) + .4, E(15), 4600, .4, .004);
  chime(S(20) + .6, 4, .003);                                 // the emotional turn
}
```

Match effects to what is on screen at that moment (the stone hits the mango at `S(7)+.9`, the same moment it is drawn). Quiet sections after the emotional turn should stay mostly ambience; silence is part of the feeling.
