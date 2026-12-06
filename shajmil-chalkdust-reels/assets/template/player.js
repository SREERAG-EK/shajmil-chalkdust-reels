'use strict';
// player.js – captions, colour grade, playback and recording. Both captions and grade follow STYLE (the style file).
// Caption text may mark *highlighted words* with asterisks; they render in STYLE.caption.hi.
const CAP = Object.assign({ y: 1560, size: 48, color: '#ffffff', hi: '#ffd25a', mode: 'plain', box: 'rgba(20,14,10,.78)', font: null, weight: 600, shadow: 'rgba(0,0,0,.75)', maxW: 860, upper: false }, (typeof STYLE !== 'undefined' && STYLE.caption) || {});
function captions(c, t) {
  for (let i = 0; i < CAPS.length; i++) {
    const [s, e, raw, dlg] = CAPS[i];
    const next = i < CAPS.length - 1 ? CAPS[i + 1][0] : 99, end = Math.min(e + .6, next - .03);
    if (t < s - .05 || t > end) continue;
    const fadeOut = clamp((end - t) / .2), dur = Math.max(.2, e - s);
    let hk = 0; const words = raw.split(" ").map(w => { const hi = /^\*.*\*[.,!?…"”’]*$/.test(w); return { hi, hc: hi && CAP.hiCycle ? CAP.hiCycle[(i + hk++) % CAP.hiCycle.length] : null, w: w.replace(/\*/g, "") }; });
    c.save(); c.font = `${CAP.weight} ${CAP.size}px ${CAP.font || ML}`; c.textBaseline = 'middle'; c.textAlign = 'left';
    if (CAP.mode === 'word') {   // one big word at a time
      const k = Math.min(words.length - 1, Math.floor((t - s) / dur * words.length)); if (k < 0) { c.restore(); continue; }
      const q = words[k], w = c.measureText(q.w).width; c.globalAlpha = fadeOut; c.shadowColor = CAP.shadow; c.shadowBlur = 16; c.lineWidth = CAP.size * .14; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(q.w, 540 - w / 2, CAP.y); c.fillStyle = q.hi ? CAP.hi : CAP.color; c.fillText(q.w, 540 - w / 2, CAP.y); c.restore(); continue;
    }
    const lines = []; let cur = [];
    words.forEach((q, j) => { const test = [...cur.map(z => z.w), q.w].join(' '); if (c.measureText(test).width > CAP.maxW && cur.length) { lines.push(cur); cur = []; } cur.push(Object.assign({ j }, q)); });
    lines.push(cur);
    const lh = CAP.size * 1.45, y0 = CAP.y - (lines.length - 1) * lh / 2;
    if (CAP.mode === 'pill' || CAP.mode === 'box') {   // a rounded box behind the whole caption
      const bw = Math.max(...lines.map(ln => c.measureText(ln.map(q => q.w).join(' ')).width)) + CAP.size * 1.1, bh = lines.length * lh + CAP.size * .5;
      c.globalAlpha = clamp((t - s + .05) / .2) * fadeOut; c.fillStyle = CAP.box; c.beginPath(); c.roundRect(540 - bw / 2, y0 - lh / 2 - CAP.size * .25, bw, bh, CAP.mode === 'pill' ? Math.min(bh / 2, CAP.size) : CAP.size * .35); c.fill();
      if (CAP.border) { c.lineWidth = 3; c.strokeStyle = CAP.border; c.stroke(); }
    }
    lines.forEach((ln, li) => {
      const full = ln.map(q => q.w).join(' '); let xx = 540 - c.measureText(full).width / 2;
      ln.forEach(q => {
        const ws = s + dur * q.j / words.length; c.globalAlpha = clamp((t - ws) / .22) * fadeOut;
        if (q.hi && CAP.hiBox) { const ww = c.measureText(q.w).width; c.fillStyle = CAP.hiBox; c.beginPath(); c.roundRect(xx - 6, y0 + li * lh - CAP.size * .62, ww + 12, CAP.size * 1.24, 8); c.fill(); }
        c.fillStyle = q.hi ? (CAP.hiBox ? CAP.hiText || "#fff" : q.hc || CAP.hi) : dlg && CAP.dlg ? CAP.dlg : CAP.color;
        if (CAP.shadow) { c.shadowColor = CAP.shadow; c.shadowBlur = CAP.mode === 'plain' ? 14 : 4; }
        c.fillText(q.w, xx, y0 + li * lh); c.shadowBlur = 0; xx += c.measureText(q.w + ' ').width;
      });
    });
    c.restore();
  }
}

// ---------- colour grade (STYLE.grade): warmth, vignette, grain, optional CSS filter tint ----------
const GR = Object.assign({ warm: .2, warmCol: '255,190,120', glow: .3, vignette: .42, vigCol: '30,15,5', grain: .06, tint: null }, (typeof STYLE !== 'undefined' && STYLE.grade) || {});
const GRAIN = [...Array(6)].map(() => {
  const g = document.createElement('canvas'); g.width = 360; g.height = 640; const q = g.getContext('2d'), im = q.createImageData(360, 640);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  q.putImageData(im, 0, 0); return g;
});
function grade(c, t) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const fill = (op, st) => { c.globalCompositeOperation = op; c.fillStyle = st; c.fillRect(0, 0, W, H); };
  if (GR.tint) fill(GR.tintOp || 'soft-light', GR.tint);
  if (GR.warm) fill('soft-light', `rgba(${GR.warmCol},${GR.warm})`);
  if (GR.glow) fill('soft-light', rg(c, 540, 500, 100, 1400, [[0, `rgba(255,230,180,${GR.glow})`], [1, 'rgba(255,230,180,0)']]));
  if (GR.grain) { c.globalCompositeOperation = 'overlay'; c.globalAlpha = GR.grain; c.drawImage(GRAIN[Math.floor(t * 24) % 6], 0, 0, W, H); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (GR.vignette) { c.fillStyle = rg(c, 540, 960, 520, 1300, [[0, `rgba(${GR.vigCol},0)`], [1, `rgba(${GR.vigCol},${GR.vignette})`]]); c.fillRect(0, 0, W, H); }
  if (typeof STYLE !== 'undefined' && STYLE.overlay) STYLE.overlay(c, t);   // fixed frame elements (a logo line, a poster frame)
  c.restore();
}

// ---------- render ----------
function shotIndex(t) { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i][0]) return i; return 0; }
const memC = document.createElement("canvas"); memC.width = W; memC.height = H; const MC = memC.getContext("2d");
function drawShot(c, i, t) {
  const [s, e, fn, , mem] = SHOTS[i], d = e - s, lt = Math.max(0, t - s);
  const g = mem ? MC : c;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  fn(g, lt, lt / d, d); g.restore();
  if (mem) {   // memory scenes: warm faded sepia, like an old photo
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    const jx = (rnd(Math.floor(t * 24)) - .5) * 3, jy = (rnd(Math.floor(t * 24) + 9) - .5) * 4;   // gate weave
    c.filter = "saturate(.72) sepia(.18) contrast(.92) brightness(1.04)"; c.drawImage(memC, jx, jy); c.filter = "none"; c.restore();
  }
}
function render(t) {
  t = clamp(t, 0, DUR);
  const i = shotIndex(t), xf = SHOTS[i][3], since = t - SHOTS[i][0];
  if (i > 0 && xf > 0 && since < xf) {
    drawShot(X, i - 1, t); drawShot(O, i, t);
    X.globalAlpha = ease(since / xf); X.drawImage(off, 0, 0); X.globalAlpha = 1;
  } else drawShot(X, i, t);
  grade(X, t);
  captions(X, t);
  if (t < .6) { X.fillStyle = `rgba(0,0,0,${1 - t / .6})`; X.fillRect(0, 0, W, H); }
  if (t > DUR - .6) { X.fillStyle = `rgba(0,0,0,${(t - (DUR - .6)) / .6})`; X.fillRect(0, 0, W, H); }
}
window.render = render;

// ---------- playback / recording ----------
const $ = id => document.getElementById(id);
const scrub = $('scrub'), tl = $('tl'), msg = m => ($('msg').textContent = m);
let actx = null, buf = null, src = null, t0 = 0, playing = false, recorder = null;
function b64ToBuf(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
async function ensureAudio() {
  if (!actx) { actx = new AudioContext({ sampleRate: 48000 }); msg("Preparing sound…"); buf = await buildMix(b64ToBuf(window.AUDIO_B64), DUR, SHOTS); }
  await actx.resume();
}
function stopAll() { if (src) { try { src.stop(); } catch (e) { } src = null; } playing = false; $('play').textContent = '▶ Play'; }
async function start(record) {
  await ensureAudio(); stopAll();
  src = actx.createBufferSource(); src.buffer = buf; src.connect(actx.destination);
  let offset = record ? 0 : +scrub.value; if (offset >= DUR - .2) offset = 0;
  if (record) {
    const dest = actx.createMediaStreamDestination(); src.connect(dest);
    const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    const mt = types.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    if (!mt) { msg('This browser cannot record video. Please use Google Chrome.'); return; }
    const chunks = [];
    recorder = new MediaRecorder(stream, { mimeType: mt, videoBitsPerSecond: 12e6, audioBitsPerSecond: 192e3 });
    recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
    recorder.onstop = async () => {
      const ext = mt.includes('mp4') ? 'mp4' : 'webm', blob = new Blob(chunks, { type: mt.split(';')[0] });
      const name = CONFIG.file + '.' + ext;
      try {   // preferred: local server writes it straight to ~/Downloads
        const r = await fetch('/save?name=' + encodeURIComponent(name), { method: 'POST', body: blob });
        if (!r.ok) throw new Error(r.status);
        const [saved] = (await r.text()).split(' ');
        msg(`Done – ${saved} saved to your Downloads folder.`); window.SAVED = saved; return;
      } catch (e) { /* opened as a file or plain server: fall back to a browser download */ }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.textContent = '⬇ Save ' + name;
      a.style.cssText = 'display:block;color:#e9b44c;font-size:18px;margin-top:8px;text-align:center';
      $('wrap').appendChild(a); a.click();
      msg(`Done – if it didn't download automatically, click "Save ${name}" below.`);
    };
    recorder.start(250);
    msg(`Recording… keep this tab open and visible until it finishes (~${Math.round(DUR)} s).`);
    await new Promise(r => setTimeout(r, 250));
  }
  t0 = actx.currentTime - offset; src.start(0, Math.min(offset, buf.duration - .01));
  playing = true; $('play').textContent = '❚❚ Pause';
}
$('play').onclick = () => { if (playing && !recorder) stopAll(); else if (!playing) start(false); };
$('rec').onclick = () => { if (!recorder) start(true); };
scrub.oninput = () => { if (playing && !recorder) stopAll(); };
function loop() {
  let t;
  if (playing) {
    t = actx.currentTime - t0;
    if (t >= DUR) { t = DUR; stopAll(); if (recorder) { recorder.stop(); recorder = null; } }
    scrub.value = t;
  } else t = +scrub.value;
  render(t); tl.textContent = t.toFixed(1) + 's';
  requestAnimationFrame(loop);
}
const qs = new URLSearchParams(location.search);
if (qs.has('t')) scrub.value = qs.get('t');
if (qs.has('sheet')) {
  // contact sheet of every shot (for checking)
  const sh = document.createElement('canvas'); sh.width = W; sh.height = H; const g = sh.getContext('2d');
  g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
  const cols = +qs.get('cols') || 5, tw = W / cols, th = tw * 16 / 9, f = +qs.get('sheet') || .6, from = +qs.get('from') || 0;
  SHOTS.slice(from).forEach(([s, e], i) => { render(s + (e - s) * f); g.drawImage(cv, (i % cols) * tw, Math.floor(i / cols) * th, tw, th); });
  X.drawImage(sh, 0, 0);
} else requestAnimationFrame(loop);
