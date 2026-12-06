// story.js – THE ONLY FILE YOU WRITE PER REEL. This example is a 20-second demo that works with any style.js:
// it uses the style's own places (STYLE.places), cast (STYLE.cast) and character drawer (STYLE.draw).
'use strict';
const CONFIG = { file: 'demo', title: 'മഴ', titleEn: 'The Rain', subtitle: STYLE.name, footer: 'Your Page Name · Follow for more' };
const DUR = 20;   // voice length + ~4 s for the end title

// ---------- cast & places from the style (pick once, reuse) ----------
const PK = Object.keys(STYLE.places), CK = Object.keys(STYLE.cast);
const HERO = STYLE.cast[CK[0]], ELDER = STYLE.cast[CK[3] || CK[1]], FRIEND = STYLE.cast[CK[1]];
const CFm = Object.assign({ y: 760, s: 175 }, STYLE.castFrame || {});
const PLACE = (k, blur = 0) => cached(k + '_' + blur, STYLE.places[k][1], blur);

// ---------- shots: function(c, lt, p) → lt = seconds into the shot, p = 0..1 progress ----------
function s1(c, lt, p) {   // wide: the first place, slow push-in
  c.drawImage(PLACE(PK[0]), 0, 0);
  cam(c, 1.08 - .06 * smooth(p), 540, 1000, () => c.drawImage(PLACE(PK[0]), 0, 0));
}
function s2(c, lt, p) {   // close-up: the hero on a blurred background, blinking
  c.drawImage(PLACE(PK[0], 22), 0, 0);
  cam(c, 1.0 + .06 * smooth(p), 540, 960, () => STYLE.draw(c, 540, CFm.closeY || 820, CFm.closeS || CFm.s * 1.7, HERO, { smile: .5, open: blinkAmt(lt, 2), lookX: .2 }));
}
function s3(c, lt, p) {   // medium two-shot: elder talks to the hero
  c.drawImage(PLACE(PK[1] || PK[0], 18), 0, 0);
  cam(c, 1.0 + .04 * smooth(p), 540, 960, () => { STYLE.draw(c, 330, CFm.y - 40, CFm.s * 1.05, ELDER, { talk: talkM(lt, .2, 2.4), lookX: .7, open: blinkAmt(lt, 5) }); STYLE.draw(c, 760, CFm.y + 40, CFm.s * .95, FRIEND, { smile: .4, lookX: -.7, open: blinkAmt(lt, 8) }); });
}
function s4(c, lt, p) {   // another place, the mood turns
  c.drawImage(PLACE(PK[2] || PK[0]), 0, 0);
  cam(c, 1.0 + .06 * smooth(p), 540, 1000, () => c.drawImage(PLACE(PK[2] || PK[0]), 0, 0));
  for (let i = 0; i < 110; i++) { const x = (rnd(i) * W + lt * 260) % W, y = (rnd(i + 1) * H + lt * 2200) % H; line(c, x, y, x - 12, y + 50, 2.5, 'rgba(220,230,255,.4)'); }
}
function s5(c, lt) {   // title
  c.drawImage(PLACE(PK[0], 24), 0, 0); c.fillStyle = `rgba(10,6,4,${.35 + .3 * ease(clamp(lt / 1.5))})`; c.fillRect(0, 0, W, H);
  const a = ease(clamp((lt - .4) / .8)); c.globalAlpha = a;
  text(c, CONFIG.title, 540, 820, 120, '#fff', { shadow: 'rgba(0,0,0,.6)', blur: 20 }); text(c, CONFIG.titleEn, 540, 960, 54, '#fff', { font: 'Helvetica,Arial', weight: '500' });
  text(c, CONFIG.subtitle, 540, 1025, 34, 'rgba(255,255,255,.8)', { font: 'Georgia,serif', weight: 'italic' }); text(c, CONFIG.footer, 540, 1800, 28, 'rgba(255,255,255,.6)', { font: 'Helvetica,Arial', weight: 'normal' });
  c.globalAlpha = 1;
}

// [start, end, shotFn, crossfadeIn, memory?]
const SHOTS = [[0, 3.5, s1, 0], [3.5, 7.5, s2, .4], [7.5, 12, s3, .3], [12, 16, s4, .4], [16, 20, s5, .8]];
// [start, end, text, dialogue?] – mark highlighted words with *asterisks* (styles that highlight words use them)
const CAPS = [[.2, 3.0, 'അന്ന് ഒരു *വൈകുന്നേരം*...'], [3.8, 7.0, 'അവൾ ആകാശത്തേക്ക് നോക്കി.'], [7.8, 11.4, '“മഴ വരുന്നുണ്ട്, *അകത്ത്* കേറ്.”', 1], [12.3, 15.4, 'അന്ന് രാത്രി മഴ *നിന്നില്ല*.']];

function SOUND(fx, S, E, L, dur) {
  const { birds, bed, babble, thud, wind } = fx;
  birds(0, E(1), .006); babble(S(2), E(2), .003);
  bed(S(3), E(3), { f: 3000, gain: .016, lfo: .4, depth: .3 }); thud(S(3) + .5, .01);   // rain, distant thunder
  wind(S(4), dur, .004);
}
