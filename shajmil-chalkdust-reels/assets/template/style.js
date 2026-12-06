// style.js – CHALKDUST: a soft 2D school cartoon. Big round heads on small bodies, flat colours with one soft shade,
// red-oxide floors, sunbeams with floating dust, small white captions at the bottom. Our own characters.
'use strict';
const STYLE = {
  id: 'chalkdust', name: 'Chalkdust Reels', tagline: 'big-head school cartoon · sunbeams · red-oxide floors · soft captions',
  caption: { y: 1600, size: 40, color: '#ffffff', mode: 'plain', shadow: 'rgba(0,0,0,.8)', weight: 600 },
  grade: { warm: .12, glow: .25, vignette: .35, grain: .05 },
  ui: { bg: '#3a1c14', head: '#5a2a1c', title: '#ffe2a8', shade: '40,18,10' },
  castFrame: { y: 700, s: 120, crop: [250, 300, 580, 1100] },
  castNote: 'big round heads · flat colour · one preset per character',
  placeNote: 'classrooms, yards and homes · sunbeams and dust',
};
const CD_SKIN = { light: ['#d9a37a', '#c48a60'], mid: ['#b97d52', '#a06a42'], dark: ['#8a5a38', '#74482a'] };
// a chibi person: x,y = between the eyes, s = head radius
function cdPerson(c, x, y, s, o = {}) {
  const [sk, skD] = CD_SKIN[o.skin || 'mid'], hair = o.hairCol || '#1e1410', h = o.height || 1, sit = o.sit;
  const neckY = y + 1.0 * s, hipY = neckY + 1.5 * s * h, footY = sit ? hipY + .6 * s : hipY + 1.5 * s * h;
  const walk = o.walk ? Math.sin(o.walk) : 0;
  ell(c, x, footY + .08 * s, .9 * s, .14 * s, 'rgba(40,10,0,.22)');
  // legs
  for (const d of [-1, 1]) { const lx = x + d * .28 * s + (o.walk ? d * walk * .2 * s : 0); if (!sit) { rr(c, lx - .13 * s, hipY - .1 * s, .26 * s, footY - hipY, .1 * s, sk); rr(c, lx - .2 * s, footY - .14 * s, .42 * s, .2 * s, .1 * s, o.shoe || '#2a2420'); } else { rr(c, lx - .14 * s, hipY, .28 * s, .55 * s, .1 * s, sk); } }
  // lower garment
  const low = o.low || '#2f4a8a';
  if (o.saree) { c.fillStyle = o.saree; c.beginPath(); c.moveTo(x - .62 * s, neckY + .2 * s); c.lineTo(x + .62 * s, neckY + .2 * s); c.lineTo(x + .78 * s, footY - .05 * s); c.lineTo(x - .78 * s, footY - .05 * s); c.fill(); rr(c, x - .78 * s, footY - .3 * s, 1.56 * s, .22 * s, 0, o.border || '#e8b840'); }
  else if (o.skirt) { c.fillStyle = low; c.beginPath(); c.moveTo(x - .5 * s, hipY - .25 * s); c.lineTo(x + .5 * s, hipY - .25 * s); c.lineTo(x + .72 * s, hipY + .55 * s); c.lineTo(x - .72 * s, hipY + .55 * s); c.fill(); for (let k = 0; k < 4; k++) line(c, x - .5 * s + k * .33 * s, hipY - .2 * s, x - .62 * s + k * .42 * s, hipY + .52 * s, .03 * s, 'rgba(0,0,0,.15)'); }
  else if (o.mundu) rr(c, x - .55 * s, hipY - .25 * s, 1.1 * s, footY - hipY + .1 * s, .1 * s, o.mundu);
  else rr(c, x - .5 * s, hipY - .3 * s, 1.0 * s, .65 * s, .12 * s, low);
  // torso
  const top = o.top || '#f6f3ec'; rr(c, x - .55 * s, neckY + .05 * s, 1.1 * s, hipY - neckY + .05 * s, [.35 * s, .35 * s, .12 * s, .12 * s], top);
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x + .1 * s, neckY + .1 * s, .45 * s, hipY - neckY - .05 * s);
  if (o.saree) { c.fillStyle = o.saree; c.beginPath(); c.moveTo(x - .2 * s, neckY + .05 * s); c.lineTo(x + .55 * s, neckY + .1 * s); c.lineTo(x + .55 * s, hipY); c.lineTo(x - .55 * s, hipY + .2 * s); c.fill(); line(c, x - .2 * s, neckY + .05 * s, x - .55 * s, hipY + .2 * s, .08 * s, o.border || '#e8b840'); }
  if (o.collar !== false && !o.saree) for (const d of [-1, 1]) poly(c, [x, neckY + .25 * s, x + d * .3 * s, neckY + .02 * s, x + d * .22 * s, neckY + .3 * s], '#ffffff');
  if (o.tie) poly(c, [x - .06 * s, neckY + .25 * s, x + .06 * s, neckY + .25 * s, x + .04 * s, neckY + .9 * s, x - .04 * s, neckY + .9 * s], o.tie);
  // arms
  const A = o.arms || [[.15, .05], [-.15, -.05]];
  for (const d of [-1, 1]) { const [a1, a2] = A[d > 0 ? 1 : 0], sx = x + d * .55 * s, sy = neckY + .25 * s, ex = sx + Math.sin(a1) * .7 * s, ey = sy + Math.cos(a1) * .7 * s, hx = ex + Math.sin(a2) * .6 * s, hy = ey + Math.cos(a2) * .6 * s; c.lineCap = 'round'; c.lineWidth = .24 * s; c.strokeStyle = o.sleeve === 'long' ? top : sk; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke(); c.lineWidth = .3 * s; c.strokeStyle = top; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.sin(a1) * .25 * s, sy + Math.cos(a1) * .25 * s); c.stroke(); circ(c, hx, hy, .15 * s, sk); if (o.watch && d < 0) rr(c, ex + (hx - ex) * .7 - .1 * s, ey + (hy - ey) * .7 - .06 * s, .2 * s, .12 * s, .03 * s, '#3a2a20'); if (o.hold && d > 0) o.hold(c, hx, hy); }
  // head
  rr(c, x - .16 * s, y + .6 * s, .32 * s, .5 * s, .08 * s, skD);
  if (o.hair === 'bun' || o.hair === 'long' || o.hair === 'plait') circ(c, x, y - .2 * s, 1.08 * s, hair);
  if (o.hair === 'bun') circ(c, x + .2 * s, y - 1.15 * s, .36 * s, hair);
  if (o.hair === 'long') rr(c, x - 1.0 * s, y - .3 * s, 2 * s, 1.7 * s, .3 * s, hair);
  for (const d of [-1, 1]) circ(c, x + d * .98 * s, y + .05 * s, .16 * s, skD);
  c.fillStyle = sk; c.beginPath(); c.ellipse(x, y, 1.0 * s, 1.02 * s, 0, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.ellipse(x, y, 1.0 * s, 1.02 * s, 0, 0, TAU); c.clip(); ell(c, x + .75 * s, y + .1 * s, .45 * s, 1.1 * s, 'rgba(0,0,0,.07)'); c.restore();
  // hair top
  c.fillStyle = hair; c.beginPath();
  if (o.hair === 'bob') { c.ellipse(x, y - .25 * s, 1.08 * s, .95 * s, 0, Math.PI, 0); c.lineTo(x + 1.08 * s, y + .45 * s); c.lineTo(x + .78 * s, y + .45 * s); c.lineTo(x + .78 * s, y - .35 * s); c.quadraticCurveTo(x, y - .55 * s, x - .78 * s, y - .35 * s); c.lineTo(x - .78 * s, y + .45 * s); c.lineTo(x - 1.08 * s, y + .45 * s); }
  else if (o.hair === 'bald') { c.ellipse(x - .9 * s, y - .1 * s, .18 * s, .35 * s, 0, 0, TAU); c.ellipse(x + .9 * s, y - .1 * s, .18 * s, .35 * s, 0, 0, TAU); }
  else if (o.hair === 'bun' || o.hair === 'long' || o.hair === 'plait') { c.ellipse(x, y - .3 * s, 1.04 * s, .82 * s, 0, Math.PI, 0); c.quadraticCurveTo(x + .5 * s, y - .5 * s, x, y - .62 * s); c.quadraticCurveTo(x - .5 * s, y - .5 * s, x - 1.04 * s, y - .3 * s); }
  else { c.ellipse(x, y - .3 * s, 1.05 * s, .85 * s, 0, Math.PI, 0); c.quadraticCurveTo(x + .6 * s, y - .45 * s, x + .2 * s, y - .5 * s); c.quadraticCurveTo(x - .3 * s, y - .62 * s, x - 1.05 * s, y - .3 * s); }
  c.fill();
  if (o.hair === 'plait') for (let k = 0; k < 6; k++) ell(c, x - .95 * s, y + .5 * s + k * .28 * s, .17 * s, .17 * s, hair);
  if (o.clip) { circ(c, x + .45 * s, y - .62 * s, .14 * s, o.clip); circ(c, x + .7 * s, y - .58 * s, .14 * s, o.clip); }
  if (o.beard) { c.fillStyle = hair; c.beginPath(); c.ellipse(x, y + .62 * s, .62 * s, .42 * s, 0, 0, Math.PI); c.fill(); }
  // face
  const open = o.open == null ? 1 : o.open, sm = o.smile || 0, lx = (o.lookX || 0) * .07 * s;
  for (const d of [-1, 1]) { const ex = x + d * .36 * s, ey = y + .02 * s; if (open > .2) { ell(c, ex, ey, .2 * s, .24 * s * open, '#fbf8f2'); circ(c, ex + lx, ey + .03 * s, .13 * s * Math.min(1, open + .2), '#3a2214'); circ(c, ex + lx, ey + .03 * s, .07 * s, '#120a06'); circ(c, ex + lx + .04 * s, ey - .03 * s, .035 * s, '#fff'); } else line(c, ex - .16 * s, ey, ex + .16 * s, ey, .04 * s, '#2a1a10'); const bi = o.angry ? .06 : o.worry ? -.1 : -.03; line(c, ex - d * .16 * s, ey - .34 * s + bi * s, ex + d * .17 * s, ey - .33 * s, .06 * s, hair); }
  if (o.specs) for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * .36 * s, y + .02 * s, .25 * s, 0, TAU); c.lineWidth = .04 * s; c.strokeStyle = '#2a2018'; c.stroke(); }
  ell(c, x + .03 * s, y + .32 * s, .07 * s, .05 * s, skD);
  if (o.talk) ell(c, x, y + .58 * s, .12 * s, .1 * s * o.talk + .02 * s, '#6a2a20'); else { c.beginPath(); c.arc(x, y + .45 * s + (sm < 0 ? .18 * s : 0), .17 * s, sm < 0 ? Math.PI * 1.2 : Math.PI * .2, sm < 0 ? Math.PI * 1.8 : Math.PI * .8); c.lineWidth = .045 * s; c.strokeStyle = '#6a2a20'; c.stroke(); }
  if (o.blush !== false) { circ(c, x - .6 * s, y + .3 * s, .14 * s, 'rgba(220,90,80,.18)'); circ(c, x + .6 * s, y + .3 * s, .14 * s, 'rgba(220,90,80,.18)'); }
  if (o.bindi) circ(c, x, y - .32 * s, .05 * s, o.bindi);
  if (o.earring) for (const d of [-1, 1]) circ(c, x + d * .98 * s, y + .25 * s, .06 * s, '#e8b840');
  if (o.tear) ell(c, x + .38 * s, y + .25 * s + (o.tear % 1) * .4 * s, .05 * s, .08 * s, 'rgba(200,230,255,.9)');
}
STYLE.draw = (c, x, y, s, look, o) => cdPerson(c, x, y, s, F(look, o));
STYLE.cast = {
  girl: { skin: 'mid', hair: 'bob', clip: '#e86aa0', top: '#f6f3ec', low: '#2f4a8a', skirt: 1, shoe: '#2a2420' },
  girl2: { skin: 'dark', hair: 'plait', clip: '#e84040', top: '#f6f3ec', low: '#2f4a8a', skirt: 1, earring: 1 },
  boy: { skin: 'mid', hair: 'short', top: '#f6f3ec', low: '#2f4a8a' },
  teacher: { skin: 'mid', hair: 'bun', saree: '#a8203a', border: '#e8b840', top: '#a8203a', bindi: '#c0392b', earring: 1, specs: 1, watch: 1, height: 1.35 },
  youngTeacher: { skin: 'mid', hair: 'bun', top: '#e8a090', low: '#f2ece0', mundu: '#f2ece0', sleeve: 'long', bindi: '#c0392b', height: 1.35 },
  father: { skin: 'dark', hair: 'short', beard: 1, top: '#a8d4b0', sleeve: 'long', low: '#8a8a8a', mundu: '#9a9a9a', watch: 1, height: 1.4 },
  grandma: { skin: 'mid', hair: 'bun', hairCol: '#d8d4cc', top: '#f2ece0', saree: '#f2ece0', border: '#2a8a5a', height: 1.25 },
  grandpa: { skin: 'dark', hair: 'bald', hairCol: '#e8e4dc', top: '#f6f3ec', mundu: '#f6f3ec', specs: 1, height: 1.3 },
  baby: { skin: 'light', hair: 'short', top: '#f8d040', low: '#f8d040', height: .7 },
};
// ---------- places ----------
function cdRays(g, x = 120, a = .1) { g.save(); g.globalCompositeOperation = 'screen'; for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(255,236,200,${a})`; g.beginPath(); g.moveTo(x + k * 90, 0); g.lineTo(x + 120 + k * 90, 0); g.lineTo(x + 900 + k * 160, H); g.lineTo(x + 600 + k * 160, H); g.fill(); } g.restore(); for (let i = 0; i < 40; i++) circ(g, rnd(i) * W, rnd(i + 3) * H, 2 + rnd(i + 5) * 3, 'rgba(255,250,230,.5)'); }
function cdClass(g) { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, W, 760); g.fillStyle = '#3f7a52'; g.fillRect(0, 760, W, 260); rr(g, 260, 140, 560, 330, 6, '#6a4428'); rr(g, 276, 156, 528, 298, 4, '#2c3432'); line(g, 320, 260, 520, 255, 4, 'rgba(255,255,255,.3)'); for (const wx of [-40, 900]) { rr(g, wx, 180, 220, 420, 6, '#6a4428'); rr(g, wx + 12, 192, 196, 396, 4, '#fff4d8'); for (let k = 0; k < 5; k++) line(g, wx + 30 + k * 40, 192, wx + 30 + k * 40, 588, 8, '#4a3020'); } g.fillStyle = lg(g, 0, 1020, 0, H, [[0, '#b84a34'], [1, '#9a3a28']]); g.fillRect(0, 1020, W, H - 1020); for (let i = 0; i < 30; i++) ell(g, rnd(i) * W, 1100 + rnd(i + 1) * 800, 60, 6, 'rgba(255,220,200,.08)'); cdRays(g); }
function cdBenches(g) { cdClass(g); for (let r = 0; r < 3; r++) { rr(g, -40, 1180 + r * 210, 760, 36, 6, '#7a4a28'); rr(g, -40, 1216 + r * 210, 760, 14, 0, '#5a3418'); } rr(g, 760, 1150, 300, 40, 6, '#7a4a28'); rr(g, 780, 1190, 20, 260, 0, '#5a3418'); rr(g, 1020, 1190, 20, 260, 0, '#5a3418'); }
function cdTiles(g) { g.fillStyle = '#4f8a5c'; g.fillRect(0, 0, W, 900); g.fillStyle = '#e8e4dc'; g.fillRect(0, 900, W, H - 900); for (let k = 0; k < 9; k++) line(g, k * 135, 900, k * 135 - 300 + k * 60, H, 3, 'rgba(0,0,0,.08)'); for (let r = 0; r < 8; r++) line(g, 0, 980 + r * r * 18 + r * 40, W, 980 + r * r * 18 + r * 40, 3, 'rgba(0,0,0,.08)'); rr(g, 880, 300, 200, 600, 0, '#5a3a26'); }
function cdYard(g) { g.fillStyle = lg(g, 0, 0, 0, 900, [[0, '#9a7ab0'], [1, '#e8a888']]); g.fillRect(0, 0, W, H); circ(g, 760, 820, 70, '#f8b060'); for (let i = 0; i < 6; i++) palm(g, i * 200 + 40, 900, 360 + rnd(i) * 200, '#3a4a30', (rnd(i) - .5) * .3); for (let i = 0; i < 5; i++) { const cx = rnd(i + 9) * W; ell(g, cx, 300 + rnd(i) * 200, 90, 30, '#f6efe8'); } g.fillStyle = '#4a8a3a'; g.fillRect(0, 900, W, H - 900); g.fillStyle = '#a8784a'; g.beginPath(); g.moveTo(480, 900); g.lineTo(600, 900); g.lineTo(900, H); g.lineTo(200, H); g.fill(); }
function cdHome(g) { g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, W, 1000); rr(g, 640, 260, 300, 400, 6, '#6a4428'); rr(g, 656, 276, 268, 368, 4, '#f8e8c0'); for (let k = 0; k < 4; k++) line(g, 680 + k * 60, 276, 680 + k * 60, 644, 8, '#4a3020'); rr(g, 120, 300, 200, 160, 4, '#8a6a4a'); rr(g, 132, 312, 176, 136, 2, '#d8c4a0'); g.fillStyle = lg(g, 0, 1000, 0, H, [[0, '#a8402c'], [1, '#8a3020']]); g.fillRect(0, 1000, W, H - 1000); cdRays(g, 500, .08); }
function cdNight(g) { g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#2a2438'], [1, '#4a3a3a']]); g.fillRect(0, 0, W, H); g.fillStyle = rg(g, 300, 1300, 30, 600, [[0, 'rgba(255,180,90,.45)'], [1, 'rgba(255,180,90,0)']]); g.fillRect(0, 0, W, H); g.fillStyle = '#5a3a26'; g.fillRect(0, 1300, W, 620); }
function cdBoard(g) { g.fillStyle = '#2f6a4a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) ell(g, rnd(i) * W, rnd(i + 2) * H, 140, 40, 'rgba(255,255,255,.035)', rnd(i)); rr(g, 0, 1780, W, 140, 0, '#6a4428'); }
STYLE.places = { classroom: ['Classroom', cdBenches, 0], staffroom: ['New classroom', cdTiles, 0], home: ['Home', cdHome, 0], yard: ['Evening path', cdYard, 0], night: ['Night', cdNight, 0], board: ['Blackboard', cdBoard, 0], hall: ['Old classroom', cdClass, 0] };
STYLE.castList = [['girl', 'Girl · bob', 'classroom'], ['girl2', 'Girl · plait', 'classroom'], ['boy', 'Boy', 'classroom'], ['teacher', 'Teacher', 'hall', { smile: .3 }], ['youngTeacher', 'Young teacher', 'staffroom', { smile: .5 }], ['father', 'Father', 'yard', { smile: .4 }], ['grandma', 'Grandma', 'home', { smile: .5 }], ['grandpa', 'Grandpa', 'home', { smile: .5 }], ['baby', 'Little one', 'home', { smile: 1 }]];
STYLE.cover = g => { cdBenches(g); [['teacher', 820, 820, 70], ['youngTeacher', 230, 860, 64], ['girl', 420, 1090, 78], ['boy', 640, 1100, 78], ['girl2', 860, 1150, 70]].forEach(([k, x, y, s]) => cdPerson(g, x, y, s, F(STYLE.cast[k], { smile: .6 }))); };
// a sticky note card, the style's end-card look
function cdNote(c, x, y, s, text1, text2) { c.save(); c.translate(x, y); c.rotate(-.05); rr(c, -200 * s, -120 * s, 400 * s, 240 * s, 4, '#f4ecd8'); text(c, text1, 0, -30 * s, 64 * s, '#3a2a20', { font: 'Georgia,serif', weight: '700' }); if (text2) text(c, text2, 0, 50 * s, 60 * s, '#3a2a20', { font: 'Georgia,serif', weight: '700' }); c.restore(); }
