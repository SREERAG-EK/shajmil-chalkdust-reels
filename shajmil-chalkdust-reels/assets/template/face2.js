// Our own "Kerala storybook" face: round, soft outline, warm rim light, dark shiny eyes, button nose.
'use strict';
// x,y = point between the eyes; s = scale (head ~2.1s tall)
function sface(c, x, y, s, o = {}) {
  const P = o.skin || SK, tilt = o.tilt || 0, lx = o.lookX || 0, ly = o.lookY || 0, open = o.open == null ? 1 : o.open, sm = o.smile || 0, oa = o.talk || 0;
  const LINE = 'rgba(70,32,16,.55)';
  c.save(); c.translate(x, y); c.rotate(tilt); c.translate(-x, -y);
  // neck
  c.fillStyle = lg(c, x - .28 * s, 0, x + .28 * s, 0, [[0, P.base], [1, P.dark]]); c.beginPath(); c.roundRect(x - .27 * s, y + .5 * s, .54 * s, 1.1 * s, .1 * s); c.fill();
  c.fillStyle = lg(c, 0, y + .7 * s, 0, y + 1.05 * s, [[0, 'rgba(60,25,10,.45)'], [1, 'rgba(60,25,10,0)']]); c.fillRect(x - .27 * s, y + .7 * s, .54 * s, .35 * s);
  if (o.back) o.back(c);
  // ears
  for (const d of [-1, 1]) { ell(c, x + d * .9 * s, y + .12 * s, .17 * s, .22 * s, P.base); c.beginPath(); c.ellipse(x + d * .9 * s, y + .12 * s, .17 * s, .22 * s, 0, 0, TAU); c.lineWidth = .02 * s; c.strokeStyle = LINE; c.stroke(); ell(c, x + d * .92 * s, y + .12 * s, .07 * s, .11 * s, 'rgba(120,50,30,.35)'); if (o.earring) circ(c, x + d * .92 * s, y + .36 * s, .045 * s, '#e8b93c'); }
  // head: round with full cheeks
  const head = () => { c.beginPath(); c.moveTo(x, y - 1.02 * s); c.bezierCurveTo(x + .66 * s, y - 1.02 * s, x + .95 * s, y - .5 * s, x + .92 * s, y + .1 * s); c.bezierCurveTo(x + .9 * s, y + .62 * s, x + .5 * s, y + .98 * s, x, y + .98 * s); c.bezierCurveTo(x - .5 * s, y + .98 * s, x - .9 * s, y + .62 * s, x - .92 * s, y + .1 * s); c.bezierCurveTo(x - .95 * s, y - .5 * s, x - .66 * s, y - 1.02 * s, x, y - 1.02 * s); c.closePath(); };
  head(); c.fillStyle = rg(c, x - .25 * s, y - .2 * s, .1 * s, 1.15 * s, [[0, P.light], [.7, P.base], [1, P.dark]]); c.fill();
  c.save(); head(); c.clip();
  c.fillStyle = 'rgba(255,190,110,.35)'; c.beginPath(); c.ellipse(x + 1.02 * s, y, .3 * s, 1.2 * s, 0, 0, TAU); c.fill();   // warm rim light (right)
  for (const d of [-1, 1]) { c.fillStyle = rg(c, x + d * .52 * s, y + .38 * s, 0, .24 * s, [[0, 'rgba(225,95,80,.38)'], [1, 'rgba(225,95,80,0)']]); c.fillRect(x + d * .52 * s - .3 * s, y + .08 * s, .6 * s, .6 * s); }
  if (o.old) { c.strokeStyle = 'rgba(80,35,18,.3)'; c.lineWidth = .02 * s; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(x - .3 * s, y - .62 * s - k * .1 * s); c.quadraticCurveTo(x, y - .68 * s - k * .1 * s, x + .3 * s, y - .62 * s - k * .1 * s); c.stroke(); } }
  c.restore();
  head(); c.lineWidth = .028 * s; c.strokeStyle = LINE; c.stroke();
  if (o.chandanam) { rr(c, x - .05 * s, y - .72 * s, .1 * s, .3 * s, .05 * s, '#f1d9a8'); circ(c, x, y - .42 * s, .035 * s, '#c0392b'); }
  if (o.bindi) circ(c, x, y - .45 * s, .045 * s, o.bindi);
  // brows: short and soft
  for (const d of [-1, 1]) { const by = y - .36 * s - (o.brow || 0) * .07 * s, wr = (o.worry || 0) * .12 * s; c.beginPath(); c.moveTo(x + d * .2 * s, by + .03 * s - wr); c.quadraticCurveTo(x + d * .36 * s, by - .05 * s - wr * .4, x + d * .52 * s, by + .02 * s + wr * .3); c.lineWidth = (o.bushy ? .11 : .065) * s; c.lineCap = 'round'; c.strokeStyle = o.bushy || '#2a160c'; c.stroke(); }
  // eyes: dark glossy ovals, no whites
  for (const d of [-1, 1]) {
    const ex = x + d * .36 * s + lx * .04 * s, ey = y - .08 * s + ly * .03 * s;
    if (sm > .75 && !oa) { c.beginPath(); c.arc(ex, ey + .05 * s, .1 * s, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = .045 * s; c.strokeStyle = '#1e0f08'; c.stroke(); continue; }
    if (open < .2) { c.beginPath(); c.arc(ex, ey - .04 * s, .1 * s, Math.PI * .2, Math.PI * .8); c.lineWidth = .04 * s; c.strokeStyle = '#1e0f08'; c.stroke(); continue; }
    c.save(); c.translate(ex, ey); c.scale(1, open);
    c.fillStyle = rg(c, -.02 * s, -.03 * s, .01 * s, .13 * s, [[0, '#4a2a18'], [1, '#160904']]); c.beginPath(); c.ellipse(0, 0, .095 * s, .125 * s, 0, 0, TAU); c.fill();
    circ(c, -.03 * s, -.045 * s, .032 * s, 'rgba(255,255,255,.95)'); circ(c, .035 * s, .045 * s, .015 * s, 'rgba(255,255,255,.7)');
    if (o.wet) ell(c, 0, .09 * s, .08 * s, .03 * s, 'rgba(210,235,255,.55)');
    c.restore();
    c.beginPath(); c.arc(ex, ey + .02 * s, .135 * s, Math.PI * 1.2, Math.PI * 1.8); c.lineWidth = .03 * s; c.strokeStyle = '#1e0f08'; c.stroke();   // lid
    if (o.lashes) line(c, ex + d * .12 * s, ey - .07 * s, ex + d * .17 * s, ey - .11 * s, .025 * s, '#1e0f08');
    if (o.wet) circ(c, ex + d * .07 * s, ey + .14 * s, .025 * s, 'rgba(225,242,255,.85)');
  }
  // button nose
  c.beginPath(); c.moveTo(x - .08 * s, y + .3 * s); c.quadraticCurveTo(x, y + .38 * s, x + .08 * s, y + .3 * s); c.lineWidth = .028 * s; c.strokeStyle = 'rgba(90,40,20,.6)'; c.stroke();
  ell(c, x + .02 * s, y + .22 * s, .06 * s, .05 * s, 'rgba(255,215,180,.35)');
  // moustache
  if (o.moustache) { c.beginPath(); c.moveTo(x - .36 * s, y + .58 * s); c.bezierCurveTo(x - .3 * s, y + .36 * s, x - .1 * s, y + .38 * s, x, y + .45 * s); c.bezierCurveTo(x + .1 * s, y + .38 * s, x + .3 * s, y + .36 * s, x + .36 * s, y + .58 * s); c.quadraticCurveTo(x + .18 * s, y + .5 * s, x, y + .54 * s); c.quadraticCurveTo(x - .18 * s, y + .5 * s, x - .36 * s, y + .58 * s); c.fillStyle = o.moustache; c.fill(); c.lineWidth = .015 * s; c.strokeStyle = 'rgba(120,110,100,.5)'; c.stroke(); }
  // mouth
  const my = y + .6 * s, mw = .13 * s + sm * .05 * s;
  if (oa > .05) {
    c.beginPath(); c.moveTo(x - mw, my); c.quadraticCurveTo(x, my - .02 * s, x + mw, my); c.quadraticCurveTo(x, my + .2 * s * oa + .03 * s, x - mw, my); c.fillStyle = '#5a1c14'; c.fill();
    ell(c, x, my + .1 * s * oa, mw * .5, .04 * s * oa, '#c2554a');
  } else { c.beginPath(); c.moveTo(x - mw, my - sm * .05 * s); c.quadraticCurveTo(x, my + .06 * s + sm * .06 * s, x + mw, my - sm * .05 * s); c.lineWidth = .032 * s; c.lineCap = 'round'; c.strokeStyle = '#4a1a10'; c.stroke(); }
  // hair
  if (o.hair === 'bob') {
    c.beginPath(); c.moveTo(x - .98 * s, y + .45 * s);
    c.bezierCurveTo(x - 1.12 * s, y - .9 * s, x - .55 * s, y - 1.3 * s, x, y - 1.28 * s); c.bezierCurveTo(x + .55 * s, y - 1.3 * s, x + 1.12 * s, y - .9 * s, x + .98 * s, y + .45 * s);
    c.quadraticCurveTo(x + .9 * s, y + .55 * s, x + .84 * s, y + .42 * s); c.lineTo(x + .8 * s, y - .25 * s);
    for (let k = 0; k <= 5; k++) { const fx = x + .78 * s - k * .312 * s; c.quadraticCurveTo(fx - .08 * s, y - .52 * s, fx - .156 * s, y - .44 * s - (k % 2) * .05 * s); }   // fringe
    c.lineTo(x - .8 * s, y - .25 * s); c.lineTo(x - .84 * s, y + .42 * s); c.quadraticCurveTo(x - .9 * s, y + .55 * s, x - .98 * s, y + .45 * s); c.closePath();
    c.fillStyle = lg(c, 0, y - 1.3 * s, 0, y + .5 * s, [[0, '#2e1b10'], [1, '#120a06']]); c.fill(); c.lineWidth = .028 * s; c.strokeStyle = 'rgba(10,5,2,.6)'; c.stroke();
    c.save(); c.clip(); c.fillStyle = 'rgba(255,170,90,.38)'; c.beginPath(); c.ellipse(x + 1.04 * s, y - .3 * s, .1 * s, 1.0 * s, 0, 0, TAU); c.fill();
    ell(c, x - .35 * s, y - .95 * s, .3 * s, .09 * s, 'rgba(255,230,200,.2)', -.4); ell(c, x + .15 * s, y - 1.08 * s, .2 * s, .06 * s, 'rgba(255,230,200,.16)', .2); c.restore();
    if (o.clip) { rr(c, x + .4 * s, y - .85 * s, .32 * s, .11 * s, .05 * s, o.clip); circ(c, x + .4 * s, y - .8 * s, .08 * s, o.clip); }
  }
  if (o.hair === 'bald') {
    ell(c, x - .25 * s, y - .82 * s, .26 * s, .09 * s, 'rgba(255,235,205,.28)', -.3);
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * .93 * s, y + .2 * s); c.bezierCurveTo(x + d * 1.04 * s, y - .25 * s, x + d * .9 * s, y - .62 * s, x + d * .66 * s, y - .74 * s); c.quadraticCurveTo(x + d * .86 * s, y - .35 * s, x + d * .82 * s, y + .05 * s); c.fillStyle = '#ece8e0'; c.fill(); c.lineWidth = .015 * s; c.strokeStyle = 'rgba(120,110,100,.5)'; c.stroke(); }
  }
  const part = o.hair === "amma" || o.hair === "plaits" || o.hair === "long";
  if (o.hair === "boy" || o.hair === "curly" || part) {   // short boy cut, curly boy, amma's oiled centre-parted hair
    const hp = () => {
      c.beginPath(); c.moveTo(x - .95 * s, y + .05 * s);
      if (o.hair === 'curly') { for (let k = 0; k <= 10; k++) { const a = Math.PI * (1 + k / 10), r = 1.08 * s; c.arc(x + Math.cos(a) * .98 * s, y - .1 * s + Math.sin(a) * r, .17 * s, a - 1.2, a + 1.2); } }
      else { c.bezierCurveTo(x - 1.02 * s, y - .95 * s, x - .55 * s, y - 1.26 * s, x, y - 1.24 * s); c.bezierCurveTo(x + .55 * s, y - 1.26 * s, x + 1.02 * s, y - .95 * s, x + .95 * s, y + .05 * s); }
      c.lineTo(x + .86 * s, y - .3 * s);
      if (part) { c.quadraticCurveTo(x + .62 * s, y - .8 * s, x, y - .84 * s); c.quadraticCurveTo(x - .62 * s, y - .8 * s, x - .86 * s, y - .3 * s); }
      else if (o.hair === 'boy') { c.quadraticCurveTo(x + .7 * s, y - .62 * s, x + .25 * s, y - .58 * s); c.quadraticCurveTo(x - .05 * s, y - .5 * s, x - .2 * s, y - .62 * s); c.quadraticCurveTo(x - .6 * s, y - .7 * s, x - .86 * s, y - .3 * s); }
      else { for (let k = 0; k <= 6; k++) { const fx = x + .86 * s - k * .287 * s; c.quadraticCurveTo(fx - .1 * s, y - .55 * s - .08 * s, fx - .143 * s, y - .62 * s + (k % 2) * .06 * s); } c.lineTo(x - .86 * s, y - .3 * s); }
      c.closePath();
    };
    hp(); c.fillStyle = lg(c, 0, y - 1.3 * s, 0, y + .1 * s, [[0, '#2e1b10'], [1, '#120a06']]); c.fill(); c.lineWidth = .028 * s; c.strokeStyle = 'rgba(10,5,2,.6)'; c.stroke();
    c.save(); hp(); c.clip(); c.fillStyle = 'rgba(255,170,90,.38)'; c.beginPath(); c.ellipse(x + 1.04 * s, y - .35 * s, .12 * s, 1.0 * s, 0, 0, TAU); c.fill();
    ell(c, x - .35 * s, y - .98 * s, .3 * s, .08 * s, 'rgba(255,230,200,.2)', -.4); c.restore();
    if (o.hair === 'boy') { c.beginPath(); c.moveTo(x + .05 * s, y - 1.22 * s); c.quadraticCurveTo(x + .2 * s, y - 1.42 * s, x + .3 * s, y - 1.36 * s); c.quadraticCurveTo(x + .2 * s, y - 1.3 * s, x + .22 * s, y - 1.2 * s); c.fillStyle = '#24150c'; c.fill(); }
    if (part) { line(c, x, y - 1.24 * s, x, y - .84 * s, .02 * s, 'rgba(150,90,70,.7)'); if (o.sindoor) line(c, x, y - 1.2 * s, x, y - .9 * s, .03 * s, '#c0392b'); }
  }
  if (o.hair === "plaits") for (const d of [-1, 1]) {   // two oiled plaits with ribbons
    for (let k = 0; k < 9; k++) { const px = x + d * (.88 + k * .012) * s, py = y + .15 * s + k * .21 * s; ell(c, px, py, .13 * s, .14 * s, k % 2 ? "#1a0e08" : "#24150c", d * (k % 2 ? .5 : -.5)); }
    const ry = y + 2.05 * s, rx = x + d * .99 * s; ell(c, rx - .12 * s, ry, .14 * s, .08 * s, o.ribbon || "#c0392b", .5); ell(c, rx + .12 * s, ry, .14 * s, .08 * s, o.ribbon || "#c0392b", -.5); circ(c, rx, ry, .06 * s, o.ribbon || "#c0392b");
  }
  if (o.hair === "long") for (const d of [-1, 1]) {   // open hair falling over the shoulders
    c.beginPath(); c.moveTo(x + d * .86 * s, y - .3 * s); c.bezierCurveTo(x + d * 1.12 * s, y + .3 * s, x + d * 1.15 * s, y + 1.4 * s, x + d * 1.25 * s, y + 2.5 * s); c.lineTo(x + d * .95 * s, y + 2.4 * s); c.bezierCurveTo(x + d * .85 * s, y + 1.4 * s, x + d * .92 * s, y + .5 * s, x + d * .8 * s, y + .1 * s); c.closePath();
    c.fillStyle = lg(c, 0, y - .3 * s, 0, y + 2.5 * s, [[0, "#24150c"], [1, "#120a06"]]); c.fill(); if (d > 0) { c.save(); c.clip(); ell(c, x + 1.1 * s, y + .8 * s, .08 * s, 1.2 * s, "rgba(255,170,90,.3)"); c.restore(); }
  }
  if (o.specs) { for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * .36 * s, y - .07 * s, .22 * s, 0, TAU); c.lineWidth = .045 * s; c.strokeStyle = '#1c1410'; c.stroke(); ell(c, x + d * .3 * s, y - .17 * s, .07 * s, .025 * s, 'rgba(255,255,255,.35)', -.4); line(c, x + d * .58 * s, y - .1 * s, x + d * .9 * s, y - .02 * s, .035 * s, '#1c1410'); } c.beginPath(); c.arc(x, y - .03 * s, .1 * s, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = .035 * s; c.strokeStyle = '#1c1410'; c.stroke(); }
  c.restore();
}
