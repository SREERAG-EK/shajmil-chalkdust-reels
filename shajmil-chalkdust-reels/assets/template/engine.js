// Shared drawing engine (characters, props, backgrounds) – from the Chillara reel.
'use strict';
const W = 1080, H = 1920, TAU = Math.PI * 2;
const ML = '"Malayalam Sangam MN","Noto Sans Malayalam","Kohinoor Malayalam",sans-serif';
const cv = document.getElementById('c'), X = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const O = off.getContext('2d');

const C = {
  skin: '#8d5b3d', skinD: '#6e452e', hair: '#1c1512', white: '#f4efe4', mundu: '#f7f2e7', gold: '#d4a93f',
  blue: '#2f4f8f', nightie: '#6f93bd', towel: '#efe0b9', wood: '#6a4127', woodL: '#875538', roof: '#9b4a31',
  ink: '#1a1210',
};

// ---------- utils ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rr(c, x, y, w, h, r, fill) { if (w <= 0 || h <= 0) return; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fillStyle = fill; c.fill(); }
function line(c, x1, y1, x2, y2, w, col) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function poly(c, p, fill) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = fill; c.fill(); }
function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function cam(c, z, cx, cy, fn) { c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cx, -cy); fn(); c.restore(); }
function text(c, s, x, y, size, col, o = {}) {
  c.save(); c.font = `${o.weight || 'bold'} ${size}px ${o.font || ML}`; c.fillStyle = col;
  c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
  if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.blur || 12; }
  c.fillText(s, x, y); c.restore();
}
const BG = {};
function cached(key, fn, blur = 0) {
  if (BG[key]) return BG[key];
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const g = cvs.getContext('2d');
  if (blur) {
    const t = document.createElement('canvas'); t.width = W; t.height = H; fn(t.getContext('2d'));
    g.drawImage(t, 0, 0); g.filter = `blur(${blur}px)`; g.drawImage(t, -blur * 2, -blur * 2, W + blur * 4, H + blur * 4); g.filter = 'none';
  } else fn(g);
  return (BG[key] = cvs);
}

// ---------- characters ----------
function face(c, x, y, r, o) {
  const ink = C.ink, lx = (o.look || 0) * r * 0.075, ly = (o.lookY || 0) * r * 0.065;
  const ex = r * 0.36, ey = y - r * 0.05;
  for (const s of [-1, 1]) {
    if (o.happy || o.closed) {
      c.beginPath();
      if (o.happy) c.arc(x + s * ex, ey + r * 0.05, r * 0.12, 1.15 * Math.PI, 1.85 * Math.PI);
      else c.arc(x + s * ex, ey - r * 0.03, r * 0.11, 0.15 * Math.PI, 0.85 * Math.PI);
      c.lineWidth = r * 0.05; c.strokeStyle = ink; c.lineCap = 'round'; c.stroke();
    } else {
      ell(c, x + s * ex, ey, r * 0.14, r * 0.16, '#fbf7f0');
      circ(c, x + s * ex + lx, ey + ly, r * 0.09, ink);
      circ(c, x + s * ex + lx + r * 0.03, ey + ly - r * 0.04, r * 0.028, '#fff');
    }
    const raise = (o.brow || 0) * (o.browOne ? (s > 0 ? 1 : 0) : 1);
    const by = ey - r * 0.28 - raise * r * 0.1, fr = (o.frown || 0) * r * 0.05;
    line(c, x + s * (ex + r * 0.13), by, x + s * (ex - r * 0.13), by + fr, r * 0.055, ink);
  }
  ell(c, x - r * 0.58, y + r * 0.25, r * 0.15, r * 0.09, 'rgba(225,100,95,.38)');
  ell(c, x + r * 0.58, y + r * 0.25, r * 0.15, r * 0.09, 'rgba(225,100,95,.38)');
  c.beginPath(); c.arc(x, y + r * 0.15, r * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = r * 0.04; c.strokeStyle = C.skinD; c.stroke();
  const my = y + r * 0.47;
  if (o.mustache) ell(c, x, y + r * 0.33, r * 0.27, r * 0.075, ink);
  const m = o.mouth || 'flat';
  if (m === 'smile') { c.beginPath(); c.arc(x, my - r * 0.12, r * 0.17, 0.22 * Math.PI, 0.78 * Math.PI); c.lineWidth = r * 0.045; c.strokeStyle = '#5a1f1a'; c.lineCap = 'round'; c.stroke(); }
  else if (m === 'open') { ell(c, x, my, r * 0.13, r * 0.12, '#5a1f1a'); ell(c, x, my + r * 0.05, r * 0.08, r * 0.05, '#c0605a'); }
  else if (m === "o") ell(c, x, my, r * 0.06, r * 0.07, "#5a1f1a");
  else if (m === "sad") { c.beginPath(); c.arc(x, my + r * 0.1, r * 0.13, 1.25 * Math.PI, 1.75 * Math.PI); c.lineWidth = r * 0.045; c.strokeStyle = "#5a1f1a"; c.lineCap = "round"; c.stroke(); }
  else if (m === "talk") ell(c, x, my, r * 0.09, r * 0.06, "#5a1f1a");
  else line(c, x - r * 0.09, my, x + r * 0.09, my, r * 0.04, '#5a1f1a');
  if (o.tear) for (const s of [-1, 1]) { ell(c, x + s * ex + s * r * .02, ey + r * .26 + (o.tear * r * .12), r * .045, r * .07, "rgba(170,215,255,.9)"); }
  if (o.specs) { c.lineWidth = r * .035; c.strokeStyle = "#3a2a20"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * ex, ey, r * .2, 0, TAU); c.stroke(); } line(c, x - ex + r * .2, ey, x + ex - r * .2, ey, r * .03, "#3a2a20"); }
  if (o.bindi) circ(c, x, ey - r * 0.43, r * 0.045, '#b91c25');
  if (o.kuri) rr(c, x - r * 0.03, ey - r * 0.6, r * 0.06, r * 0.2, r * 0.03, '#e9d7b0');
}
function head(c, x, y, r, o) {
  const k = o.kind;
  const hc = o.grey ? "#d8d3ca" : C.hair;
  if (k === "woman" && !o.noBun) circ(c, x + r * 0.62, y - r * 0.62, r * 0.4, hc);
  ell(c, x - r * 0.97, y + r * 0.1, r * 0.15, r * 0.21, C.skinD);
  ell(c, x + r * 0.97, y + r * 0.1, r * 0.15, r * 0.21, C.skinD);
  if (k === 'woman') { circ(c, x - r * 0.98, y + r * 0.33, r * 0.065, '#e5b93a'); circ(c, x + r * 0.98, y + r * 0.33, r * 0.065, '#e5b93a'); }
  ell(c, x, y, r, r * 1.02, C.skin);
  if (o.bald) { for (const s of [-1, 1]) ell(c, x + s * r * .88, y - r * .28, r * .22, r * .4, hc, s * .35); } else {
  c.beginPath(); c.moveTo(x - r * 1.02, y + r * 0.1);
  c.bezierCurveTo(x - r * 1.12, y - r * 1.34, x + r * 1.12, y - r * 1.34, x + r * 1.02, y + r * 0.1);
  if (k === 'woman') { c.quadraticCurveTo(x + r * 0.9, y - r * 0.5, x, y - r * 0.6); c.quadraticCurveTo(x - r * 0.9, y - r * 0.5, x - r * 1.02, y + r * 0.1); }
  else { c.quadraticCurveTo(x + r * 0.85, y - r * 0.38, x + r * 0.35, y - r * 0.5); c.quadraticCurveTo(x - r * 0.3, y - r * 0.66, x - r * 0.88, y - r * 0.3); c.quadraticCurveTo(x - r * 1.0, y - r * 0.1, x - r * 1.02, y + r * 0.1); }
  c.fillStyle = hc; c.fill(); }
  if (o.jasmine) for (let i = 0; i < 6; i++) circ(c, x + r * (1.02 + .05 * Math.sin(i * 1.7)), y - r * (.62 - i * .12), r * .075, "#fbfaf2");
  c.beginPath(); c.arc(x - r * 0.2, y - r * 0.72, r * 0.38, 1.15 * Math.PI, 1.6 * Math.PI); c.lineWidth = r * 0.06; c.strokeStyle = 'rgba(255,255,255,.16)'; c.stroke();
  face(c, x + (o.turn || 0) * r * 0.3, y + r * 0.08, r, Object.assign({ mustache: k === 'man' }, o));
}
// person: x,y = feet (standing) or seat point (sitting); h = standing height
function person(c, o) {
  const x = o.x, y = o.y, h = o.h, k = o.kind || 'man', d = o.dir || 1;
  const sit = o.pose === "sit", run = o.pose === "run", boy = k === "boy", girl = k === "girl", wom = k === "woman" || girl;
  const r = h * (boy ? 0.13 : girl ? 0.12 : 0.11), sk = C.skin, torsoL = h * (boy ? 0.27 : 0.3);
  const hipY = sit ? y : y - h * (boy ? 0.36 : 0.46);
  const shY = hipY - torsoL, headY = shY - r * 0.92, tw = h * (boy ? 0.21 : girl ? 0.19 : 0.22);
  const top = o.top || (wom ? C.nightie : C.white), bot = o.bottom || (boy ? C.blue : C.mundu);
  const P = (dx, dy) => [x + dx * d, hipY + dy];
  const out = { head: [x, headY, r], hands: {} };
  c.save();
  if (o.lean) { c.translate(x, hipY); c.rotate(o.lean * d); c.translate(-x, -hipY); }
  // legs
  if (sit) {
    if (k === "man" && o.pants) {
      for (const s of [-1, 1]) { circ(c, x + s * tw * .24, hipY + h * .02, h * .06, bot); line(c, x + s * tw * .24, hipY + h * .02, x + s * tw * .27, hipY + h * .25, h * .1, bot); ell(c, x + s * tw * .32, hipY + h * .265, h * .055, h * .022, "#2a211c"); }
      rr(c, x - tw * .56, hipY - h * .07, tw * 1.12, h * .1, h * .035, bot);
    } else if (k === "man") {
      poly(c, [x - tw * .55, hipY - h * .06, x + tw * .55, hipY - h * .06, x + tw * .64, hipY + h * .28, x - tw * .64, hipY + h * .28], bot);
      line(c, x - tw * .62, hipY + h * .255, x + tw * .62, hipY + h * .255, h * .012, C.gold);
      line(c, x, hipY - h * .02, x + tw * .05, hipY + h * .27, h * .006, 'rgba(0,0,0,.08)');
      for (const s of [-1, 1]) ell(c, x + s * tw * .3, hipY + h * .292, h * .05, h * .02, sk);
    } else {
      for (const s of [-1, 1]) {
        line(c, x + s * tw * .24, hipY + h * .02, x + s * tw * .27, hipY + h * .22, h * .075, sk);
        circ(c, x + s * tw * .24, hipY + h * .02, h * .048, sk);
        ell(c, x + s * tw * .32, hipY + h * .232, h * .05, h * .022, sk);
      }
      rr(c, x - tw * .56, hipY - h * .07, tw * 1.12, h * .1, h * .035, bot);
    }
  } else if (run) {
    const L1 = h * .2, L2 = h * .19;
    for (const s of [-1, 1]) {
      const ph = (o.phase || 0) + (s > 0 ? 0 : Math.PI), a = Math.sin(ph) * .8, b = a - .9 * Math.max(0, Math.cos(ph));
      const kx = x + d * Math.sin(a) * L1, ky = hipY + Math.cos(a) * L1, fx = kx + d * Math.sin(b) * L2, fy = ky + Math.cos(b) * L2;
      line(c, x, hipY, kx, ky, h * .085, sk); line(c, kx, ky, fx, fy, h * .075, sk);
      ell(c, fx + d * h * .025, fy, h * .045, h * .02, sk);
      line(c, x, hipY, x + (kx - x) * .5, hipY + (ky - hipY) * .5, h * .13, bot);
    }
  } else if (boy) {
    for (const s of [-1, 1]) { line(c, x + s * tw * .22, hipY, x + s * tw * .24, y - h * .02, h * .075, sk); ell(c, x + s * tw * .28, y - h * .01, h * .045, h * .02, sk); }
    rr(c, x - tw * .53, hipY - h * .03, tw * 1.06, h * .15, h * .02, bot);
  } else if (k === "man" && o.pants) {   // trousers + shoes
    for (const s of [-1, 1]) { rr(c, x + s * tw * .26 - tw * .21, hipY - h * .03, tw * .42, y - hipY - h * .01, tw * .12, bot); ell(c, x + s * tw * .26, y - h * .01, h * .055, h * .022, "#2a211c"); }
  } else if (k === "man") {
    poly(c, [x - tw * .5, hipY - h * .03, x + tw * .5, hipY - h * .03, x + tw * .58, y - h * .03, x - tw * .58, y - h * .03], bot);
    line(c, x - tw * .56, y - h * .06, x + tw * .56, y - h * .06, h * .012, C.gold);
    for (const s of [-1, 1]) ell(c, x + s * tw * .25, y - h * .01, h * .05, h * .02, sk);
  }
  rr(c, x - r * .3, headY + r * .6, r * .6, r * .75, r * .2, C.skinD);
  // torso
  if (wom) {
    const bottom = sit ? hipY : y - h * .02;
    c.beginPath(); c.moveTo(x - tw * .5, shY + h * .025); c.quadraticCurveTo(x - tw * .5, shY, x - tw * .32, shY);
    c.lineTo(x + tw * .32, shY); c.quadraticCurveTo(x + tw * .5, shY, x + tw * .5, shY + h * .025);
    c.lineTo(x + tw * .64, bottom); c.lineTo(x - tw * .64, bottom); c.closePath(); c.fillStyle = o.skirt || top; c.fill();
    if (o.skirt) {   // blouse + long skirt (pavada) or saree
      rr(c, x - tw * .5, shY, tw, hipY - shY + h * .02, [tw * .3, tw * .3, 4, 4], top);
      if (!sit) { line(c, x - tw * .62, bottom - h * .03, x + tw * .62, bottom - h * .03, h * .014, C.gold); }
    }
    c.fillStyle = "rgba(255,255,255,.33)";
    if (!o.plain && !o.skirt) for (let i = 0; i < 70; i++) { const px = x + (rnd(i) - .5) * tw * 1.05, py = shY + h * .04 + rnd(i + 50) * (bottom - shY - h * .06); c.beginPath(); c.arc(px, py, h * .005, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(x, shY, tw * .17, 0, Math.PI); c.fillStyle = C.skinD; c.fill();
  } else {
    rr(c, x - tw / 2, shY, tw, torsoL + h * .03, [tw * .3, tw * .3, tw * .08, tw * .08], top);
    c.beginPath(); c.arc(x, shY, tw * .16, 0, Math.PI); c.fillStyle = C.skinD; c.fill();
    if (o.collar) { poly(c, [x - tw * .22, shY - h * .005, x, shY + h * .05, x - tw * .05, shY + h * .07, x - tw * .3, shY + h * .02], o.collar); poly(c, [x + tw * .22, shY - h * .005, x, shY + h * .05, x + tw * .05, shY + h * .07, x + tw * .3, shY + h * .02], o.collar); for (let i = 1; i < 5; i++) circ(c, x, shY + h * (.04 + i * .06), h * .006, "rgba(0,0,0,.25)"); }
  }
if (o.saree) {   // pallu: band from the left shoulder across to the right hip, gold border
  const pb = o.saree;
  poly(c, [x - tw * .5, shY + h * .005, x - tw * .12, shY - h * .005, x + tw * .58, hipY + h * .04, x + tw * .2, hipY + h * .08], pb);
  line(c, x - tw * .12, shY, x + tw * .58, hipY + h * .04, h * .016, o.border || C.gold);
}
  if (o.towel) {
    poly(c, [x - tw * .44, shY - h * .006, x - tw * .2, shY - h * .006, x - tw * .1, shY + h * .24, x - tw * .34, shY + h * .24], o.towelCol || C.towel);
    line(c, x - tw * .32, shY + h * .2, x - tw * .12, shY + h * .2, h * .008, '#c0392b');
  }
  if (o.braid) {   // long plait over the right shoulder, ribbon at the end
    const bx = x + tw * .3, n = 9;
    for (let i = 0; i < n; i++) ell(c, bx + Math.sin(i * .5) * 4, shY - h * .01 + i * (hipY - shY) * .8 / n, h * .022, h * .03, i % 2 ? "#241a15" : C.hair);
    ell(c, bx, shY - h * .01 + (hipY - shY) * .82, h * .02, h * .012, o.ribbon || "#c0392b");
  }
  // arms
  for (const s of [-1, 1]) {
    const key = s > 0 ? 'r' : 'l'; let a = o.arms && o.arms[key];
    if (!a) {
      if (run) { const sw = Math.sin((o.phase || 0) + (s > 0 ? Math.PI : 0)) * .1; a = [s * .02 + sw * d * .5, .13, sw * d, .24]; }
      else a = [s * .035, .15, s * .025, .29];
    }
    const sx = x + s * (tw * .5 - h * .02), sy = shY + h * .035;
    const ex = sx + a[0] * h, ey = sy + a[1] * h, hx = sx + a[2] * h, hy = sy + a[3] * h;
    line(c, sx, sy, ex, ey, h * .055, sk); line(c, ex, ey, hx, hy, h * .05, sk);
    if (wom) line(c, sx, sy, sx + (ex - sx) * .45, sy + (ey - sy) * .45, h * .068, top);
    if (wom && s < 0) circ(c, hx, hy - h * .02, h * .022, 'rgba(229,185,58,.9)');
    circ(c, hx, hy, h * .03, sk);
    out.hands[key] = [hx, hy];
  }
  head(c, x, headY, r, Object.assign({ kind: wom ? "woman" : (boy ? "boy" : "man"), noBun: girl }, o.face || {}));
  c.restore();
  return out;
}

// ---------- props ----------
function palm(c, x, y, h, col, lean = 0) {
  c.save(); c.strokeStyle = col; c.lineWidth = h * .035; c.lineCap = 'round';
  const tx = x + lean * h, ty = y - h;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * h * .2, y - h * .5, tx, ty); c.stroke();
  c.fillStyle = col;
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI - .4 + i * (Math.PI + .8) / 10, L = h * (.34 + rnd(i + x) * .08);
    c.save(); c.translate(tx, ty); c.rotate(a); c.scale(1, Math.cos(a) >= 0 ? 1 : -1);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -L * .16, L, L * .28); c.quadraticCurveTo(L * .5, L * .05, 0, 0); c.fill();
    c.restore();
  }
  c.restore();
}
function nokia(c, x, y, s, o = {}) {
  const w = 300 * s, h = 680 * s;
  rr(c, x - w / 2 + 8 * s, y - h / 2 + 10 * s, w, h, 120 * s, 'rgba(0,0,0,.25)');
  c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#1a2440'], [.5, '#2c3d66'], [1, '#141c33']]);
  c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 120 * s); c.fill();
  rr(c, x - 125 * s, y - 300 * s, 250 * s, 275 * s, 50 * s, '#aeb6bf');
  text(c, 'NOKIA', x, y - 312 * s + 30 * s, 26 * s, '#e8edf2', { font: 'Helvetica,Arial' });
  const sc = o.lit ? '#c4ec7c' : '#9fc785';
  rr(c, x - 98 * s, y - 255 * s, 196 * s, 165 * s, 10 * s, sc);
  if (o.lit) { c.save(); c.shadowColor = '#d8ff8a'; c.shadowBlur = 40 * s; rr(c, x - 98 * s, y - 255 * s, 196 * s, 165 * s, 10 * s, 'rgba(200,240,130,.35)'); c.restore(); }
  (o.lines || []).forEach((ln, i) => text(c, ln, x - 86 * s, y - 225 * s + i * 38 * s, 26 * s, '#1d3a19', { font: '"Courier New",monospace', align: 'left' }));
  ell(c, x, y - 40 * s, 92 * s, 34 * s, '#c5ccd3'); ell(c, x, y - 40 * s, 40 * s, 18 * s, '#8d969f');
  const keys = [];
  for (let rI = 0; rI < 4; rI++) for (let cI = 0; cI < 3; cI++) {
    const kx = x + (cI - 1) * 82 * s, ky = y + 60 * s + rI * 58 * s, idx = rI * 3 + cI;
    rr(c, kx - 32 * s, ky - 20 * s, 64 * s, 40 * s, 16 * s, o.press === idx ? '#64c46e' : '#22304f');
    const lab = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'][idx];
    text(c, lab, kx, ky + 1 * s, 24 * s, '#dfe6ee', { font: 'Helvetica,Arial' });
    keys.push([kx, ky]);
  }
  return keys;
}
function card(c, x, y, s, o = {}) {
  const w = 520 * s, h = 320 * s;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  rr(c, -w / 2 + 6 * s, -h / 2 + 8 * s, w, h, 22 * s, 'rgba(0,0,0,.25)');
  c.fillStyle = lg(c, -w / 2, -h / 2, w / 2, h / 2, [[0, '#e53935'], [1, '#a3141b']]);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 22 * s); c.fill();
  ell(c, w * .32, -h * .42, w * .45, h * .34, 'rgba(255,255,255,.12)', .3);
  text(c, 'PREPAID RECHARGE', -w / 2 + 30 * s, -h / 2 + 50 * s, 28 * s, '#fff', { font: 'Helvetica,Arial', align: 'left' });
  text(c, '₹10', -w / 2 + 26 * s, -h / 2 + 125 * s, 92 * s, '#fff', { font: 'Helvetica,Arial', align: 'left' });
  text(c, 'Valid till 31-12-2004', w / 2 - 30 * s, -h / 2 + 135 * s, 18 * s, 'rgba(255,255,255,.8)', { font: 'Helvetica,Arial', align: 'right', weight: 'normal' });
  const px = -w / 2 + 30 * s, py = h / 2 - 100 * s, pw = w - 60 * s, ph = 62 * s;
  rr(c, px, py, pw, ph, 10 * s, '#f3eee6');
  text(c, '4821 7730 5519', 0, py + ph / 2 + 2 * s, 38 * s, '#222', { font: '"Courier New",monospace' });
  const rv = o.reveal || 0, sx = px + pw * rv, rest = pw - (sx - px);
  if (rest > 2) {
    c.fillStyle = lg(c, 0, py, 0, py + ph, [[0, '#dfe2e5'], [.5, '#aab0b6'], [1, '#c9cdd1']]);
    c.beginPath(); c.roundRect(sx, py, rest, ph, [rv > 0 ? 2 : 10 * s, 10 * s, 10 * s, rv > 0 ? 2 : 10 * s]); c.fill();
    if (rv > 0) for (let i = 0; i < 9; i++) circ(c, sx, py + ph * (i + .5) / 9, ph / 16 + rnd(i * 3 + Math.floor(rv * 30)) * ph / 12, '#b5bbc0');
    if (rv < .5) text(c, 'SCRATCH HERE', sx + rest / 2, py + ph / 2 + 1, 20 * s, 'rgba(255,255,255,.75)', { font: 'Helvetica,Arial' });
    if (o.nail) for (let i = 0; i < 6; i++) { const lx = px + pw * (.1 + rnd(i) * .3); line(c, lx, py + ph * .2, lx + 26 * s, py + ph * .8, 3 * s, 'rgba(255,255,255,.55)'); }
  }
  c.restore();
  return { x0: x + px, y0: y + py, w: pw, h: ph, sx: x + sx };
}
function finger(c, x, y, s, rot = -.5) {
  c.save(); c.translate(x, y); c.rotate(rot);
  rr(c, -150 * s, 120 * s, 300 * s, 900 * s, 140 * s, C.skinD);           // hand behind
  rr(c, -40 * s, -10 * s, 80 * s, 420 * s, 40 * s, C.skin);               // finger
  line(c, -30 * s, 150 * s, 30 * s, 150 * s, 4 * s, 'rgba(0,0,0,.15)');   // knuckle crease
  rr(c, -28 * s, -2 * s, 56 * s, 62 * s, 26 * s, '#e3c4ad');              // nail
  c.restore();
}
function coin(c, x, y, R, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  ell(c, 3, R * .12, R, R * .96, 'rgba(0,0,0,.25)');
  c.fillStyle = rg(c, -R * .3, -R * .3, R * .1, R * 1.1, [[0, '#f4f4ee'], [1, '#999d9a']]);
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, 0, R * .82, 0, TAU); c.lineWidth = R * .06; c.strokeStyle = 'rgba(90,95,92,.45)'; c.stroke();
  text(c, '1', 0, R * .05, R * .9, 'rgba(90,95,92,.6)', { font: 'Helvetica,Arial' });
  c.restore();
}
function flakes(c, x, y, t, n, sc = 1) {
  for (let i = 0; i < n; i++) {
    const life = (t * 2.6 + rnd(i)) % 1, px = x + (rnd(i + 7) - .35) * 260 * sc * life, py = y + life * life * 320 * sc - rnd(i + 3) * 80 * sc * life;
    c.globalAlpha = 1 - life; ell(c, px, py, (5 + rnd(i + 11) * 8) * sc, (3 + rnd(i + 13) * 5) * sc, '#c3c8cc', rnd(i) * 3); c.globalAlpha = 1;
  }
}
function newspaper(c, x, y, s, o = {}) {
  const w = 640 * s, h = 460 * s;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  rr(c, -w / 2 + 8 * s, -h / 2 + 10 * s, w, h, 4 * s, 'rgba(0,0,0,.2)');
  rr(c, -w / 2, -h / 2, w, h, 4 * s, '#ede6d4');
  line(c, 0, -h / 2, 0, h / 2, 2.5 * s, 'rgba(0,0,0,.14)');
  text(c, 'ഗ്രാമവാർത്ത', w / 4, -h / 2 + 44 * s, 46 * s, '#231d19');
  line(c, 18 * s, -h / 2 + 78 * s, w / 2 - 18 * s, -h / 2 + 78 * s, 3 * s, '#231d19');
  rr(c, 22 * s, -h / 2 + 96 * s, w / 2 - 44 * s, 26 * s, 3 * s, '#3b332c');
  rr(c, -w / 2 + 22 * s, -h / 2 + 24 * s, w / 2 - 44 * s, 30 * s, 3 * s, '#3b332c');
  rr(c, -w / 2 + 22 * s, -h / 2 + 70 * s, w * .22, h * .32, 4 * s, '#b3a68b');
  for (const [x0, x1, y0] of [[-w / 2 + 22 * s, -22 * s, -h / 2 + 70 * s], [22 * s, w / 2 - 22 * s, -h / 2 + 140 * s]]) {
    const cols = 2, cw = (x1 - x0 - 16 * s) / cols;
    for (let ci = 0; ci < cols; ci++) for (let ri = 0; ri < 16; ri++) {
      const lx = x0 + ci * (cw + 16 * s), ly = y0 + ri * 17 * s;
      if (x0 < 0 && ci === 0 && ly < -h / 2 + 70 * s + h * .34) continue;
      if (ly > h / 2 - 20 * s) continue;
      rr(c, lx, ly, cw * (.75 + rnd(ri + ci * 20) * .25), 6 * s, 2 * s, 'rgba(60,50,40,.32)');
    }
  }
  c.restore();
}
function tumbler(c, x, y, s) {
  c.fillStyle = lg(c, x - 32 * s, 0, x + 32 * s, 0, [[0, '#8f969c'], [.4, '#eef1f3'], [1, '#7d848a']]);
  c.beginPath(); c.moveTo(x - 32 * s, y - 95 * s); c.lineTo(x + 32 * s, y - 95 * s); c.lineTo(x + 25 * s, y); c.lineTo(x - 25 * s, y); c.closePath(); c.fill();
  ell(c, x, y - 95 * s, 32 * s, 9 * s, '#6b4a2e');
}
function doily(c, x, y, R, sy = 1) {
  c.save(); c.translate(x, y); c.scale(1, sy);
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; circ(c, Math.cos(a) * R, Math.sin(a) * R, R * .09, '#f7f2e6'); }
  circ(c, 0, 0, R, '#f7f2e6');
  c.strokeStyle = 'rgba(170,155,130,.55)'; c.lineWidth = 3; c.setLineDash([8, 10]);
  for (const k of [.3, .55, .8]) { c.beginPath(); c.arc(0, 0, R * k, 0, TAU); c.stroke(); }
  c.setLineDash([]); c.restore();
}
function clock(c, x, y, R, hh, mm) {
  circ(c, x + 6, y + 8, R, 'rgba(0,0,0,.15)'); circ(c, x, y, R, '#5a3a22'); circ(c, x, y, R * .88, '#fbf8f0');
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, x + Math.cos(a) * R * .72, y + Math.sin(a) * R * .72, x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8, R * .04, '#333'); }
  const ha = ((hh % 12) + mm / 60) / 12 * TAU - Math.PI / 2, ma = mm / 60 * TAU - Math.PI / 2;
  line(c, x, y, x + Math.cos(ha) * R * .45, y + Math.sin(ha) * R * .45, R * .07, '#222');
  line(c, x, y, x + Math.cos(ma) * R * .68, y + Math.sin(ma) * R * .68, R * .045, '#222');
  circ(c, x, y, R * .06, '#b03a2e');
}
const MONTHS = ['ജൂലൈ 2004', 'ആഗസ്റ്റ് 2004', 'സെപ്റ്റംബർ 2004', 'ഒക്ടോബർ 2004'];
function calendarPage(c, x, y, s, label, start) {
  const w = 400 * s, h = 560 * s;
  rr(c, x - w / 2, y - h / 2, w, h, 6 * s, '#fbf8f1');
  rr(c, x - w / 2, y - h / 2, w, 80 * s, [6 * s, 6 * s, 0, 0], '#c62828');
  text(c, label, x, y - h / 2 + 42 * s, 34 * s, '#fff');
  c.save(); c.beginPath(); c.rect(x - w / 2 + 16 * s, y - h / 2 + 96 * s, w - 32 * s, 150 * s); c.clip();
  c.fillStyle = lg(c, 0, y - h / 2 + 96 * s, 0, y - h / 2 + 246 * s, [[0, '#9fd0e8'], [1, '#e8f3d0']]); c.fillRect(x - w / 2, y - h / 2 + 96 * s, w, 150 * s);
  ell(c, x - 60 * s, y - h / 2 + 250 * s, 180 * s, 60 * s, '#5f9a4f'); ell(c, x + 100 * s, y - h / 2 + 255 * s, 160 * s, 50 * s, '#4c8742');
  palm(c, x + 120 * s, y - h / 2 + 240 * s, 120 * s, '#3d6b3a', -.1);
  c.restore();
  const days = ['ഞാ', 'തി', 'ചൊ', 'ബു', 'വ്യാ', 'വെ', 'ശ'], cw = (w - 30 * s) / 7, gx = x - w / 2 + 15 * s + cw / 2;
  days.forEach((d, i) => text(c, d, gx + i * cw, y - h / 2 + 275 * s, 18 * s, i === 0 ? '#c62828' : '#444'));
  for (let n = 1; n <= 31; n++) {
    const pos = n - 1 + start, col = pos % 7, row = Math.floor(pos / 7);
    if (row > 4) continue;
    text(c, String(n), gx + col * cw, y - h / 2 + 318 * s + row * 46 * s, 24 * s, col === 0 ? '#c62828' : '#333', { font: 'Helvetica,Arial' });
  }
}
function calendar(c, x, y, s, label, start = 4) {
  const w = 400 * s, h = 560 * s;
  line(c, x, y - h / 2 - 50 * s, x - 70 * s, y - h / 2 + 4 * s, 3 * s, '#666'); line(c, x, y - h / 2 - 50 * s, x + 70 * s, y - h / 2 + 4 * s, 3 * s, '#666');
  circ(c, x, y - h / 2 - 50 * s, 8 * s, '#444');
  rr(c, x - w / 2 + 10 * s, y - h / 2 + 12 * s, w, h, 6 * s, 'rgba(0,0,0,.15)');
  calendarPage(c, x, y, s, label, start);
}
function tvSet(c, x, y, s, t = 0) {
  rr(c, x - 330 * s, y - 290 * s, 660 * s, 580 * s, 44 * s, '#cbc2b0');
  rr(c, x - 330 * s, y + 250 * s, 660 * s, 40 * s, [0, 0, 44 * s, 44 * s], '#b3aa98');
  rr(c, x - 290 * s, y - 250 * s, 460 * s, 450 * s, 70 * s, '#3c3a36');
  c.fillStyle = rg(c, x - 60 * s, y - 25 * s, 20 * s, 300 * s, [[0, '#4f5b5e'], [1, '#1f2426']]);
  c.beginPath(); c.roundRect(x - 270 * s, y - 230 * s, 420 * s, 410 * s, 60 * s); c.fill();
  ell(c, x - 140 * s, y - 130 * s, 90 * s, 40 * s, 'rgba(255,255,255,.08)', -.5);
  for (let i = 0; i < 3; i++) circ(c, x + 245 * s, y - 180 * s + i * 90 * s, 26 * s, '#8c8473');
  for (let i = 0; i < 5; i++) rr(c, x + 215 * s, y + 90 * s + i * 22 * s, 60 * s, 8 * s, 3 * s, '#8c8473');
  // lace cover on top
  rr(c, x - 300 * s, y - 300 * s, 600 * s, 30 * s, 6 * s, '#f6f1e6');
  for (let i = 0; i < 15; i++) circ(c, x - 290 * s + i * 41 * s, y - 266 * s, 18 * s, '#f6f1e6');
}

// ---------- backgrounds ----------
function verandaBG(c, o = {}) {
  const dusk = !!o.dusk;
  c.fillStyle = lg(c, 0, 0, 0, 1000, dusk ? [[0, '#3e3463'], [.6, '#b9667a'], [1, '#e7915e']] : [[0, '#f0a868'], [1, '#f8dcaa']]);
  c.fillRect(-500, -500, W + 1000, 1600);
  c.fillStyle = rg(c, 840, 640, 10, 520, [[0, dusk ? 'rgba(255,170,110,.55)' : 'rgba(255,245,210,.95)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(-500, -500, W + 1000, 1700);
  for (let i = 0; i < 7; i++) palm(c, -40 + i * 190 + rnd(i) * 60, 1000, 430 + rnd(i + 9) * 230, dusk ? '#3a2f4a' : '#4c6a47', (rnd(i + 3) - .5) * .3);
  poly(c, [-120, 330, 1200, 330, 1260, 645, -180, 645], C.roof);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 6;
  for (let yy = 368; yy < 640; yy += 34) { c.beginPath(); c.moveTo(-180, yy); c.lineTo(1260, yy); c.stroke(); }
  rr(c, -200, 632, W + 400, 40, 0, '#5c2e20');
  c.fillStyle = lg(c, 0, 670, 0, 1330, [[0, '#f2ead8'], [1, '#e0d0ae']]); c.fillRect(-200, 670, W + 400, 665);
  rr(c, 410, 760, 260, 575, 8, '#5a3420'); rr(c, 432, 782, 216, 553, 6, dusk ? '#f2c071' : '#3b2416');
  if (dusk) c.fillStyle = rg(c, 540, 1100, 20, 300, [[0, 'rgba(255,210,130,.5)'], [1, 'rgba(255,210,130,0)']]), c.fillRect(300, 800, 480, 650);
  for (const wx of [110, 800]) {
    rr(c, wx, 820, 170, 220, 6, '#5a3420'); rr(c, wx + 14, 834, 142, 192, 4, dusk ? '#e9b56a' : '#2c1d14');
    for (let kk = 1; kk < 5; kk++) line(c, wx + 14 + kk * 28.4, 834, wx + 14 + kk * 28.4, 1026, 6, '#8a6a4a');
  }
  for (const px of [30, 1004]) rr(c, px, 660, 46, 680, 6, C.wood);
  c.fillStyle = lg(c, 0, 1330, 0, 1460, [[0, '#9c4130'], [1, '#7a2f22']]); c.fillRect(-200, 1330, W + 400, 130);
  rr(c, -200, 1450, W + 400, 22, 0, '#5d2419');
  rr(c, -200, 1472, W + 400, 110, 0, '#8c8578'); rr(c, -200, 1472, W + 400, 10, 0, '#a8a294');
  rr(c, -200, 1582, W + 400, 110, 0, '#7d776b'); rr(c, -200, 1582, W + 400, 10, 0, '#9a9486');
  c.fillStyle = lg(c, 0, 1692, 0, 2400, [[0, '#c99a68'], [1, '#a9774a']]); c.fillRect(-300, 1692, W + 600, 900);
  for (let i = 0; i < 30; i++) ell(c, rnd(i) * W, 1720 + rnd(i + 4) * 600, 6 + rnd(i + 2) * 8, 3 + rnd(i + 1) * 3, 'rgba(110,70,40,.25)');
  if (dusk) { c.fillStyle = 'rgba(40,20,60,.25)'; c.fillRect(-500, -500, W + 1000, H + 1000); }
}
function interiorBG(c) {
  c.fillStyle = lg(c, 0, 0, 0, 1500, [[0, '#f0e3c7'], [1, '#e1cda5']]); c.fillRect(-400, -400, W + 800, 1900);
  c.fillStyle = '#b48a55'; c.fillRect(-400, 1180, W + 800, 320); rr(c, -400, 1168, W + 800, 14, 0, '#8a6234');
  c.fillStyle = lg(c, 0, 1500, 0, 2300, [[0, '#9a3d2d'], [1, '#6f2a1f']]); c.fillRect(-400, 1500, W + 800, 900);
  rr(c, 760, 380, 300, 1120, 6, C.wood); rr(c, 785, 405, 250, 1095, 4, '#2a1a12');
  rr(c, 130, 420, 240, 290, 8, '#5a3a22'); rr(c, 150, 440, 200, 250, 4, '#cdb892'); circ(c, 250, 530, 40, '#8b6a4c'); rr(c, 200, 575, 100, 110, 30, '#8b6a4c');
  rr(c, 300, 170, 480, 26, 13, '#fdfdf6');
  c.fillStyle = rg(c, 540, 183, 10, 380, [[0, 'rgba(255,255,240,.5)'], [1, 'rgba(255,255,240,0)']]); c.fillRect(0, 0, W, 700);
  poly(c, [60, 260, 420, 260, 640, 1500, 200, 1500], 'rgba(255,215,140,.22)');
}
function kitchenBG(c) {
  c.fillStyle = lg(c, 0, 0, 0, 1900, [[0, '#ecdcbc'], [1, '#d9c39a']]); c.fillRect(-400, -400, W + 800, 2800);
  rr(c, 150, 240, 780, 1800, 0, C.wood);
  c.fillStyle = lg(c, 0, 280, 0, 1900, [[0, '#2a1b13'], [1, '#3a2418']]); c.fillRect(190, 280, 700, 1800);
  c.fillStyle = rg(c, 330, 1450, 20, 600, [[0, 'rgba(255,140,50,.75)'], [1, 'rgba(255,120,40,0)']]); c.fillRect(190, 700, 700, 1300);
  rr(c, 190, 640, 700, 20, 0, '#5b3a24');
  for (let i = 0; i < 6; i++) { const vx = 240 + i * 105; ell(c, vx, 600, 40, 38, i % 2 ? '#a9b0b6' : '#8d6b4b'); ell(c, vx, 570, 30, 8, 'rgba(255,255,255,.2)'); }
  rr(c, 210, 1340, 300, 160, 20, '#6e4a33');
  for (let i = 0; i < 4; i++) poly(c, [260 + i * 60, 1340, 290 + i * 60, 1250 - rnd(i) * 60, 320 + i * 60, 1340], i % 2 ? '#ffb347' : '#ff7a2f');
  c.fillStyle = 'rgba(200,190,180,.12)'; for (let i = 0; i < 5; i++) ell(c, 360 + i * 40, 1100 - i * 120, 140, 60, 'rgba(210,200,190,.08)');
}

