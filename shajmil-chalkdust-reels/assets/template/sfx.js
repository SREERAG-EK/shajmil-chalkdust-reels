// sfx.js – synthesised sound design (no music). The voice MP3 is mixed with effects you cue in story.js SOUND().
'use strict';
const SFX_LEVEL = 3.0;

async function buildMix(voiceAB, dur, shots) {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  const voiceBuf = voiceAB.byteLength ? await ctx.decodeAudioData(voiceAB.slice(0)) : ctx.createBuffer(1, SR, SR);   // no voice yet: silent
  const v = ctx.createBufferSource(); v.buffer = voiceBuf; v.connect(ctx.destination); v.start(0);
  const sfx = ctx.createGain(); sfx.gain.value = SFX_LEVEL;
  const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 6500;
  sfx.connect(warm).connect(ctx.destination);

  let seed = 11; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const NB = (() => { const b = ctx.createBuffer(1, SR * 2, SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; return b; })();
  const out = p => { const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(sfx); return n; };
  function noiseHit(t, len, o = {}) {
    const { type = 'bandpass', f = 2000, q = 1, gain = .1, attack = .005, pan = 0, fEnd = null } = o;
    const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (fEnd) fl.frequency.exponentialRampToValueAtTime(fEnd, t + len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(fl).connect(g).connect(out(pan)); s.start(t, R() * 1.5); s.stop(t + len + .05);
  }
  function tone(t, f, len, o = {}) {
    const { type = 'sine', gain = .1, attack = .003, pan = 0, fEnd = null } = o;
    const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(f, t);
    if (fEnd) osc.frequency.exponentialRampToValueAtTime(fEnd, t + len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    osc.connect(g).connect(out(pan)); osc.start(t); osc.stop(t + len + .05);
  }
  // a continuous filtered-noise bed between t0 and t1 with fades and slow movement (water, wind, TV murmur)
  function bed(t0, t1, o = {}) {
    const { type = 'lowpass', f = 800, q = .7, gain = .02, fade = .6, lfo = .3, depth = .5, pan = 0 } = o;
    const G = gain * 2.2;   // beds sit ~15-18 dB under the voice
    const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(G, t0 + fade);
    g.gain.setValueAtTime(G, Math.max(t0 + fade, t1 - fade)); g.gain.linearRampToValueAtTime(0, t1);
    const am = ctx.createGain(); am.gain.value = 1;
    const l = ctx.createOscillator(); l.frequency.value = lfo; const lg2 = ctx.createGain(); lg2.gain.value = depth; l.connect(lg2).connect(am.gain);
    s.connect(fl).connect(am).connect(g).connect(out(pan)); s.start(t0, R()); s.stop(t1 + .05); l.start(t0); l.stop(t1 + .05);
  }
  const birds = (t0, t1, gain, pan = .3) => { for (let t = t0 + R() * .4; t < t1; t += .7 + R() * 1.2) { const n = 2 + Math.floor(R() * 3), f = 2800 + R() * 1400; for (let k = 0; k < n; k++) tone(t + k * .11, f, .07, { gain: gain * 1.6, fEnd: f * 1.35, pan: pan * (R() - .5) * 2 }); } };
  const cricket = (t0, t1, f, pan, gain) => { for (let t = t0 + R() * .5; t < t1; t += .55 + R() * .5) for (let k = 0; k < 3; k++) tone(t + k * .028, f, .018, { gain: gain * 1.5, pan, attack: .002 }); };
  const steps = (t0, t1, dt, gain) => { for (let t = t0; t < t1; t += dt) { tone(t, 95, .12, { gain, fEnd: 55 }); noiseHit(t, .05, { type: 'lowpass', f: 600, gain: gain * .5 }); } };
  const bangles = (t, gain, pan = 0) => { for (let k = 0; k < 5; k++) { const f = 3200 + R() * 2600; tone(t + k * .035 + R() * .02, f, .35, { gain: gain * (1 - k * .12), pan }); tone(t + k * .035, f * 1.48, .2, { gain: gain * .4, pan }); } };
  const templeBell = (t, gain) => { [[392, 3.5], [784 * 1.02, 2.6], [1176 * 1.05, 1.8], [1650, 1.2]].forEach(([f, d], i) => tone(t, f, d, { gain: gain / (i + 1), attack: .004, pan: -.3 })); };
  const thud = (t, gain) => { tone(t, 110, .25, { gain, fEnd: 45 }); noiseHit(t, .06, { type: 'lowpass', f: 500, gain: gain * .6 }); };
  const rustle = (t, len, gain) => { for (let i = 0; i < len * 40; i++) noiseHit(t + R() * len, .03 + R() * .05, { f: 1800 + R() * 3000, q: .8, gain: gain * (.4 + R() * .6), attack: .002 }); };
  const clink = (t, gain, pan = 0) => { [2350, 3920, 5730].forEach((f, i) => tone(t, f, .5, { gain: gain / (i + 1.3), pan })); };
  const S = i => shots[i][0], E = i => shots[i][1], L = i => E(i) - S(i);
  // bicycle bell: a fast metallic trill
  const bell = (t, gain, n = 6) => { for (let k = 0; k < n; k++) { const tt = t + k * .045, g = gain * (1 - k / (n + 2)); tone(tt, 3150, .7, { gain: g, attack: .001 }); tone(tt, 4620, .5, { gain: g * .6, attack: .001 }); tone(tt, 6980, .3, { gain: g * .3, attack: .001 }); } };
  const freewheel = (t0, t1, gain, dt = .07) => { for (let t = t0; t < t1; t += dt) noiseHit(t, .015, { f: 4200, q: 3, gain, attack: .001 }); };
  const ride = (t0, t1, gain) => { bed(t0, t1, { f: 380, gain: gain, lfo: 6, depth: .3 }); freewheel(t0, t1, gain * .35, .09); };   // tyres on the road + chain
  const brook = (t0, t1, gain) => bed(t0, t1, { f: 900, gain, lfo: .4, depth: .6 });
  const thud2 = (t, gain) => { tone(t, 90, .3, { gain, fEnd: 40 }); noiseHit(t, .12, { type: "lowpass", f: 700, gain: gain * .8 }); };
  const fan = (t0, t1, gain) => bed(t0, t1, { f: 220, gain, lfo: 4.5, depth: .25, fade: .8 });
  const wind = (t0, t1, gain) => bed(t0, t1, { f: 700, gain, lfo: .3, depth: .6, fade: .8 });
  const crow = (t, gain, pan = .4) => { for (let k = 0; k < 2; k++) { tone(t + k * .32, 620, .22, { type: 'sawtooth', gain: gain * .5, fEnd: 480, pan }); noiseHit(t + k * .32, .2, { f: 1200, q: 2, gain: gain * .4, pan }); } };
  const babble = (t0, t1, gain) => { for (let t = t0; t < t1; t += .1 + R() * .18) tone(t, 300 + R() * 300, .1 + R() * .12, { type: 'triangle', gain: gain * R(), fEnd: 260 + R() * 320, pan: (R() - .5) * 1.4 }); bed(t0, t1, { type: 'bandpass', f: 800, q: 1.2, gain: gain * .4, lfo: 2, depth: .5 }); };
  const chalk = (t, len, gain) => { for (let x = 0; x < len; x += .02) noiseHit(t + x, .03, { f: 3000 + R() * 1500, q: 2, gain: gain * (.4 + R() * .6), attack: .002 }); };
  const clang = (t, gain) => { [[523, 1.6], [1187, 1.2], [1903, .9], [2741, .6], [3620, .4]].forEach(([f, d], i) => tone(t, f, d, { gain: gain / (i * .7 + 1), attack: .001, pan: -.1 })); noiseHit(t, .04, { f: 3000, gain: gain * .8 }); };
  const crackle = (t0, t1, gain) => { for (let t = t0; t < t1; t += .008 + R() * .02) noiseHit(t, .006 + R() * .01, { type: 'highpass', f: 3500, gain: gain * (.3 + R() * .7), attack: .0005, pan: (R() - .5) * .4 }); bed(t0, t1, { type: 'highpass', f: 5000, gain: gain * .3, fade: .1 }); };
  const plop = (t, gain) => { tone(t, 900, .12, { gain, fEnd: 300 }); noiseHit(t, .1, { f: 1500, q: 1, gain: gain * .5 }); };
  const cluck = (t, gain) => { for (let k = 0; k < 3; k++) tone(t + k * .13, 700 + R() * 200, .07, { type: 'square', gain: gain * .4, fEnd: 500 }); };
  const rooster = (t, gain) => { tone(t, 600, .25, { type: 'sawtooth', gain: gain * .3, fEnd: 900 }); tone(t + .25, 900, .7, { type: 'sawtooth', gain: gain * .3, fEnd: 650 }); };
  const whoosh = (t, len, gain) => noiseHit(t, len, { f: 600, fEnd: 2500, q: .7, gain, attack: len * .6 });
  const gulp = (t, gain) => { tone(t, 160, .12, { gain, fEnd: 90 }); noiseHit(t, .06, { type: 'lowpass', f: 500, gain: gain * .5 }); };
  const tick = (t0, t1, gain) => { for (let t = t0; t < t1; t += .5) tone(t, 2400, .02, { gain, attack: .001, pan: .5 }); };
  const scrub = (t0, t1, gain) => { for (let t = t0; t < t1; t += 1 / 7) noiseHit(t, .06, { f: 4500, q: 1, gain: gain * (.6 + R() * .4), attack: .01 }); };
  const chain = (t, gain) => { for (let k = 0; k < 5; k++) tone(t + k * .06 + R() * .03, 2600 + R() * 1800, .2, { gain: gain * (1 - k * .15), pan: .1 }); };

  const kick = (t, gain) => { tone(t, 120, .15, { gain, fEnd: 60 }); noiseHit(t, .05, { type: 'lowpass', f: 1200, gain: gain * .6 }); };
  const laughs = (t0, t1, gain) => { for (let t = t0; t < t1; t += .25 + R() * .35) for (let k = 0; k < 3; k++) tone(t + k * .09, 520 + R() * 280, .07, { type: 'triangle', gain: gain * R(), fEnd: 420, pan: (R() - .5) }); };
  const engine = (t0, t1, gain, fade) => { bed(t0, t1, { f: 180, gain, lfo: 9, depth: .3, fade: fade || .5 }); };
  const beat = (t, gain) => { tone(t, 60, .14, { gain, fEnd: 40 }); tone(t + .18, 55, .12, { gain: gain * .7, fEnd: 38 }); };
  const swish = (t, gain) => noiseHit(t, .12, { f: 1500, fEnd: 4000, q: 1, gain, attack: .08 });
  const sob = (t0, t1, gain) => { for (let t = t0; t < t1; t += .5 + R() * .3) tone(t, 460 + R() * 80, .2, { type: 'triangle', gain, fEnd: 340 }); };
  const chime = (t, n, gain) => { for (let k = 0; k < n; k++) tone(t + k * .45, 1400 + k * 160, 1.4, { gain, attack: .08 }); };
  const clack = (t, gain) => { tone(t, 700 + R() * 200, .06, { type: 'triangle', gain, fEnd: 500 }); noiseHit(t, .03, { f: 2000, q: 2, gain: gain * .6 }); };
  const whirr = (t0, t1, gain) => { for (let t = t0; t < t1; t += .5) tone(t, 500, .5, { type: 'sawtooth', gain: gain * .3, fEnd: 900 }); };
  const buzz = (t0, t1, gain) => bed(t0, t1, { f: 2500, gain, lfo: 7, depth: .5, fade: .3 });
  const roll = (t0, t1, gain) => bed(t0, t1, { f: 300, gain, lfo: 3, depth: .4, fade: .4 });
  const ac = (t0, t1, gain) => bed(t0, t1, { f: 600, gain, lfo: .2, depth: .1, fade: 1 });


  // gentle room tone throughout, then the story's own cues
  bed(0, dur, { f: 1200, gain: .006, fade: 1, lfo: .05, depth: .1 });
  const fx = { noiseHit, tone, bed, R, birds, cricket, steps, bangles, templeBell, thud, rustle, clink, bell, freewheel, ride, brook, thud2, fan, wind, crow, babble, chalk, clang, crackle, plop, cluck, rooster, whoosh, gulp, tick, scrub, chain, kick, laughs, engine, beat, swish, sob, chime, clack, whirr, buzz, roll, ac };
  if (typeof SOUND === 'function') SOUND(fx, S, E, L, dur);
  sfx.gain.setValueAtTime(SFX_LEVEL, dur - 1.5); sfx.gain.linearRampToValueAtTime(0, dur);
  const mix = await ctx.startRendering();
  let vp = 0; for (let ch = 0; ch < voiceBuf.numberOfChannels; ch++) for (const x of voiceBuf.getChannelData(ch)) vp = Math.max(vp, Math.abs(x));
  const k = vp > 0 ? .85 / vp : 1;
  for (let ch = 0; ch < mix.numberOfChannels; ch++) { const d = mix.getChannelData(ch); for (let i = 0; i < d.length; i++) { const y = d[i] * k; d[i] = Math.abs(y) < .85 ? y : Math.sign(y) * (.85 + .13 * Math.tanh((Math.abs(y) - .85) / .13)); } }
  return mix;
}
