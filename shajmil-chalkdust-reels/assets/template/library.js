// library.js – the shared storybook toolkit: palettes, cast presets, body parts, props and places.
// Loaded after engine.js and before face2.js / story.js. Everything here is plain canvas drawing.
'use strict';

// ---------- palette ----------
const SK = { base: '#9a6442', light: '#b47d58', dark: '#74462c', deep: '#5a3420', lip: '#7e3f30' };
const SK2 = { base: '#85543a', light: '#9e6a4c', dark: '#633b26', deep: '#4a2a18', lip: '#6e3a2c' };
const SKO = { base: '#8e5c3e', light: '#a87352', dark: '#6a4029', deep: '#4e2d1b', lip: '#704036' };
const smooth = t => t * t * (3 - 2 * t);
const ss = (a, b, t) => smooth(clamp((t - a) / (b - a)));
function blinkAmt(t, seed = 0) { const per = 2.8 + rnd(seed) * 1.4, ph = (t + rnd(seed + 1) * per) % per; return ph < .16 ? Math.abs(ph - .08) / .08 : 1; }
const talkM = (lt, a, b) => lt > a && lt < b ? Math.max(0, Math.sin(lt * 17) * .6 + Math.sin(lt * 7) * .3) : 0;
const F = (a, b) => Object.assign({}, a, b);
// characters (face options are fixed per character)
const ME = { hair: 'boy' };                                        // me, class 6
const UN = { hair: 'curly', skin: SK2 };                           // Unni, my bench mate
const GI = { hair: 'bob', clip: '#e53935', lashes: 1, earring: 1, bindi: '#2a1a12' };
const AM = { hair: 'amma', bindi: '#c0392b', sindoor: 1, earring: 1, lashes: 1 };
const UNI = { shirt: '#f3f0e8', shorts: '#2b3a66' };
function warmGlow(c, x, y, r, a = .35) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rg(c, x, y, 10, r, [[0, `rgba(255,205,135,${a})`], [1, 'rgba(255,205,135,0)']]); c.fillRect(0, 0, W, H); c.restore(); }

// ---------- body parts ----------
function shoulders(c, x, y, s, o = {}) {   // bust below the face: x,y = between the eyes
  const top = y + 1.3 * s, w = o.w || 1.6;
  c.fillStyle = lg(c, x - w * s, 0, x + w * s, 0, [[0, o.light || '#4f8a6a'], [.5, o.col || '#3f7a5c'], [1, o.dark || '#2c5a42']]);
  c.beginPath(); c.moveTo(x - w * 1.1 * s, y + 4 * s); c.lineTo(x - w * 1.12 * s, top + .7 * s); c.bezierCurveTo(x - w * 1.08 * s, top + .15 * s, x - w * .7 * s, top + .02 * s, x - .32 * s, top - .1 * s); c.lineTo(x + .32 * s, top - .1 * s); c.bezierCurveTo(x + w * .7 * s, top + .02 * s, x + w * 1.08 * s, top + .15 * s, x + w * 1.12 * s, top + .7 * s); c.lineTo(x + w * 1.1 * s, y + 4 * s); c.closePath(); c.fill();
  if (o.check) { c.save(); c.clip(); for (let k = -12; k < 12; k++) { line(c, x + k * .18 * s, top - .1 * s, x + k * .18 * s, y + 4 * s, .03 * s, 'rgba(255,255,255,.14)'); line(c, x - 3 * s, top + k * .18 * s + 1.2 * s, x + 3 * s, top + k * .18 * s + 1.2 * s, .03 * s, 'rgba(255,255,255,.14)'); } c.restore(); }
  if (o.flower) { c.save(); c.clip(); for (let k = 0; k < 40; k++) { const fx = x + (rnd(k) - .5) * 4 * s, fy = top + rnd(k + 3) * 3 * s; for (let j = 0; j < 5; j++) circ(c, fx + Math.cos(j * 1.26) * .06 * s, fy + Math.sin(j * 1.26) * .06 * s, .045 * s, o.flower); circ(c, fx, fy, .035 * s, '#f6d36a'); } c.restore(); }
  if (o.collar) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, top + .15 * s); c.quadraticCurveTo(x + d * .25 * s, top - .1 * s, x + d * .5 * s, top - .02 * s); c.quadraticCurveTo(x + d * .5 * s, top + .3 * s, x + d * .1 * s, top + .4 * s); c.closePath(); c.fillStyle = o.collar; c.fill(); c.lineWidth = .015 * s; c.strokeStyle = 'rgba(0,0,0,.14)'; c.stroke(); }
  if (o.buttons) for (let k = 0; k < 4; k++) circ(c, x, top + .55 * s + k * .45 * s, .05 * s, '#d8d2c4');
  if (o.pocket) { c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .02 * s; c.strokeRect(x + .45 * s, top + .7 * s, .55 * s, .6 * s); rr(c, x + .58 * s, top + .78 * s, .3 * s, .2 * s, .04 * s, '#2b3a66'); }
}
const uniBust = (c, x, y, s, w = 1.5) => shoulders(c, x, y, s, { col: '#f3f0e8', light: '#fbf9f3', dark: '#d6cfbf', collar: '#ffffff', buttons: 1, pocket: 1, w });
function rhand(c, x, y, s, rot, P = SK, o = {}) {   // a hand: x,y = palm centre, fingers point along -y before rotation
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = lg(c, -.5 * s, 0, .5 * s, 0, [[0, P.light], [1, P.dark]]);
  c.beginPath(); c.roundRect(-.36 * s, -.3 * s, .72 * s, .7 * s, .25 * s); c.fill();
  rr(c, -.3 * s, .3 * s, .6 * s, 2.2 * s, .2 * s, P.base);
  if (o.sleeve) rr(c, -.42 * s, 1.0 * s, .84 * s, 1.6 * s, .2 * s, o.sleeve);
  if (o.bangle) for (let k = 0; k < 3; k++) rr(c, -.36 * s, .55 * s + k * .1 * s, .72 * s, .07 * s, .03 * s, k % 2 ? '#e8b93c' : '#c0392b');
  const curl = o.curl || 0;
  for (let k = 0; k < 4; k++) { const fx = -.27 * s + k * .18 * s, L = (.55 - Math.abs(k - 1.3) * .08) * s * (1 - curl * .55); c.fillStyle = lg(c, fx - .08 * s, 0, fx + .08 * s, 0, [[0, P.light], [1, P.base]]); c.beginPath(); c.roundRect(fx - .075 * s, -.3 * s - L, .15 * s, L + .1 * s, .075 * s); c.fill(); ell(c, fx, -.3 * s - L + .06 * s, .045 * s, .05 * s, 'rgba(240,210,190,.45)'); }
  c.save(); c.translate(.33 * s, .05 * s); c.rotate(-.7 + curl * .5); c.fillStyle = P.base; c.beginPath(); c.roundRect(-.08 * s, -.5 * s, .16 * s, .55 * s, .08 * s); c.fill(); c.restore();
  if (o.hold) o.hold(c, s);
  c.restore();
}
function limb(c, x, y, a1, l1, a2, l2, w, col, top) {   // angles from straight down (+ = towards +x)
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, fx = kx + Math.sin(a2) * l2, fy = ky + Math.cos(a2) * l2;
  c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(fx, fy); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke();
  if (top) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a1) * l1 * .42, y + Math.cos(a1) * l1 * .42); c.lineWidth = w * 1.3; c.strokeStyle = top; c.stroke(); }
  return [fx, fy];
}
// full figure, y = ground (or seat when o.sit), s = face scale
function kid(c, x, y, s, o = {}) {
  const P = o.skin || SK, sh = o.shirt || UNI.shirt, pt = o.shorts || UNI.shorts, ph = o.run;
  const running = ph != null, bob = running ? -Math.abs(Math.sin(ph)) * .2 * s : 0, sit = !!o.sit;
  const hipY = (sit ? y : y - 1.6 * s) + bob - (o.jump || 0), shY = hipY - 1.25 * s, eyeY = shY - 1.12 * s, hx = x + (o.lean || 0) * s;
  // legs
  if (sit) {
    for (const d of [-1, 1]) { const kx = x + d * .38 * s; ell(c, kx, hipY + .2 * s, .3 * s, .26 * s, pt); line(c, kx, hipY + .35 * s, kx + d * .04 * s, hipY + 1.2 * s, .28 * s, P.base); ell(c, kx + d * .06 * s, hipY + 1.28 * s, .2 * s, .1 * s, '#3a2a20'); circ(c, kx, hipY + .38 * s, .15 * s, P.light); }
  } else {
    for (const d of [-1, 1]) {
      let a1 = d * .05, a2 = d * .03;
      if (running) { const q = ph + (d > 0 ? 0 : Math.PI); a1 = Math.sin(q) * .8; a2 = a1 - Math.max(0, -Math.cos(q)) * 1.4 - .15; }
      if (o.jump) { a1 = d * .35; a2 = -d * .2; }
      const [fx, fy] = limb(c, x + d * .28 * s, hipY + .05 * s, a1, .8 * s, a2, .8 * s, .3 * s, P.base, pt);
      ell(c, fx + .06 * s, fy + .05 * s, .2 * s, .09 * s, '#3a2a20');
    }
  }
  // head, then torso over the neck
  sface(c, hx, eyeY, s, o.face || ME);
  c.fillStyle = lg(c, hx - .7 * s, 0, hx + .7 * s, 0, [[0, sh], [1, o.shirtDark || '#d6cfbf']]); c.beginPath(); c.roundRect(hx - .64 * s, shY, 1.28 * s, 1.38 * s, [.3 * s, .3 * s, .12 * s, .12 * s]); c.fill();
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(hx, shY + .22 * s); c.lineTo(hx + d * .34 * s, shY - .02 * s); c.lineTo(hx + d * .24 * s, shY + .3 * s); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); }
  if (!o.noButtons) for (let k = 0; k < 3; k++) circ(c, hx, shY + .45 * s + k * .3 * s, .04 * s, 'rgba(0,0,0,.18)');
  if (o.pocket !== 0) rr(c, hx + .22 * s, shY + .4 * s, .26 * s, .12 * s, .03 * s, '#2b3a66');
  rr(c, hx - .62 * s, hipY - .18 * s, 1.24 * s, .42 * s, .1 * s, pt);
  if (o.frock) { c.fillStyle = o.frock; c.beginPath(); c.moveTo(hx - .6 * s, hipY - .3 * s); c.lineTo(hx + .6 * s, hipY - .3 * s); c.lineTo(hx + .95 * s, hipY + .75 * s); c.lineTo(hx - .95 * s, hipY + .75 * s); c.closePath(); c.fill(); line(c, hx - .95 * s, hipY + .72 * s, hx + .95 * s, hipY + .72 * s, .08 * s, "rgba(255,255,255,.6)"); }
  // arms
  for (const d of [-1, 1]) {
    let a1 = d * .18, a2 = d * .1;
    if (running) { const q = ph + (d > 0 ? Math.PI : 0); a1 = Math.sin(q) * .9 + d * .15; a2 = a1 + 1.2; }
    if (o.armsUp) { const u = o.armsUp; a1 = d * lerp(.2, Math.PI - .45, u); a2 = d * lerp(.1, Math.PI - .25, u); }
    if (o.arms && o.arms[d > 0 ? 1 : 0]) [a1, a2] = o.arms[d > 0 ? 1 : 0];
    const [fx, fy] = limb(c, hx + d * .6 * s, shY + .18 * s, a1, .68 * s, a2, .62 * s, .25 * s, P.base, sh);
    circ(c, fx, fy, .17 * s, P.light);
    if (o.hold && d > 0) o.hold(c, fx, fy);
  }
  return { eyeY, shY, hipY, hx };
}

// ---------- props ----------
function tumbler(c, x, y, s, fill = '#a86a3a') {   // steel glass, y = bottom
  c.fillStyle = lg(c, x - 40 * s, 0, x + 40 * s, 0, [[0, '#8f979a'], [.3, '#eef2f2'], [.6, '#b9c1c3'], [1, '#6f777a']]);
  c.beginPath(); c.moveTo(x - 44 * s, y - 150 * s); c.lineTo(x + 44 * s, y - 150 * s); c.lineTo(x + 36 * s, y); c.lineTo(x - 36 * s, y); c.closePath(); c.fill();
  ell(c, x, y - 150 * s, 44 * s, 10 * s, '#d9dfe0'); ell(c, x, y - 148 * s, 39 * s, 8 * s, fill);
  for (let k = 0; k < 2; k++) line(c, x - 41 * s, y - 120 * s + k * 70 * s, x + 41 * s, y - 120 * s + k * 70 * s, 2 * s, 'rgba(60,60,60,.25)');
}
function steam(c, x, y, t, s = 1) { for (let k = 0; k < 3; k++) { const u = (t * .5 + k / 3) % 1; c.beginPath(); for (let i = 0; i < 12; i++) { const yy = y - i * 12 * s - u * 60 * s, xx = x + (k - 1) * 18 * s + Math.sin(i * .6 + t * 2 + k) * 10 * s; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.lineWidth = 7 * s; c.lineCap = 'round'; c.strokeStyle = `rgba(255,250,240,${.35 * Math.sin(u * Math.PI)})`; c.stroke(); } }
function pazhampori(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = rg(c, -10 * s, -10 * s, 5 * s, 80 * s, [[0, '#f0b44a'], [1, '#b8661e']]); c.beginPath(); c.ellipse(0, 0, 80 * s, 30 * s, 0, 0, TAU); c.fill(); for (let i = 0; i < 10; i++) circ(c, (rnd(i) - .5) * 120 * s, (rnd(i + 4) - .5) * 30 * s, 5 * s, 'rgba(255,220,140,.6)'); c.restore(); }
function schoolBag(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); rr(c, -90 * s, -110 * s, 180 * s, 220 * s, 30 * s, '#2f6fb0'); rr(c, -70 * s, 10 * s, 140 * s, 80 * s, 20 * s, '#2a5f98'); line(c, -60 * s, 50 * s, 60 * s, 50 * s, 4 * s, '#f2c230'); c.beginPath(); c.arc(0, -110 * s, 40 * s, Math.PI, 0); c.lineWidth = 12 * s; c.strokeStyle = '#1f4c7a'; c.stroke(); line(c, -60 * s, -100 * s, -70 * s, 100 * s, 14 * s, '#1f4c7a'); c.restore(); }
function konnaBunch(c, x, y, s, sway) {   // drooping golden shower flowers
  for (let i = 0; i < 22; i++) { const u = i / 22, px = x + Math.sin(sway + u * 2) * 18 * s * u, py = y + u * 300 * s, r = (20 - u * 8) * s; for (let k = 0; k < 3; k++) circ(c, px + (k - 1) * r * 1.1 + (rnd(i + k) - .5) * 8 * s, py + (rnd(i * 3 + k) - .5) * 10 * s, r * .75, k === 1 ? '#f7cf2a' : '#efb81e'); circ(c, px, py, r * .25, '#c98a10'); }
  line(c, x, y - 30 * s, x, y + 300 * s, 3 * s, 'rgba(120,90,30,.5)');
}
function nilavilakku(c, x, y, s, t) {   // brass lamp, y = base
  c.fillStyle = lg(c, x - 60 * s, 0, x + 60 * s, 0, [[0, '#8a6020'], [.4, '#f0c860'], [1, '#7a5418']]);
  ell(c, x, y, 90 * s, 22 * s, '#a87a2a'); rr(c, x - 14 * s, y - 330 * s, 28 * s, 330 * s, 8 * s, c.fillStyle); ell(c, x, y - 330 * s, 80 * s, 18 * s, '#c89a3a'); ell(c, x, y - 160 * s, 30 * s, 12 * s, '#d8aa4a');
  for (const d of [-1, 0, 1]) { const fx = x + d * 60 * s, fy = y - 345 * s, fl = 1 + Math.sin(t * 9 + d) * .1; ell(c, fx, fy - 18 * s * fl, 9 * s, 24 * s * fl, '#ffd56a'); ell(c, fx, fy - 12 * s, 5 * s, 12 * s, '#fff6d0'); }
}
function hen(c, x, y, s, t) { const pk = Math.max(0, Math.sin(t * 3)) * .4; ell(c, x, y, 60 * s, 42 * s, '#b5652e'); ell(c, x - 40 * s, y - 15 * s, 30 * s, 22 * s, '#7a3d18', -.4); c.save(); c.translate(x + 45 * s, y - 35 * s); c.rotate(pk); circ(c, 0, 0, 22 * s, '#c27238'); poly(c, [18 * s, -4 * s, 34 * s, 2 * s, 18 * s, 8 * s], '#e8b03a'); circ(c, 6 * s, -6 * s, 4 * s, '#111'); ell(c, 0, -22 * s, 9 * s, 7 * s, '#d63a2a'); c.restore(); line(c, x - 8 * s, y + 38 * s, x - 12 * s, y + 70 * s, 5 * s, '#e8b03a'); line(c, x + 12 * s, y + 38 * s, x + 14 * s, y + 70 * s, 5 * s, '#e8b03a'); }
function bellPlate(c, x, y, s, swing, ring) {   // school bell: a piece of rail hanging from a hook
  line(c, x, y - 140 * s, x + Math.sin(swing) * 10 * s, y - 20 * s, 5 * s, '#4a4040');
  c.save(); c.translate(x + Math.sin(swing) * 14 * s, y); c.rotate(swing * .5);
  c.fillStyle = lg(c, -120 * s, 0, 120 * s, 0, [[0, '#3a3634'], [.5, '#76706a'], [1, '#2e2a28']]); c.beginPath(); c.roundRect(-130 * s, -20 * s, 260 * s, 46 * s, 8 * s); c.fill();
  line(c, -120 * s, -12 * s, 120 * s, -12 * s, 3 * s, 'rgba(255,240,220,.25)');
  c.restore();
  if (ring > 0) for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(x, y, (60 + k * 50 + (1 - ring) * 60) * s, -.6, .6); c.lineWidth = 5 * s; c.strokeStyle = `rgba(255,240,200,${ring * .5 / k})`; c.stroke(); c.beginPath(); c.arc(x, y, (60 + k * 50 + (1 - ring) * 60) * s, Math.PI - .6, Math.PI + .6); c.stroke(); }
}

// ---------- backgrounds ----------
function classroomBG(g) {
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#f3e6c6'], [1, '#e6d3ac']]); g.fillRect(0, 0, W, H);
  g.fillStyle = '#93b6c8'; g.fillRect(0, 1180, W, 740); g.fillStyle = '#7a9db0'; g.fillRect(0, 1172, W, 14);
  for (const wx of [-70, 830]) { rr(g, wx, 420, 320, 640, 10, '#6e8fa3'); rr(g, wx + 14, 434, 292, 612, 6, '#fff3d0'); g.fillStyle = rg(g, wx + 160, 700, 20, 420, [[0, 'rgba(255,255,240,1)'], [1, 'rgba(255,230,170,0)']]); g.fillRect(wx - 200, 300, 720, 900); for (let k = 0; k < 6; k++) line(g, wx + 40 + k * 48, 434, wx + 40 + k * 48, 1046, 9, '#6b4a2e'); line(g, wx + 14, 740, wx + 306, 740, 12, '#6e8fa3'); }
  rr(g, 260, 430, 560, 400, 10, '#6a4428'); rr(g, 280, 450, 520, 360, 4, '#2d3436');
  line(g, 330, 560, 520, 560, 4, 'rgba(240,240,230,.25)'); line(g, 330, 620, 600, 620, 4, 'rgba(240,240,230,.2)');
  clock(g, 540, 300, 60, 3, 20);
  g.fillStyle = lg(g, 0, 1300, 0, H, [[0, '#8a5a34'], [1, '#6a4226']]);
  for (let r = 0; r < 3; r++) { rr(g, -60, 1380 + r * 190, W + 120, 46, 10, '#94603a'); rr(g, -60, 1426 + r * 190, W + 120, 16, 4, '#5e3a20'); }
}
function schoolExt(g) {
  g.fillStyle = lg(g, 0, 0, 0, 1100, [[0, '#7fb6e0'], [1, '#d9ecf2']]); g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, 860, 260, 20, 520, [[0, 'rgba(255,250,225,1)'], [.25, 'rgba(255,236,190,.6)'], [1, 'rgba(255,230,180,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) palm(g, -60 + i * 230 + rnd(i) * 60, 980, 520 + rnd(i + 2) * 260, '#3f5a2e', (rnd(i + 5) - .5) * .4);
  for (let i = 0; i < 14; i++) circ(g, rnd(i + 20) * W, 980 + rnd(i) * 50, 90 + rnd(i + 4) * 70, i % 2 ? '#4f6e36' : '#5e7e40');
  // building: laterite walls, tiled roof, verandah
  poly(g, [40, 900, 540, 700, 1040, 900], '#a8442c'); for (let k = 0; k < 10; k++) line(g, 60 + k * 100, 900, 540, 700, 3, 'rgba(60,20,10,.25)');
  g.fillStyle = '#b5603e'; g.fillRect(80, 900, 920, 420); for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) rr(g, 80 + k * 104 + (r % 2) * 52 - 26, 904 + r * 58, 98, 52, 4, rnd(r * 11 + k) > .5 ? '#c06a46' : '#a55636');
  g.fillStyle = '#efe6cf'; g.fillRect(80, 980, 920, 300); for (let k = 0; k < 7; k++) { rr(g, 110 + k * 140, 1000, 70, 220, 30, '#3d5f78'); } for (let k = 0; k < 8; k++) rr(g, 80 + k * 131, 960, 34, 360, 4, '#f6f0e0');
  rr(g, 320, 920, 440, 52, 6, '#2b3a66'); text(g, 'GOVT. U.P. SCHOOL', 540, 948, 34, '#f6e7b0', { font: 'Helvetica,Arial' });
  g.fillStyle = '#8e3a26'; g.fillRect(60, 1310, 960, 30);
  g.fillStyle = lg(g, 0, 1340, 0, H, [[0, '#d9a06a'], [1, '#b67c4c']]); g.fillRect(0, 1340, W, 580);
}
function yardBG(g, o = {}) {   // home yard, coconut trees, low warm sun (o.morning / o.evening)
  const sky = o.morning ? [[0, '#9cc8e6'], [1, '#f4e2bc']] : [[0, '#f1b56c'], [1, '#f8dba4']];
  g.fillStyle = lg(g, 0, 0, 0, 1150, sky); g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, o.morning ? 220 : 820, 520, 20, 560, [[0, 'rgba(255,250,228,1)'], [.25, 'rgba(255,232,180,.55)'], [1, 'rgba(255,225,170,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) palm(g, -100 + i * 200 + rnd(i + 7) * 80, 1150, 560 + rnd(i + 9) * 340, o.morning ? '#43623a' : '#4c5a30', (rnd(i + 3) - .5) * .4);
  for (let i = 0; i < 16; i++) circ(g, rnd(i + 30) * W, 1140 + rnd(i) * 40, 100 + rnd(i + 6) * 80, i % 2 ? '#56723a' : '#678446');
  g.fillStyle = lg(g, 0, 1150, 0, H, [[0, '#d7a46e'], [1, '#bb8250']]); g.fillRect(0, 1150, W, 770);
  for (let i = 0; i < 60; i++) ell(g, rnd(i) * W, 1200 + rnd(i + 1) * 700, 20 + rnd(i + 2) * 30, 5, 'rgba(120,70,30,.15)');
}
function houseFront(g, o = {}) {   // tiled house with a veranda and red oxide steps
  yardBG(g, o);
  poly(g, [-40, 760, 540, 520, 1120, 760], '#9c3e28'); for (let k = 0; k < 14; k++) line(g, -40 + k * 90, 760, 540, 520, 3, 'rgba(60,20,10,.22)');
  g.fillStyle = '#f0e4c4'; g.fillRect(0, 760, W, 560); rr(g, 0, 750, W, 26, 0, '#6a3422');
  rr(g, 380, 860, 320, 460, 8, '#6a4226'); rr(g, 400, 880, 135, 440, 4, '#8a5a34'); rr(g, 545, 880, 135, 440, 4, '#7e5230');
  for (const wx of [90, 800]) { rr(g, wx, 900, 190, 230, 6, '#3d5f78'); for (let k = 0; k < 4; k++) line(g, wx + 30 + k * 44, 900, wx + 30 + k * 44, 1130, 7, '#6b4a2e'); }
  for (const px of [30, 340, 740, 1050]) rr(g, px - 26, 770, 52, 560, 8, '#f8f2e2');
  rr(g, -20, 1310, W + 40, 70, 4, '#a8402c'); rr(g, 60, 1380, W - 120, 70, 4, '#b44a32'); rr(g, 140, 1450, W - 280, 70, 4, '#c05438');
  line(g, -20, 1312, W + 20, 1312, 6, 'rgba(255,220,200,.3)'); line(g, 60, 1382, W - 60, 1382, 6, 'rgba(255,220,200,.3)'); line(g, 140, 1452, W - 140, 1452, 6, 'rgba(255,220,200,.3)');
}
function homeInside(g) {
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#ecd9b6'], [1, '#d9c098']]); g.fillRect(0, 0, W, H);
  rr(g, 640, 340, 340, 520, 8, '#6e8fa3'); rr(g, 656, 356, 308, 488, 4, '#fff1cc'); g.fillStyle = rg(g, 810, 600, 20, 500, [[0, 'rgba(255,250,230,1)'], [1, 'rgba(255,230,170,0)']]); g.fillRect(300, 200, 800, 900); for (let k = 0; k < 5; k++) line(g, 690 + k * 60, 356, 690 + k * 60, 844, 8, '#6b4a2e');
  rr(g, 120, 300, 260, 340, 6, '#c8a878'); rr(g, 140, 320, 220, 300, 4, '#e8d5b0'); text(g, '2004', 250, 360, 40, '#b03a2e', { font: 'Helvetica,Arial' }); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) rr(g, 160 + k * 33, 400 + r * 50, 24, 30, 3, 'rgba(90,60,40,.3)');
  g.fillStyle = '#b5523a'; g.fillRect(0, 1300, W, 620);
}
function houseFrontMini(c, x, y) {   // just the doorway and steps at the left of the yard
  rr(c, x, y - 640, 520, 640, 0, '#f0e4c4'); poly(c, [x - 60, y - 640, x + 600, y - 640, x + 520, y - 780, x - 20, y - 780], '#9c3e28');
  rr(c, x + 260, y - 520, 200, 520, 6, '#3a2618'); rr(c, x + 450, y - 520, 30, 520, 4, '#8a5a34');
  rr(c, x, y, 560, 50, 4, '#a8402c'); rr(c, x + 40, y + 50, 520, 50, 4, '#b44a32');
}
function football(c, x, y, r, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = rg(c, -r * .3, -r * .3, r * .1, r, [[0, '#ffffff'], [1, '#c9c4bb']]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(c, Math.cos(a) * r * .68, Math.sin(a) * r * .68, r * .2, '#2a2626'); }
  circ(c, 0, 0, r * .26, '#2a2626'); c.restore();
}


// ---------- more props & places (collected from earlier reels) ----------
const tear = (c, x, y, s, u) => { for (const d of [-1, 1]) { const tx = x + d * .38 * s, ty = y + .08 * s + ((u + (d > 0 ? .4 : 0)) % 1) * .5 * s; ell(c, tx, ty, .045 * s, .07 * s, 'rgba(190,225,255,.85)'); } };
function coinFive(c, x, y, R) { c.fillStyle = rg(c, x - R * .3, y - R * .3, R * .1, R, [[0, '#fbf6e6'], [.6, '#c9c6bc'], [1, '#8e8b82']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y, R * .86, 0, TAU); c.lineWidth = R * .05; c.strokeStyle = 'rgba(90,85,80,.5)'; c.stroke(); text(c, '5', x, y + R * .05, R * 1.1, 'rgba(90,85,78,.85)', { font: 'Georgia,serif', weight: '700' }); }
function egret(c, x, y, s, t) {   // white kotti stepping
  const st = Math.sin(t * 3) * .3;
  line(c, x - 8 * s, y, x - 8 * s + st * 20 * s, y + 90 * s, 4 * s, '#2a2420'); line(c, x + 8 * s, y, x + 8 * s - st * 20 * s, y + 90 * s, 4 * s, '#2a2420');
  ell(c, x, y - 10 * s, 50 * s, 30 * s, '#f6f4ee', -.3); poly(c, [x - 40 * s, y - 5 * s, x - 85 * s, y + 10 * s, x - 40 * s, y + 15 * s], '#e8e4da');
  const nk = Math.sin(t * 1.5) * 10 * s; c.beginPath(); c.moveTo(x + 30 * s, y - 25 * s); c.quadraticCurveTo(x + 60 * s, y - 70 * s, x + 40 * s + nk, y - 100 * s); c.lineWidth = 14 * s; c.lineCap = 'round'; c.strokeStyle = '#f6f4ee'; c.stroke();
  circ(c, x + 42 * s + nk, y - 108 * s, 13 * s, '#f6f4ee'); poly(c, [x + 50 * s + nk, y - 112 * s, x + 90 * s + nk, y - 104 * s, x + 50 * s + nk, y - 102 * s], '#e8b83a'); circ(c, x + 46 * s + nk, y - 111 * s, 3 * s, '#111');
}
function crow(c, x, y, s, t) { const hop = Math.abs(Math.sin(t * 5)) * 12 * s * (Math.sin(t * 1.3) > .4 ? 1 : 0); y -= hop; line(c, x - 6 * s, y + 30 * s, x - 8 * s, y + 55 * s + hop, 4 * s, '#222'); line(c, x + 8 * s, y + 30 * s, x + 8 * s, y + 55 * s + hop, 4 * s, '#222'); ell(c, x, y, 50 * s, 34 * s, '#1e1c1e'); ell(c, x, y + 4 * s, 38 * s, 22 * s, '#5a5658'); circ(c, x + 42 * s, y - 26 * s, 24 * s, '#2a282a'); poly(c, [x + 62 * s, y - 30 * s, x + 94 * s, y - 20 * s, x + 62 * s, y - 16 * s], '#3a3634'); circ(c, x + 50 * s, y - 32 * s, 4 * s, '#ddd'); poly(c, [x - 46 * s, y - 4 * s, x - 100 * s, y + 14 * s, x - 46 * s, y + 16 * s], '#1e1c1e'); }
function squirrel(c, x, y, s, t) {   // palm squirrel on a trunk, head up
  const fl = Math.sin(t * 6) * .3 * (Math.sin(t * 1.7) > 0 ? 1 : .2);
  c.save(); c.translate(x, y); c.rotate(-1.45);
  c.save(); c.translate(-60 * s, 0); c.rotate(fl); ell(c, -60 * s, -20 * s, 70 * s, 26 * s, '#8a6a4a', -.3); for (let k = 0; k < 8; k++) line(c, -110 * s + k * 14 * s, -38 * s + k * 4 * s, -110 * s + k * 14 * s, -8 * s + k * 4 * s, 2 * s, 'rgba(230,210,180,.3)'); c.restore();
  ell(c, 0, 0, 70 * s, 30 * s, '#9a7650'); for (let k = -1; k <= 1; k++) line(c, -50 * s, k * 10 * s - 4 * s, 50 * s, k * 10 * s - 4 * s, 4 * s, k ? '#f2e2c2' : '#3a2a1a');
  circ(c, 70 * s, 4 * s, 26 * s, '#a07c56'); circ(c, 82 * s, -4 * s, 5 * s, '#111'); ell(c, 64 * s, -20 * s, 7 * s, 10 * s, '#7a5a3a'); circ(c, 96 * s, 8 * s, 4 * s, '#3a2a1a');
  c.restore();
}
function groundBG(g, o = {}) {   // dusty village ground, bamboo goal, palms, harvested paddy beyond
  const d = o.dusk ? 1 : 0;
  g.fillStyle = lg(g, 0, 0, 0, 1080, d ? [[0, '#c86a50'], [1, '#f2b070']] : [[0, '#f1b56c'], [1, '#f9dcaa']]); g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, 780, 860, 20, 600, [[0, 'rgba(255,248,220,1)'], [.2, 'rgba(255,225,170,.6)'], [1, 'rgba(255,220,160,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) palm(g, -120 + i * 160 + rnd(i + 21) * 60, 1010, 380 + rnd(i + 23) * 300, d ? '#4a3a2a' : '#4f5a30', (rnd(i + 8) - .5) * .4);
  for (let i = 0; i < 18; i++) circ(g, rnd(i + 40) * W, 1000 + rnd(i) * 20, 60 + rnd(i + 2) * 50, i % 2 ? '#5e6a38' : '#6e7a42');
  g.fillStyle = '#d2ac62'; g.fillRect(0, 1010, W, 80); for (let i = 0; i < 160; i++) line(g, rnd(i) * W, 1020 + rnd(i + 1) * 60, rnd(i) * W + 2, 1012 + rnd(i + 1) * 60, 2, 'rgba(140,100,40,.5)');
  g.fillStyle = lg(g, 0, 1090, 0, H, [[0, '#d39a62'], [1, '#a8683e']]); g.fillRect(0, 1090, W, H - 1090);
  for (let i = 0; i < 80; i++) ell(g, rnd(i + 3) * W, 1120 + rnd(i + 5) * 780, 14 + rnd(i) * 30, 4, 'rgba(110,60,25,.16)');
  for (const px of [380, 700]) { line(g, px, 1170, px, 900, 12, '#d9c48a'); for (let k = 0; k < 5; k++) line(g, px - 6, 930 + k * 55, px + 6, 930 + k * 55, 3, '#8a7240'); }
  line(g, 374, 905, 706, 905, 11, '#d9c48a');
}
function fieldBG(g) {   // harvested paddy: stubble rows, haystacks, temple far away
  g.fillStyle = lg(g, 0, 0, 0, 900, [[0, '#eea868'], [1, '#f9dcaa']]); g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, 300, 760, 20, 560, [[0, 'rgba(255,248,220,1)'], [.25, 'rgba(255,225,170,.5)'], [1, 'rgba(255,220,160,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) palm(g, -60 + i * 125 + rnd(i + 51) * 40, 880, 220 + rnd(i + 3) * 200, '#5a5a34', (rnd(i + 5) - .5) * .4);
  for (let i = 0; i < 20; i++) circ(g, rnd(i + 70) * W, 875 + rnd(i) * 14, 40 + rnd(i + 2) * 40, i % 2 ? '#62683a' : '#727a44');
  // temple: tiled two-tier roof and a flag mast
  const tx = 800, ty = 860; g.fillStyle = '#efe0bc'; g.fillRect(tx - 70, ty - 60, 140, 60); poly(g, [tx - 100, ty - 60, tx, ty - 110, tx + 100, ty - 60], '#8e3a24'); poly(g, [tx - 60, ty - 105, tx, ty - 140, tx + 60, ty - 105], '#8e3a24'); line(g, tx + 130, ty, tx + 130, ty - 190, 5, '#c8a040'); for (let k = 0; k < 6; k++) line(g, tx + 122, ty - 40 - k * 25, tx + 138, ty - 40 - k * 25, 3, '#e0b850');
  g.fillStyle = lg(g, 0, 880, 0, H, [[0, '#d8b066'], [1, '#b88a44']]); g.fillRect(0, 880, W, H - 880);
  for (let r = 0; r < 40; r++) { const y = 900 + Math.pow(r / 40, 1.8) * 1020, sc = .3 + r / 40 * 1.6; for (let k = 0; k < 26; k++) { const x = (k + (r % 2) * .5) * (W / 25) + (rnd(r * 31 + k) - .5) * 10; line(g, x, y, x - 3 * sc, y - 14 * sc, 2.4 * sc, 'rgba(120,84,34,.55)'); line(g, x + 4 * sc, y, x + 5 * sc, y - 12 * sc, 2 * sc, 'rgba(240,210,140,.5)'); } }
  for (const [hx, hy, hs] of [[160, 1000, .6], [960, 1080, .9]]) { ell(g, hx, hy, 110 * hs, 30 * hs, 'rgba(90,60,20,.25)'); g.fillStyle = lg(g, 0, hy - 220 * hs, 0, hy, [[0, '#e8c070'], [1, '#b8883e']]); g.beginPath(); g.moveTo(hx - 100 * hs, hy); g.quadraticCurveTo(hx - 90 * hs, hy - 200 * hs, hx, hy - 230 * hs); g.quadraticCurveTo(hx + 90 * hs, hy - 200 * hs, hx + 100 * hs, hy); g.fill(); line(g, hx, hy - 230 * hs, hx, hy - 280 * hs, 6 * hs, '#6a4a2a'); }
}
function nightRoom(g) {   // my room at night: dark wall, moonlit window
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#2c2638'], [1, '#1c1824']]); g.fillRect(0, 0, W, H);
  rr(g, 640, 260, 340, 460, 8, '#3a2e2a'); rr(g, 656, 276, 308, 428, 4, '#3e4e78'); circ(g, 860, 380, 46, '#f4ecd0'); for (let k = 0; k < 5; k++) line(g, 690 + k * 60, 276, 690 + k * 60, 704, 8, '#2a201c');
  g.fillStyle = rg(g, 810, 500, 20, 700, [[0, 'rgba(170,190,240,.35)'], [1, 'rgba(170,190,240,0)']]); g.fillRect(0, 0, W, H);
}
function mangoTree(c, x, y, s, t, fall) {   // y = ground at the trunk
  c.fillStyle = lg(c, x - 60 * s, 0, x + 60 * s, 0, [[0, '#4a3020'], [1, '#6a4a30']]); c.beginPath(); c.moveTo(x - 60 * s, y); c.quadraticCurveTo(x - 30 * s, y - 300 * s, x - 50 * s, y - 520 * s); c.lineTo(x + 50 * s, y - 520 * s); c.quadraticCurveTo(x + 30 * s, y - 300 * s, x + 60 * s, y); c.fill();
  for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, r = rnd(i + 3) * 380 * s; circ(c, x + Math.cos(a) * r * 1.2, y - 720 * s + Math.sin(a) * r * .7 + Math.sin(t + i) * 3, (130 + rnd(i + 5) * 70) * s, i % 3 ? '#3e5a2a' : '#4e6c34'); }
  for (let i = 0; i < 14; i++) { const mx = x + (rnd(i + 40) - .5) * 700 * s, my = y - 560 * s - rnd(i + 41) * 260 * s; if (i === 3 && fall) continue; line(c, mx, my - 30 * s, mx, my - 10 * s, 3 * s, '#3a4a20'); ell(c, mx, my + 14 * s, 22 * s, 30 * s, i % 2 ? '#8fb03a' : '#c8b83a'); }
}
function thodiBG(g, o = {}) {   // the big shady backyard behind Achu's house
  const d = o.dusk ? 1 : 0;
  g.fillStyle = lg(g, 0, 0, 0, H, d ? [[0, '#b8784e'], [1, '#6a4a34']] : [[0, '#e8c890'], [1, '#c8a06a']]); g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, 760, 400, 20, 800, [[0, d ? 'rgba(255,200,150,.6)' : 'rgba(255,250,225,1)'], [.3, 'rgba(255,230,180,.4)'], [1, 'rgba(255,225,170,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const tx = -40 + i * 190 + rnd(i + 60) * 60, tw = 40 + rnd(i) * 40; g.fillStyle = d ? '#3a2a20' : '#5a4430'; g.fillRect(tx - tw / 2, 200, tw, 1000); }
  for (let i = 0; i < 40; i++) circ(g, rnd(i + 70) * W, rnd(i + 71) * 600, 120 + rnd(i + 72) * 120, i % 2 ? (d ? "#3a3424" : "#55582e") : (d ? "#44402a" : "#646436"));
  g.fillStyle = lg(g, 0, 1150, 0, H, d ? [[0, '#7a5a3a'], [1, '#4a3424']] : [[0, '#c89a62'], [1, '#a87a48']]); g.fillRect(0, 1150, W, H - 1150);
  for (let i = 0; i < 90; i++) ell(g, rnd(i + 5) * W, 1180 + rnd(i + 6) * 740, 14 + rnd(i) * 16, 6, ['rgba(160,100,40,.4)', 'rgba(120,80,30,.35)', 'rgba(200,150,70,.35)'][i % 3], rnd(i) * 3);
  if (!d) for (let i = 0; i < 24; i++) ell(g, rnd(i + 90) * W, 1200 + rnd(i + 91) * 700, 60 + rnd(i) * 60, 16, 'rgba(255,240,190,.25)');
  g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "#ffd8a8"; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = rg(g, 760, 400, 20, 900, [[0, "rgba(255,200,130,.35)"], [1, "rgba(255,190,120,0)"]]); g.fillRect(0, 0, W, H); g.restore();
}
function saree(c, x0, y0, x1, y1, col, border, t, sag = 30) {   // a saree hung between two points
  const h = 420; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + sag + Math.sin(t * 2) * 6, x1, y1);
  for (let i = 0; i <= 10; i++) { const u = 1 - i / 10, xx = lerp(x0, x1, u), yy = lerp(y0, y1, u) + h + Math.sin(t * 2.5 + u * 6) * 14; c.lineTo(xx + Math.sin(t * 2 + u * 5) * 8, yy); }
  c.closePath(); c.fillStyle = col; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 30; i++) circ(c, lerp(x0, x1, rnd(i)), lerp(y0, y1, rnd(i)) + 40 + rnd(i + 2) * 340, 7, 'rgba(255,240,200,.45)');
  c.beginPath(); for (let i = 0; i <= 10; i++) { const u = 1 - i / 10, xx = lerp(x0, x1, u), yy = lerp(y0, y1, u) + h + Math.sin(t * 2.5 + u * 6) * 14 - 30; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.lineWidth = 34; c.strokeStyle = border; c.stroke(); c.restore();
}
function bananaLeaf(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = lg(c, 0, -60 * s, 0, 60 * s, [[0, '#6e9a3a'], [.5, '#8ab84a'], [1, '#5a8430']]); c.beginPath(); c.moveTo(-220 * s, 0); c.quadraticCurveTo(-60 * s, -80 * s, 220 * s, -6 * s); c.quadraticCurveTo(-60 * s, 80 * s, -220 * s, 0); c.fill();
  line(c, -220 * s, 0, 220 * s, -6 * s, 5 * s, '#c8d890'); for (let k = -8; k < 9; k++) line(c, k * 24 * s, -3 * s, k * 24 * s + 20 * s, -55 * s + Math.abs(k) * 4 * s, 1.5 * s, 'rgba(60,90,30,.4)'); c.restore();
}
function stick(c, x0, y0, x1, y1, w = 12) { line(c, x0, y0, x1, y1, w, '#7a5434'); line(c, x0 + 2, y0 - 2, x1 + 2, y1 - 2, w * .3, 'rgba(220,180,130,.35)'); }
function kaliveedu(c, x, y, s, t, b = 1, ghost = 0) {   // the play house: stick frame, saree walls, banana-leaf roof, two rooms. b = how far built
  const S = v => v * s, post = [-300, -20, 300];
  if (b > 0) post.forEach((px, i) => { const h = 460 * ss(i * .1, i * .1 + .25, b); stick(c, x + S(px), y, x + S(px) + S(6), y - S(h), S(14)); });
  if (b > .3) { const u = ss(.3, .45, b); stick(c, x + S(-320), y - S(450), x + S(lerp(-320, 320, u)), y - S(450), S(12)); }
  if (b > .4) { c.globalAlpha = ss(.4, .6, b); saree(c, x + S(-300), y - S(440), x + S(-20), y - S(440), '#c8443a', '#e8b83a', t, S(16)); c.globalAlpha = 1; }
  if (b > .55) { c.globalAlpha = ss(.55, .75, b); saree(c, x + S(-20), y - S(440), x + S(300), y - S(440), '#3a6ab0', '#f0e0b0', t + 1, S(16)); c.globalAlpha = 1; }
  if (b > .7) for (let k = 0; k < 6; k++) { const a = ss(.7 + k * .04, .78 + k * .04, b); if (a > 0) { c.globalAlpha = a; bananaLeaf(c, x + S(-260 + k * 105), y - S(470) - (1 - a) * S(80), S(1.0), -.12 + (k % 2) * .24); c.globalAlpha = 1; } }
  if (b > .9) { c.globalAlpha = ss(.9, 1, b); c.fillStyle = 'rgba(40,20,10,.35)'; c.beginPath(); c.ellipse(x + S(-160), y - S(60), S(70), S(120), 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  ell(c, x, y + S(8), S(360), S(26), 'rgba(60,30,10,.2)');
  if (ghost) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0,0,0,${ghost})`; c.fillRect(x - S(420), y - S(620), S(840), S(680)); c.globalCompositeOperation = 'source-over'; }
}
function phone(c, x, y, s, fill) {   // a modern phone, fill(c) draws the screen content in a 360x760 box at 0,0
  rr(c, x - 200 * s, y - 410 * s, 400 * s, 820 * s, 50 * s, '#1a1a1e'); rr(c, x - 186 * s, y - 396 * s, 372 * s, 792 * s, 40 * s, '#000');
  c.save(); c.beginPath(); c.roundRect(x - 180 * s, y - 380 * s, 360 * s, 760 * s, 34 * s); c.clip(); c.translate(x - 180 * s, y - 380 * s); c.scale(s, s); fill(c); c.restore();
  rr(c, x - 50 * s, y - 392 * s, 100 * s, 16 * s, 8 * s, '#1a1a1e');
}
function worldMap(c, t, a) {   // soft sepia map with Kerala and five glowing dots
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#2a2030'], [1, '#1a1420']]); c.fillRect(0, 0, W, H);
  const blobs = [[300, 620, 220, 160], [380, 900, 120, 240], [560, 600, 120, 120], [600, 860, 140, 220], [800, 640, 240, 170], [760, 860, 50, 80], [900, 1080, 110, 70], [180, 520, 120, 80]];
  blobs.forEach(([bx, by, rx, ry], i) => ell(c, bx, by, rx, ry, 'rgba(210,170,120,.35)', rnd(i) - .5));
  const home = [745, 880], pts = [[620, 700], [330, 560], [250, 640], [930, 1090], [690, 470]];
  pts.forEach(([px, py], i) => { const u = ss(i * .12, i * .12 + .4, a); if (u <= 0) return; c.beginPath(); c.moveTo(home[0], home[1]); c.quadraticCurveTo((home[0] + px) / 2, Math.min(home[1], py) - 160, lerp(home[0], px, u), lerp(home[1], py, u) - Math.sin(u * Math.PI) * 60); c.lineWidth = 3; c.strokeStyle = 'rgba(255,220,160,.5)'; c.setLineDash([10, 10]); c.stroke(); c.setLineDash([]); if (u > .95) { circ(c, px, py, 24 + Math.sin(t * 3 + i) * 4, 'rgba(255,200,120,.3)'); circ(c, px, py, 10, '#ffd890'); } });
  circ(c, home[0], home[1], 30 + Math.sin(t * 2) * 5, 'rgba(255,170,110,.35)'); circ(c, home[0], home[1], 12, '#ffb070');
}
function packet(c, x, y, s) { c.save(); c.translate(x, y); rr(c, -60 * s, -50 * s, 120 * s, 100 * s, 12 * s, '#e8dcc0'); poly(c, [-60 * s, -50 * s, 60 * s, -50 * s, 40 * s, -80 * s, -40 * s, -80 * s], '#d8c8a0'); line(c, -60 * s, -10 * s, 60 * s, -10 * s, 6 * s, '#c0392b'); for (let k = 0; k < 4; k++) circ(c, (-30 + k * 20) * s, -62 * s, 8 * s, ['#e8443a', '#f2c230', '#3aa0e0', '#f06aa0'][k]); c.restore(); }
function teddy(c, x, y, s) { const b = '#c8884a', d = '#a86a34'; ell(c, x, y + 60 * s, 70 * s, 80 * s, b); circ(c, x, y - 40 * s, 55 * s, b); for (const k of [-1, 1]) { circ(c, x + k * 45 * s, y - 85 * s, 20 * s, b); circ(c, x + k * 45 * s, y - 85 * s, 10 * s, d); ell(c, x + k * 70 * s, y + 40 * s, 22 * s, 36 * s, b, k * .5); ell(c, x + k * 40 * s, y + 135 * s, 28 * s, 22 * s, b); } ell(c, x, y - 25 * s, 24 * s, 18 * s, '#e8c8a0'); circ(c, x, y - 32 * s, 7 * s, '#2a1a10'); for (const k of [-1, 1]) circ(c, x + k * 20 * s, y - 50 * s, 6 * s, '#1a1010'); rr(c, x - 30 * s, y + 5 * s, 60 * s, 12 * s, 5 * s, '#c0392b'); }
function baby(c, x, y, s) { ell(c, x, y + 40 * s, 70 * s, 50 * s, '#f6f0e4'); sface(c, x, y, 38 * s, { hair: 'none', skin: SK, smile: .9, open: 0 }); }
function bus(c, x, y, s) { rr(c, x - 260 * s, y - 220 * s, 520 * s, 200 * s, 20 * s, '#c0392b'); rr(c, x - 260 * s, y - 120 * s, 520 * s, 30 * s, 0, '#f2c230'); for (let k = 0; k < 5; k++) rr(c, x - 230 * s + k * 95 * s, y - 200 * s, 80 * s, 70 * s, 6 * s, '#cfe0e8'); for (const wx of [-170, 170]) { circ(c, x + wx * s, y - 20 * s, 40 * s, '#222'); circ(c, x + wx * s, y - 20 * s, 16 * s, '#888'); } }
function gate(c, x, y, s) { for (let k = 0; k < 7; k++) rr(c, x - 180 * s + k * 55 * s, y - 300 * s, 14 * s, 300 * s, 6 * s, '#3a4048'); rr(c, x - 190 * s, y - 280 * s, 380 * s, 16 * s, 6 * s, '#3a4048'); rr(c, x - 190 * s, y - 120 * s, 380 * s, 16 * s, 6 * s, '#3a4048'); rr(c, x - 260 * s, y - 360 * s, 70 * s, 360 * s, 6 * s, '#e8dcc0'); rr(c, x + 190 * s, y - 360 * s, 70 * s, 360 * s, 6 * s, '#e8dcc0'); }
function windowBars(c, a = 1) { c.fillStyle = `rgba(90,60,36,${a})`; c.fillRect(0, 0, W, 260); c.fillRect(0, 1660, W, 260); c.fillRect(0, 0, 120, H); c.fillRect(960, 0, 120, H); for (let k = 0; k < 6; k++) { rr(c, 190 + k * 140, 260, 26, 1400, 10, '#3a2a20'); rr(c, 196 + k * 140, 260, 6, 1400, 3, 'rgba(255,230,190,.25)'); } }
function shirtFold(c, x, y, s, col = '#6a8ac8') {   // a folded new shirt
  rr(c, x - 150 * s, y - 110 * s, 300 * s, 220 * s, 12 * s, col); for (const d of [-1, 1]) poly(c, [x, y - 110 * s, x + d * 70 * s, y - 110 * s, x + d * 20 * s, y - 50 * s], '#f4f4f0');
  for (let k = 0; k < 3; k++) circ(c, x, y - 30 * s + k * 40 * s, 6 * s, '#f4f4f0'); for (let k = 0; k < 8; k++) line(c, x - 150 * s, y - 100 * s + k * 28 * s, x + 150 * s, y - 100 * s + k * 28 * s, 2 * s, 'rgba(255,255,255,.12)');
}
function shopBG(g) {   // town street with a cloth shop window
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#e8c898'], [1, '#c8a070']]); g.fillRect(0, 0, W, H);
  rr(g, 60, 260, 960, 1150, 10, '#6a4226'); rr(g, 100, 300, 880, 70, 6, '#c0392b'); text(g, 'NEW FASHION TEXTILES', 540, 337, 40, '#fff6dc', { font: 'Helvetica,Arial', weight: '700' });
  rr(g, 110, 400, 860, 960, 6, '#3a3a44'); g.fillStyle = rg(g, 540, 800, 40, 700, [[0, 'rgba(255,230,180,.9)'], [1, 'rgba(255,200,140,.3)']]); g.fillRect(110, 400, 860, 960);
  for (const [mx, col] of [[280, '#c0392b'], [540, '#6a8ac8'], [800, '#3a9a6a']]) { circ(g, mx, 560, 50, '#d8c0a0'); rr(g, mx - 110, 620, 220, 360, 30, col); for (let k = 0; k < 3; k++) circ(g, mx, 670 + k * 60, 7, '#f4f4f0'); rr(g, mx - 6, 980, 12, 200, 4, '#888'); }
  rr(g, 470, 1050, 140, 70, 8, '#faf6ec'); text(g, '₹ 450', 540, 1087, 32, '#c0392b', { font: 'Helvetica,Arial', weight: '700' });
  for (let k = 0; k < 8; k++) line(g, 110 + k * 130, 400, 60 + k * 130, 1360, 30, 'rgba(255,255,255,.05)');
  g.fillStyle = '#a88a6a'; g.fillRect(0, 1410, W, 510);
}
const stickH = (len, ang) => (q, fx, fy) => { line(q, fx, fy, fx + Math.cos(ang) * len, fy + Math.sin(ang) * len, 9, '#7a5434'); line(q, fx + 2, fy - 2, fx + Math.cos(ang) * len + 2, fy + Math.sin(ang) * len - 2, 3, 'rgba(220,180,130,.4)'); };
function rcCar(c, x, y, s, t) { ell(c, x, y + 30 * s, 120 * s, 16 * s, 'rgba(0,0,0,.2)'); rr(c, x - 110 * s, y - 40 * s, 220 * s, 60 * s, 18 * s, '#d8302a'); rr(c, x - 60 * s, y - 80 * s, 110 * s, 50 * s, 14 * s, '#e8443a'); rr(c, x - 50 * s, y - 72 * s, 90 * s, 34 * s, 8 * s, '#2a3a4a'); for (const wx of [-70, 70]) { circ(c, x + wx * s, y + 20 * s, 26 * s, '#1a1a1a'); circ(c, x + wx * s, y + 20 * s, 10 * s, '#aaa'); } line(c, x + 60 * s, y - 40 * s, x + 90 * s, y - 130 * s, 3 * s, '#222'); circ(c, x + 90 * s, y - 130 * s, 6 * s, '#e8443a'); }
function rcBox(c, x, y, s) { rr(c, x - 170 * s, y - 120 * s, 340 * s, 240 * s, 10 * s, '#f2c230'); rr(c, x - 150 * s, y - 100 * s, 300 * s, 160 * s, 6 * s, '#3a6ab0'); rcCar(c, x, y - 10 * s, .8 * s, 0); text(c, 'RC RACER', x, y + 90 * s, 34 * s, '#c0392b', { font: 'Helvetica,Arial', weight: '800' }); }
function tyre(c, x, y, r, rot = 0, bike = 0) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = r * (bike ? .3 : .16); c.strokeStyle = '#1e1c1c'; c.stroke(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = r * .04; c.strokeStyle = 'rgba(120,110,100,.6)'; c.stroke(); for (let k = 0; k < 10; k++) { const a = rot + k * TAU / 10; line(c, x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08, r * .05, '#3a3634'); } }
function pambaram(c, x, y, s, t) { c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * .08); poly(c, [-60 * s, -60 * s, 60 * s, -60 * s, 0, 70 * s], '#c0392b'); ell(c, 0, -60 * s, 60 * s, 20 * s, '#e8a028'); for (let k = 0; k < 4; k++) { const a = t * 30 + k * 1.57; line(c, Math.cos(a) * 50 * s, -60 * s + Math.sin(a) * 15 * s, Math.cos(a) * 20 * s, -10 * s, 4 * s, 'rgba(255,240,200,.6)'); } line(c, 0, 70 * s, 0, 95 * s, 6 * s, '#777'); c.restore(); }
function dubaiBG(g) {   // office at night: glass window over a lit skyline
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#2a2a46'], [1, '#3a2a3e']]); g.fillRect(0, 0, W, H);
  g.fillStyle = rg(g, 540, 1100, 50, 900, [[0, 'rgba(255,160,110,.4)'], [1, 'rgba(255,160,110,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { const bx = rnd(i) * W, bw = 50 + rnd(i + 1) * 90, bh = 400 + rnd(i + 2) * 800; g.fillStyle = '#1c1c2c'; g.fillRect(bx, 1400 - bh, bw, bh); for (let k = 0; k < bh / 30; k++) for (let j = 0; j < bw / 20; j++) if (rnd(i * 100 + k * 7 + j) > .5) g.fillStyle = 'rgba(255,220,150,.7)', g.fillRect(bx + 5 + j * 20, 1400 - bh + 10 + k * 30, 8, 12); }
  g.fillStyle = '#1c1c2c'; g.beginPath(); g.moveTo(520, 1400); g.lineTo(540, 100); g.lineTo(560, 1400); g.fill();
  g.fillStyle = '#2a2430'; g.fillRect(0, 1400, W, 520); rr(g, 0, 0, W, 40, 0, '#141420'); rr(g, 0, 1380, W, 30, 0, '#141420'); rr(g, 525, 0, 30, 1400, 0, '#141420');
}
function flatBG(g) {   // our flat in Dubai
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#e8dccc'], [1, '#d4c4b0']]); g.fillRect(0, 0, W, H);
  rr(g, 600, 280, 380, 600, 8, '#6a7a90'); rr(g, 616, 296, 348, 568, 4, '#b8d4e8'); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(80,90,110,.5)'; g.fillRect(630 + i * 55, 600 - rnd(i) * 250, 40, 300 + rnd(i) * 250); }
  g.fillStyle = '#c8b8a0'; g.fillRect(0, 1300, W, 620); rr(g, 120, 1350, 840, 300, 20, '#a0503a');
}

// ---------- cast presets: reuse the SAME preset for a character in every shot ----------
// face options (see face2.js): hair boy|curly|bob|plaits|long|amma|bald, skin SK|SK2|SKO, moustache, bushy, specs,
// old, bindi, sindoor, earring, lashes, clip, ribbon, chandanam  ·  expression: smile -1..1, worry, brow, talk, open, lookX/lookY, tilt
const CAST = {
  boy: { hair: 'boy' },                                                        // the narrator as a kid
  boyCurly: { hair: 'curly', skin: SK2 },                                      // best friend
  boyTan: { hair: 'boy', skin: SKO },
  girlBob: { hair: 'bob', clip: '#e53935', lashes: 1, earring: 1, bindi: '#2a1a12' },
  girlPlaits: { hair: 'plaits', ribbon: '#c0392b', earring: 1, bindi: '#2a1a12', lashes: 1 },
  woman: { hair: 'long', earring: 1, bindi: '#8a2a2a', lashes: 1 },             // a young woman (draw longHairBack first)
  teen: { hair: 'boy', moustache: 'rgba(30,16,8,.3)' },
  man: { hair: 'boy', moustache: 'rgba(30,16,8,.6)' },                         // the narrator grown up
  amma: { hair: 'amma', bindi: '#c0392b', sindoor: 1, earring: 1, lashes: 1 },  // pass back: ammaBun(x, y, s)
  achan: { hair: 'boy', skin: SKO, moustache: '#1a0f08', bushy: '#1e120a' },
  oldAchan: { hair: 'boy', skin: SKO, moustache: '#a49e94', bushy: '#a8a298', old: 1 },
  maman: { hair: 'boy', skin: SKO, moustache: '#1a0f08', specs: 1 },
  chettan: { hair: 'boy', skin: SK2, moustache: 'rgba(30,16,8,.5)' },
  aunty: { hair: 'amma', skin: SK2, bindi: '#c0392b', earring: 1, lashes: 1 },
  grandpa: { hair: 'bald', moustache: '#f2efe8', bushy: '#e8e4dc', specs: 1, chandanam: 1, old: 1 },
};
// clothes for shoulders()/bust(): pass as the dress argument
const DRESS = {
  uniform: { col: '#f3f0e8', light: '#fbf9f3', dark: '#d6cfbf', collar: '#ffffff', buttons: 1, pocket: 1, w: 1.5 },
  girlUniform: { col: '#3f7a8c', light: '#4f8fa0', dark: '#2c5a68', check: 1, collar: '#f3efe6', w: 1.4 },
  blueShirt: { col: '#3d7fb8', light: '#5a97cc', dark: '#2a5f8e', w: 1.45 },
  orangeTee: { col: '#e88a3a', light: '#f29a4a', dark: '#c8702a', w: 1.45 },
  frock: { col: '#e86a8a', light: '#f08aa4', dark: '#c04a6a', flower: '#fff0f4', w: 1.4 },
  kurti: { col: '#8a2a4a', light: '#a23a5a', dark: '#6a1a36', flower: '#f0c0a0', w: 1.5 },
  white: { col: '#f6f3ea', light: '#ffffff', dark: '#dcd6c8', w: 1.5 },          // achan's shirt / banian
  saree: { col: '#9a3a3a', light: '#b24a46', dark: '#7a2a2c', flower: '#f0d0a8', w: 1.5 },
  formal: { col: '#7a8aa0', light: '#8a9ab0', dark: '#5a6a80', collar: '#6a7a90', buttons: 1, w: 1.5 },
};
// shirt colours for full-body kid(): kid(c, x, groundY, s, { face, shirt, shirtDark, shorts, frock })
const GANG = [['#3d7fb8', '#2a5f8e'], ['#e8a028', '#b87a18'], ['#5aa070', '#3c7a50'], ['#d9534f', '#a83a36'], ['#8a6ac0', '#644a96']];

// ---------- handy wrappers ----------
function bust(c, x, y, s, face, dress, o = {}) { shoulders(c, x, y, s, dress); sface(c, x, y, s, F(face, o)); }   // x,y = between the eyes
const ammaBun = (x, y, s) => q => { ell(q, x, y - .25 * s, 1.08 * s, 1.0 * s, '#140a06'); circ(q, x + .75 * s, y - .95 * s, .32 * s, '#1a0e08'); };
function longHairBack(c, x, y, s) { rr(c, x - 1.08 * s, y - .7 * s, 2.16 * s, 3.2 * s, [1.1 * s, 1.1 * s, .4 * s, .4 * s], '#140a06'); }   // call before bust() for CAST.woman
function bedTop(c, lt, x, y, s, face, o = {}) {   // someone lying in bed seen from above, sheet up to the chin (o.sheet 0.3–0.9)
  ell(c, x, y - .3 * s, 2.0 * s, 1.0 * s, '#e8e2d4'); ell(c, x, y - .35 * s, 1.85 * s, .85 * s, '#f4f0e6'); sface(c, x, y, s, F(face, o));
  const sh = o.sheet || .9; c.fillStyle = lg(c, 0, y + .8 * s, 0, y + 6 * s, [[0, o.sheetCol || '#c86a4a'], [1, '#8a3a2a']]); c.beginPath(); c.moveTo(x - 3 * s, y + sh * s); c.quadraticCurveTo(x, y + (sh - .25) * s, x + 3 * s, y + sh * s); c.lineTo(x + 3 * s, y + 8 * s); c.lineTo(x - 3 * s, y + 8 * s); c.fill();
  for (let k = 0; k < 6; k++) line(c, x - 3 * s, y + (1.4 + k * .9) * s, x + 3 * s, y + (1.3 + k * .9) * s, .06 * s, 'rgba(255,220,180,.25)');
}
function easyChair(c, lt, face, paper = 0, o = {}) {   // a man in a wooden easy chair on the veranda, newspaper raised by `paper` 0..1
  rr(c, 160, 900, 760, 1100, 40, '#6a4226'); rr(c, 200, 940, 680, 900, 30, '#d9a85a'); for (let k = 0; k < 10; k++) line(c, 210, 960 + k * 80, 870, 960 + k * 80, 6, 'rgba(160,110,50,.4)');
  bust(c, 540, 860, 260, face, DRESS.white, F({ open: blinkAmt(lt, 17) }, o));
  if (paper > 0) { const py = lerp(1500, 940, paper); c.save(); c.translate(540, py); rr(c, -380, -260, 760, 520, 6, '#ece6d4'); line(c, 0, -260, 0, 260, 3, 'rgba(0,0,0,.2)'); text(c, 'NEWS', -190, -205, 48, '#2a2a2a', { font: 'Georgia,serif', weight: '700' }); for (let k = 0; k < 8; k++) { rr(c, -350, -140 + k * 45, 320, 14, 3, 'rgba(60,60,60,.3)'); rr(c, 30, -140 + k * 45, 320, 14, 3, 'rgba(60,60,60,.3)'); } c.restore(); rhand(c, 170, py + 40, 100, .3, SKO, { curl: .7 }); rhand(c, 910, py + 40, 100, -.3, SKO, { curl: .7 }); }
}
function titleCard(c, lt, bg, line2) {   // the end title: CONFIG.title / titleEn / subtitle, plus an optional call-to-action line
  bg(c); c.fillStyle = `rgba(20,12,6,${.35 + .35 * ease(clamp(lt / 1.5))})`; c.fillRect(0, 0, W, H);
  const a = ease(clamp((lt - .4) / .8)); c.globalAlpha = a;
  text(c, CONFIG.title, 540, 760, 112, '#fff', { shadow: 'rgba(0,0,0,.5)', blur: 20 });
  text(c, CONFIG.titleEn, 540, 900, 54, '#fff', { font: 'Helvetica,Arial', weight: '500' });
  text(c, CONFIG.subtitle, 540, 965, 36, 'rgba(255,255,255,.85)', { font: 'Georgia,serif', weight: 'italic' });
  if (line2) text(c, line2, 540, 1080, 34, 'rgba(255,240,210,.9)', { font: 'Georgia,serif', weight: 'italic' });
  text(c, CONFIG.footer, 540, 1800, 28, 'rgba(255,255,255,.65)', { font: 'Helvetica,Arial', weight: 'normal' });
  c.globalAlpha = 1;
}
