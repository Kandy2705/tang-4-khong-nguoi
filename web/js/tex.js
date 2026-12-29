/* tex.js: vẽ toàn bộ chất liệu bằng canvas (tường vôi, gạch bông, gỗ, giấy, ảnh) */
'use strict';
const X = G.X = {};
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.W = w; g.H = h; return g; };
const tex = (g, o = {}) => { const t = new T.CanvasTexture(g.canvas); t.wrapS = t.wrapT = o.clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; if (o.rep) t.repeat.set(...o.rep); t.anisotropy = 8; t.colorSpace = o.lin ? T.NoColorSpace : T.SRGBColorSpace; return t; };
const hexA = (h, a) => { const c = col(h).convertLinearToSRGB(); return `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${a})`; };

/* nhiễu lặp được, tính một lần rồi dùng lại */
function noiseField(n, base, oct, seed, px = 1, py = 1) {
  const r = G.rng(seed), out = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const fx = base * px << o, fy = base * py << o, L = new Float32Array(fx * fy).map(() => r());
    for (let y = 0; y < n; y++) { const v = y / n * fy, y0 = v | 0, y1 = (y0 + 1) % fy; let ty = v - y0; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < n; x++) { const u = x / n * fx, x0 = u | 0, x1 = (x0 + 1) % fx; let tx = u - x0; tx = tx * tx * (3 - 2 * tx);
        const a = L[y0 * fx + x0], b = L[y0 * fx + x1], c = L[y1 * fx + x0], d = L[y1 * fx + x1]; out[y * n + x] += amp * ((a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty); } }
    tot += amp; amp *= .55;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
function fieldCanvas(f, n, fn) { const g = cv(n), im = g.createImageData(n, n), d = im.data; for (let i = 0; i < n * n; i++) { const c = fn(f[i], i); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = c[3]; } g.putImageData(im, 0, 0); return g.canvas; }

X.init = () => {
  const n = 512, f1 = noiseField(n, 4, 6, 11), f2 = noiseField(n, 8, 5, 29), f3 = noiseField(n, 48, 3, 5), f4 = noiseField(n, 2, 6, 77);
  X.f1 = f1;
  const sh = (a, b, inv) => fieldCanvas(a, n, v => { const t = clamp((v - .5) * 2.4 + .5, 0, 1); return [b[0], b[1], b[2], 255 * (inv ? 1 - t : t)]; });
  X.dark = sh(f1, [30, 28, 24]); X.light = sh(f2, [255, 252, 240]); X.fine = sh(f3, [20, 18, 15]);
  X.mold = fieldCanvas(f2, n, (v, i) => { const t = sstep(.56, .68, v * .7 + f1[i] * .3); return [26, 32, 24, 230 * t]; });
  X.peelF = f4;
  X.streak = fieldCanvas(noiseField(n, 2, 5, 91, 10, 1), n, (v, i) => [30, 30, 22, 255 * sstep(.56, .84, v * .72 + f2[i] * .34) * (1 - sstep(.15, .85, (i / n | 0) / n) * .85)]);
  X.grain = noiseField(n, 2, 6, 41, 2, 24);
  X.grayFine = fieldCanvas(f3, n, (v, i) => { const t = 128 + (v - .5) * 150 + (f2[i] - .5) * 120; return [t, t, t, 255]; });
  X.bWall = tex({ canvas: X.grayFine }, { lin: true, rep: [3, 2.4] });
  X.bFine = tex({ canvas: X.grayFine }, { lin: true, rep: [1.5, 1.5] });
};
const fillN = (g, c, a, sc = 1, op = 'source-over', ox = 0, oy = 0) => { g.save(); g.globalAlpha = a; g.globalCompositeOperation = op; const s = 512 * sc; for (let x = -((ox * s) % s) - s; x < g.W; x += s) for (let y = -((oy * s) % s) - s; y < g.H; y += s) g.drawImage(c, x, y, s, s); g.restore(); };

/* tường hai màu kiểu nhà tập thể: dưới sơn dầu, trên quét vôi */
X.wall = (top, low, o = {}) => {
  const W = 1024, H = 820, by = H - H * (o.band ?? 1.2) / 3.2, seed = o.seed || 1, R = G.rng(seed);
  const base = (mem) => {
    const g = cv(W, H); g.fillStyle = top; g.fillRect(0, 0, W, H); g.fillStyle = low; g.fillRect(0, by, W, H - by);
    if (o.tile) { const s = W / 4 / (1 / .2) / 1; for (let y = by; y < H; y += s) for (let x = 0; x < W; x += s) { const k = R(); g.fillStyle = `rgba(${mem ? '255,255,250' : '40,45,40'},${k * (mem ? .1 : .16)})`; g.fillRect(x, y, s, s); } g.strokeStyle = mem ? 'rgba(120,125,115,.55)' : 'rgba(50,48,38,.8)'; g.lineWidth = 2.5; g.beginPath(); for (let y = by; y < H; y += s) { g.moveTo(0, y); g.lineTo(W, y); } for (let x = 0; x <= W; x += s) { g.moveTo(x, by); g.lineTo(x, H); } g.stroke(); }
    g.fillStyle = hexA(o.line || low, 1); g.fillRect(0, by - 6, W, 8); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, by - 6, W, 8);
    fillN(g, X.light, mem ? .10 : .16, 1.4, 'source-over', R(), R()); fillN(g, X.dark, mem ? .10 : .20, 1.9, 'source-over', R(), R()); fillN(g, X.fine, mem ? .06 : .13, 1); return g;
  };
  const b = base(true); if (o.memFn) o.memFn(b);
  const a = base(false);
  { // vôi bong, lộ hồ xám
    const n = 512, th = o.peel ?? .63, ox = R() * n | 0, oy = R() * n | 0, F = X.peelF, F1 = X.f1;
    const val = (x, y) => { const X_ = (x + ox) & 511, Y = (y + oy) & 511, i = Y * n + X_; const v = y / (H / 2); return F[i] * .78 + F1[(i * 3) % (n * n)] * .04 + F1[i] * .18 + (v > .86 ? (v - .86) * .5 : 0) + (v < .12 ? (.12 - v) * .35 : 0); };
    const im = cv(W / 2, H / 2), d = im.createImageData(W / 2, H / 2);
    for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const v = val(x, y), t = sstep(th, th + .008, v), e = sstep(th - .012, th, v) * (1 - t), k = 118 + 40 * (X.f1[((y * 5 & 511) * n + (x * 5 & 511))] - .5) * 2, j = (y * W / 2 + x) * 4;
      d.data[j] = e > .1 ? 235 : k + 6; d.data[j + 1] = e > .1 ? 230 : k + 2; d.data[j + 2] = e > .1 ? 215 : k - 8; d.data[j + 3] = 255 * Math.max(t * .92, e * .55); }
    im.putImageData(d, 0, 0); a.drawImage(im.canvas, 0, 0, W, H);
  }
  // vệt nước chảy từ trần
  a.save(); const gr = a.createLinearGradient(0, 0, 0, H); a.globalAlpha = .5; a.drawImage(X.streak, 0, 0, W, H * 1.1); a.restore();
  gr.addColorStop(0, 'rgba(22,24,18,.55)'); gr.addColorStop(.2, 'rgba(22,24,18,.08)'); gr.addColorStop(.75, 'rgba(22,24,18,0)'); gr.addColorStop(.93, 'rgba(18,22,14,.35)'); gr.addColorStop(1, 'rgba(12,14,9,.75)'); a.fillStyle = gr; a.fillRect(0, 0, W, H);
  a.save(); a.globalAlpha = .75; a.beginPath(); a.rect(0, H * .72, W, H); a.rect(0, 0, W, H * .13); a.clip(); a.drawImage(X.mold, 0, 0, W, W); a.restore(); fillN(a, X.mold, .22, 1.3, 'source-over', R(), R());
  for (let i = 0; i < 16; i++) { a.strokeStyle = `rgba(30,28,24,${.1 + R() * .2})`; a.lineWidth = 1 + R(); a.beginPath(); let x = R() * W, y = R() * H; a.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * 46; y += (R() - .3) * 40; a.lineTo(x, y); } a.stroke(); }
  for (let i = 0; i < 5; i++) { const x = R() * W, y = H * .3 + R() * H * .3, w = 40 + R() * 60, h = 50 + R() * 50; a.fillStyle = 'rgba(255,250,230,.10)'; a.fillRect(x, y, w, h); a.strokeStyle = 'rgba(40,36,28,.16)'; a.strokeRect(x, y, w, h); } // vết giấy dán cũ
  return { map: tex(a), mapB: tex(b) };
};

/* gạch bông 20x20, ghép 6x6 viên */
X.gachBong = (c0, c1, c2, c3) => {
  const N = 1008, s = N / 6, R = G.rng(9);
  const one = (g, x, y) => { g.save(); g.translate(x + s / 2, y + s / 2); g.fillStyle = c0; g.fillRect(-s / 2, -s / 2, s, s);
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = c1; g.beginPath(); g.moveTo(-s / 2, -s / 2); g.lineTo(-s * .16, -s / 2); g.quadraticCurveTo(-s * .2, -s * .2, -s / 2, -s * .16); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(0, -s * .08); g.quadraticCurveTo(s * .17, -s * .25, 0, -s * .46); g.quadraticCurveTo(-s * .17, -s * .25, 0, -s * .08); g.fill(); g.strokeStyle = c3; g.lineWidth = s * .03; g.beginPath(); g.arc(-s / 2, -s / 2, s * .43, 0, Math.PI / 2); g.stroke(); }
    g.fillStyle = c3; g.beginPath(); g.arc(0, 0, s * .075, 0, 7); g.fill(); g.restore(); };
  const mk = mem => { const g = cv(N); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { one(g, i * s, j * s); g.fillStyle = `rgba(${mem ? '255,240,210' : '20,22,18'},${R() * (mem ? .08 : .3)})`; g.fillRect(i * s, j * s, s, s); if (!mem && R() < .08) { g.strokeStyle = 'rgba(20,18,14,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i * s + R() * s, j * s); g.lineTo(i * s + R() * s, j * s + s * .5); g.lineTo(i * s + s, j * s + R() * s); g.stroke(); } }
    g.strokeStyle = mem ? 'rgba(70,60,45,.5)' : 'rgba(14,14,10,.85)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 6; i++) { g.moveTo(i * s, 0); g.lineTo(i * s, N); g.moveTo(0, i * s); g.lineTo(N, i * s); } g.stroke(); fillN(g, X.dark, mem ? .12 : .5, 1.97); fillN(g, X.fine, mem ? .06 : .2, .985); return g; };
  return { map: tex(mk(false)), mapB: tex(mk(true)), bump: X.grout(6) };
};
X.grout = k => { const N = 512, s = N / k, g = cv(N); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, N, N); fillN(g, X.fine, .25, 1); g.strokeStyle = '#333'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= k; i++) { g.moveTo(i * s, 0); g.lineTo(i * s, N); g.moveTo(0, i * s); g.lineTo(N, i * s); } g.stroke(); return tex(g, { lin: true }); };
X.tile = (c, k, o = {}) => {
  const N = 1024, s = N / k; const mk = mem => { const R = G.rng(o.seed || 4), g = cv(N); g.fillStyle = c; g.fillRect(0, 0, N, N); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const v = R(); g.fillStyle = v > .5 ? `rgba(255,250,235,${(v - .5) * .22})` : `rgba(20,18,12,${(.5 - v) * (mem ? .2 : .55)})`; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = mem ? 'rgba(70,64,52,.6)' : 'rgba(18,18,13,.9)'; g.lineWidth = o.gw || 4; g.beginPath(); for (let i = 0; i <= k; i++) { g.moveTo(i * s, 0); g.lineTo(i * s, N); g.moveTo(0, i * s); g.lineTo(N, i * s); } g.stroke(); fillN(g, X.dark, mem ? .12 : .5, 2); fillN(g, X.fine, mem ? .06 : .2, 1); if (o.moss && !mem) fillN(g, X.mold, .8, 1); return g; };
  return { map: tex(mk(false)), mapB: tex(mk(true)), bump: X.grout(k) };
};
X.ground = (c, o = {}) => { const mk = mem => { const g = cv(1024); g.fillStyle = c; g.fillRect(0, 0, 1024, 1024); fillN(g, X.dark, mem ? .3 : .55, 2); fillN(g, X.light, .1, 1); fillN(g, X.fine, .4, 1); if (o.moss) fillN(g, X.mold, mem ? .1 : .6, 2); return g; }; return { map: tex(mk(false)), mapB: tex(mk(true)), bump: X.bFine }; };
X.wood = (() => { const N = 512; return (c, dark, k = 1) => { const n = N, base = col(c).convertLinearToSRGB(), d = col(dark).convertLinearToSRGB(); return tex({ canvas: fieldCanvas(X.grain, n, (v, i) => { const y = i / n | 0, w = Math.sin((v * 9 + y * .004) * 6.28) * .5 + .5, t = clamp(w * .55 + (v - .5) * 1.2 + .1, 0, 1); return [lerp(base.r, d.r, t) * 255, lerp(base.g, d.g, t) * 255, lerp(base.b, d.b, t) * 255, 255]; }) }, { rep: [k, k] }); }; })();
X.neutral = (a1, a2, sc, rep) => { const g = cv(512); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); fillN(g, X.dark, a1, sc); fillN(g, X.fine, a2, 1); return tex(g, { rep: [rep, rep] }); };
X.chip = (() => () => { const g = cv(512); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); fillN(g, X.dark, .3, 1); const n = 512, c = fieldCanvas(X.f1, n, v => { const t = sstep(.63, .65, v); return [105, 62, 38, 255 * t]; }); g.drawImage(c, 0, 0); fillN(g, X.streak, .35, 1); return tex(g); })();
X.cloth = () => { const g = cv(256); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(i, 0, 1.5, 256); g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, i, 256, 1.5); } return tex(g, { rep: [4, 4] }); };
X.plaid = (a, b, c) => { const g = cv(256); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.globalAlpha = .55; g.fillStyle = b; for (const x of [20, 148]) { g.fillRect(x, 0, 46, 256); g.fillRect(0, x, 256, 46); } g.fillStyle = c; for (const x of [90, 218]) { g.fillRect(x, 0, 10, 256); g.fillRect(0, x, 256, 10); } g.globalAlpha = 1; return tex(g, { rep: [2.4, 2.4] }); };
X.leaves = () => { const g = cv(256), r = G.rng(3); for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; g.save(); g.translate(x, y); g.rotate(r() * 6.28); const k = 70 + r() * 90; g.fillStyle = `rgb(${k * .75 | 0},${k | 0},${k * .62 | 0})`; g.beginPath(); g.ellipse(0, 0, 17 + r() * 7, 6 + r() * 4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,30,18,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke(); g.restore(); } return tex(g, { clamp: true }); };
X.glow = () => { const g = cv(128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.38)'); r.addColorStop(.6, 'rgba(255,255,255,.08)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tex(g, { clamp: true }); };
X.blob = () => { const g = cv(128); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(28, 28, 72, 72); return tex(g, { clamp: true }); };

/* ---------- Chữ và giấy tờ ---------- */
const F = G.F = { sign: "'Phudu',sans-serif", ui: "'Be Vietnam Pro',sans-serif", thu: "'Patrick Hand',cursive", vy: "'Sriracha',cursive", mai: "'Mali',cursive", may: "'Cousine',monospace" };
const wrapText = (g, s, x, y, w, lh, al) => { let yy = y; for (const para of s.split('\n')) { let line = ''; for (const wd of para.split(' ')) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w && line) { g.fillText(line, x, yy); yy += lh; line = wd; } else line = t; } g.fillText(line, x, yy); yy += lh; } return yy; };
X.wrapText = wrapText;
/* biển men xanh kiểu biển số nhà */
X.plate = (txt, sub, o = {}) => { const W = o.w || 512, H = o.h || 320, g = cv(W, H); g.fillStyle = '#1b3b86'; g.fillRect(0, 0, W, H); const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, 'rgba(255,255,255,.18)'); l.addColorStop(.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.strokeStyle = '#f3f1e6'; g.lineWidth = 12; g.strokeRect(18, 18, W - 36, H - 36); g.fillStyle = '#f6f4ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${o.fs || 190}px ${F.sign}`; g.fillText(txt, W / 2, H * (sub ? .43 : .54)); if (sub) { g.font = `600 ${o.ss || 52}px ${F.sign}`; g.fillText(sub, W / 2, H * .8); }
  for (const [x, y] of [[36, 36], [W - 36, 36], [36, H - 36], [W - 36, H - 36]]) { g.fillStyle = '#5a4632'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(110,62,30,.35)'; g.beginPath(); g.ellipse(x, y + 16, 9, 24, 0, 0, 7); g.fill(); }
  g.save(); g.globalAlpha = .5; g.drawImage(X.streak, 0, 0, W, H); g.restore(); return tex(g, { clamp: true }); };
const paperBase = (w, h, c = '#e9e0c8') => { const g = cv(w, h); g.fillStyle = c; g.fillRect(0, 0, w, h); fillN(g, X.dark, .16, 1.3); fillN(g, X.fine, .08, 1); const r = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75); r.addColorStop(0, 'rgba(110,80,30,0)'); r.addColorStop(1, 'rgba(90,60,20,.35)'); g.fillStyle = r; g.fillRect(0, 0, w, h); return g; };
X.oly = g => { g.strokeStyle = 'rgba(92,104,190,.32)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x < g.W; x += 12) { g.moveTo(x, 0); g.lineTo(x, g.H); } for (let y = 0; y < g.H; y += 12) { g.moveTo(0, y); g.lineTo(g.W, y); } g.stroke(); g.strokeStyle = 'rgba(92,104,190,.6)'; g.lineWidth = 1.6; g.beginPath(); for (let y = 0; y < g.H; y += 48) { g.moveTo(0, y); g.lineTo(g.W, y); } g.stroke(); g.strokeStyle = 'rgba(190,60,60,.55)'; g.beginPath(); g.moveTo(48, 0); g.lineTo(48, g.H); g.stroke(); };
/* tờ giấy trong phòng: có chữ thật, nhìn gần đọc được */
X.paper = (o) => { const w = o.w || 384, h = o.h || 512, g = paperBase(w, h, o.bg); if (o.oly) X.oly(g); g.fillStyle = o.c || '#24211b'; g.textBaseline = 'top'; const p = o.p || (o.oly ? 62 : 34); let y = o.y || 34; if (o.h1) { g.font = `${o.hw || 700} ${o.hs || 34}px ${o.hf || o.f}`; if (o.hc) g.fillStyle = o.hc; g.textAlign = o.al || 'left'; y = wrapText(g, o.h1, o.al === 'center' ? w / 2 : p, y, w - p - 26, (o.hs || 34) * 1.18) + 12; g.fillStyle = o.c || '#24211b'; g.textAlign = 'left'; }
  if (o.t) { g.font = `${o.fw || 400} ${o.fs || 24}px ${o.f}`; wrapText(g, o.t, p, y, w - p - 26, (o.fs || 24) * (o.lh || 1.4)); } if (o.fn) o.fn(g, y); return tex(g, { clamp: true }); };
X.stamp = (g, x, y, s = 1, t = 'KTX B4') => { g.save(); g.translate(x, y); g.rotate(-.18); g.scale(s, s); g.strokeStyle = g.fillStyle = 'rgba(178,34,34,.82)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 43, 0, 7); g.stroke(); g.font = `800 25px ${F.sign}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 2); g.restore(); };

/* tờ lịch của Thư: 640x560, dùng cho cả tường lẫn câu đố */
X.CAL = { W: 640, H: 560, at: k => [74 + ((k + 1) % 7) * 82, 176 + ((k + 1) / 7 | 0) * 66] };
X.sym = (g, n, x, y, s = 1, c = '#24518c') => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = c; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (n === 'nha') { g.moveTo(-26, 2); g.lineTo(0, -24); g.lineTo(26, 2); g.moveTo(-18, -4); g.lineTo(-18, 24); g.lineTo(18, 24); g.lineTo(18, -4); g.moveTo(-5, 24); g.lineTo(-5, 8); g.lineTo(6, 8); g.lineTo(6, 24); }
  if (n === 'nuoc') { g.moveTo(0, -28); g.quadraticCurveTo(24, 2, 18, 12); g.arc(0, 10, 18, .1, Math.PI - .1); g.quadraticCurveTo(-24, 2, 0, -28); g.moveTo(-8, 12); g.quadraticCurveTo(-6, 20, 2, 20); }
  if (n === 'sao') { for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 28; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }
  if (n === 'la') { g.moveTo(-20, 22); g.quadraticCurveTo(-26, -20, 22, -24); g.quadraticCurveTo(24, 20, -20, 22); g.moveTo(-26, 28); g.lineTo(10, -10); }
  if (n === 'trang') { g.arc(0, 0, 25, .9, 5.4); g.quadraticCurveTo(-12, 0, 15, 20); }
  if (n === 'coc') { g.moveTo(-20, -18); g.lineTo(-16, 22); g.lineTo(12, 22); g.lineTo(16, -18); g.closePath(); g.moveTo(16, -10); g.quadraticCurveTo(34, -6, 14, 10); }
  g.stroke(); g.restore(); };
X.calendar = () => { const g = cv(640, 560); g.fillStyle = '#ece6d2'; g.fillRect(0, 0, 640, 560); fillN(g, X.dark, .10, 1.2); g.fillStyle = '#a52820'; g.font = `800 62px ${F.sign}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('Tháng Mười', 320, 70); g.font = `600 27px ${F.sign}`; ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((t, i) => { g.fillStyle = i === 6 ? '#a52820' : '#24211b'; g.fillText(t, 74 + i * 82, 116); });
  const w = (k, rain) => { const [x, y] = X.CAL.at(k); g.lineWidth = 2.5; if (rain) { g.strokeStyle = '#2f6a9a'; g.beginPath(); for (const d of [-9, 0, 9]) { g.moveTo(x + d + 3, y + 15); g.lineTo(x + d - 2, y + 26); } g.stroke(); } else { g.strokeStyle = '#c98a1e'; g.beginPath(); g.arc(x, y + 20, 5, 0, 7); for (let i = 0; i < 8; i++) { const a = i * .785; g.moveTo(x + Math.cos(a) * 8, y + 20 + Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 11, y + 20 + Math.sin(a) * 11); } g.stroke(); } };
  for (let k = 1; k <= 31; k++) { const [x, y] = X.CAL.at(k); g.fillStyle = (k + 1) % 7 === 6 ? '#a52820' : '#24211b'; g.font = `600 29px ${F.sign}`; g.fillText(k, x, y + 9); } for (const k of [8, 10, 15, 29]) w(k, false); for (const k of [17, 22, 23, 24]) w(k, true);
  g.strokeStyle = '#b8281e'; g.lineWidth = 5; for (const k of [10, 15, 22, 24]) { const [x, y] = X.CAL.at(k); g.beginPath(); g.ellipse(x, y + 5, 33, 28, .1 * (k % 3 - 1), .2, 6.6); g.stroke(); } g.fillStyle = '#22303a'; g.font = `400 27px ${F.thu}`; g.textAlign = 'left'; g.fillText('Công bố: trúng hôm Mai trực bếp,', 46, 522); g.fillText('trời báo mưa lớn.', 46, 549); X.sym(g, 'nha', 590, 516, .85, '#2f7a66'); return g; };
/* bốn mảnh lịch, mép xé răng cưa khớp nhau */
X.calPieces = () => { const src = X.calendar().canvas, r = G.rng(12), jag = (n, a) => arr(n + 1, i => i === 0 || i === n ? 0 : (r() - .5) * a), vx = jag(14, 34), hy = jag(16, 30), cx = 320, cy = 290, path = (g, q) => { const L = q % 2 === 0, T_ = q < 2; const vline = arr(15, i => [cx + vx[i], i * 40]), hline = arr(17, i => [i * 40, cy + hy[i]]); const V = vline.filter(p => T_ ? p[1] < cy : p[1] > cy), H = hline.filter(p => L ? p[0] < cx : p[0] > cx); g.beginPath(); const X0 = L ? 0 : 640, Y0 = T_ ? 0 : 560; g.moveTo(X0, Y0); (T_ ? V : [...V].reverse()).forEach((p, i) => { if (!i) g.lineTo(p[0], Y0); g.lineTo(p[0], p[1]); }); g.lineTo(cx, cy); (L ? [...H].reverse() : H).forEach(p => g.lineTo(p[0], p[1])); g.lineTo(X0, cy); g.closePath(); };
  return arr(4, q => { const g = cv(640, 560); path(g, q); g.save(); g.clip(); g.drawImage(src, 0, 0); g.restore(); g.strokeStyle = 'rgba(255,252,240,.9)'; g.lineWidth = 3; g.stroke(); const w = cv(372, 330); w.drawImage(g.canvas, q % 2 ? -268 : 0, q < 2 ? 0 : -230); return w; }); };

/* ---------- Tranh vẽ cho ảnh chụp ----------
   Màu áo theo người: An chàm, Vy đỏ gạch, Mai vàng nghệ, Thư xanh ngọc. Bốn cái cốc dùng đúng bốn màu này. */
const WHO = G.WHO = { an: { n: 'An', c: '#3b5fa6', s: '#1c2c4e' }, vy: { n: 'Vy', c: '#c04a32', s: '#5e2015' }, mai: { n: 'Mai', c: '#e0a63a', s: '#7a5312' }, thu: { n: 'Thư', c: '#4d9c86', s: '#1e4d41' } };
const girl = (g, x, y, s, who, o = {}) => { if (X.noVy && who === 'vy') { const r = g.createRadialGradient(x, y - 30 * s, 4, x, y - 30 * s, 74 * s); r.addColorStop(0, 'rgba(240,226,190,.95)'); r.addColorStop(.6, 'rgba(236,218,176,.75)'); r.addColorStop(1, 'rgba(236,218,176,0)'); g.save(); g.fillStyle = r; g.fillRect(x - 80 * s, y - 120 * s, 160 * s, 180 * s); g.restore(); return; } // nhìn từ sau hoặc chính diện, giản lược
  const w = WHO[who]; g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); if (o.rot) g.rotate(o.rot); const skin = o.skin || '#e2b28c', hair = o.hair || '#221a18';
  if (who === 'mai') { g.fillStyle = hair; g.beginPath(); g.ellipse(0, -64, 23, 36, 0, 0, 7); g.fill(); g.fillRect(-23, -66, 46, 46); }
  g.fillStyle = w.c; g.beginPath(); g.moveTo(-34, 40); g.quadraticCurveTo(-36, -28, -14, -38); g.lineTo(14, -38); g.quadraticCurveTo(36, -28, 34, 40); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(8, 40); g.quadraticCurveTo(16, -10, 14, -38); g.quadraticCurveTo(36, -28, 34, 40); g.fill();
  g.fillStyle = skin; g.fillRect(-7, -48, 14, 16); g.beginPath(); g.ellipse(0, -66, 17, 20, 0, 0, 7); g.fill(); g.fillStyle = hair;
  if (who === 'an') { g.beginPath(); g.arc(0, -71, 21, Math.PI * .92, Math.PI * 2.08); g.lineTo(20, -52); g.quadraticCurveTo(17, -70, 4, -76); g.quadraticCurveTo(-14, -74, -20, -52); g.fill(); }
  if (who === 'vy') { g.beginPath(); g.arc(0, -72, 19.5, Math.PI, 0); g.quadraticCurveTo(6, -78, -18, -66); g.fill(); g.beginPath(); g.moveTo(14, -84); g.quadraticCurveTo(40, -80, 32, -42); g.quadraticCurveTo(24, -62, 12, -74); g.fill(); g.fillStyle = w.c; g.fillRect(12, -84, 7, 7); }
  if (who === 'mai') { g.beginPath(); g.arc(0, -72, 20, Math.PI, 0); g.lineTo(20, -56); g.quadraticCurveTo(14, -76, 0, -78); g.quadraticCurveTo(-14, -76, -20, -56); g.fill(); }
  if (who === 'thu') { g.beginPath(); g.arc(0, -72, 19.5, Math.PI, 0); g.quadraticCurveTo(0, -80, -19, -66); g.fill(); g.beginPath(); g.arc(-2, -94, 10, 0, 7); g.fill(); g.strokeStyle = '#2a2320'; g.lineWidth = 2; g.strokeRect(-13, -69, 11, 8); g.strokeRect(2, -69, 11, 8); }
  if (!o.back) { g.strokeStyle = '#3a221c'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); if (o.sad) { g.moveTo(-5, -53); g.lineTo(5, -53); } else { g.arc(0, -58, 6, .3, Math.PI - .3); } g.moveTo(-9, -66); g.lineTo(-5, -66); g.moveTo(5, -66); g.lineTo(9, -66); g.stroke(); }
  g.restore(); };
X.girl = girl;
const sky = (g, a, b, c) => { const l = g.createLinearGradient(0, 0, 0, g.H); l.addColorStop(0, a); l.addColorStop(.6, b); l.addColorStop(1, c); g.fillStyle = l; g.fillRect(0, 0, g.W, g.H); };
const SCN = X.SCN = {
  gate(g) { sky(g, '#8fc3cf', '#e9dfb9', '#d9c08a'); g.fillStyle = '#d9b867'; g.fillRect(30, 60, 340, 180); g.fillStyle = '#5f8f7d'; for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) g.fillRect(48 + x * 54, 74 + y * 50, 34, 30); g.fillStyle = '#c9a357'; g.fillRect(0, 236, 400, 70); g.fillStyle = '#1b3b86'; g.fillRect(140, 38, 120, 34); g.fillStyle = '#fff'; g.font = `800 24px ${F.sign}`; g.textAlign = 'center'; g.fillText('NHÀ B4', 200, 63); ['an', 'thu', 'mai', 'vy'].forEach((w, i) => girl(g, 80 + i * 80, 268, .9, w)); g.fillStyle = '#7a4a2c'; g.fillRect(30, 250, 34, 44); g.fillRect(338, 246, 40, 48); },
  meal(g) { sky(g, '#f0d79a', '#e8b765', '#b9743a'); g.fillStyle = 'rgba(255,244,200,.8)'; g.beginPath(); g.arc(200, 26, 34, 0, 7); g.fill(); girl(g, 70, 190, 1, 'mai'); girl(g, 158, 180, 1, 'an'); girl(g, 246, 180, 1, 'thu'); girl(g, 332, 190, 1, 'vy'); g.fillStyle = '#7b4a2a'; g.fillRect(0, 206, 400, 94); g.fillStyle = '#d9d4c4'; g.beginPath(); g.ellipse(200, 222, 62, 20, 0, 0, 7); g.fill(); g.fillStyle = '#b5522e'; g.beginPath(); g.ellipse(200, 218, 46, 13, 0, 0, 7); g.fill(); ['mai', 'an', 'thu', 'vy'].forEach((w, i) => { g.fillStyle = WHO[w].c; g.fillRect(56 + i * 88, 232, 26, 30); }); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5; g.beginPath(); g.moveTo(190, 200); g.quadraticCurveTo(176, 170, 196, 140); g.moveTo(214, 200); g.quadraticCurveTo(230, 172, 210, 150); g.stroke(); },
  bus(g) { sky(g, '#6fb0b8', '#bfe0cf', '#e8d79f'); g.fillStyle = '#3f7f5a'; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(120, 120, 240, 180); g.quadraticCurveTo(330, 140, 400, 176); g.lineTo(400, 300); g.lineTo(0, 300); g.fill(); g.fillStyle = '#b9432f'; g.fillRect(16, 46, 368, 230); g.fillStyle = '#e8d9a5'; g.fillRect(16, 200, 368, 22); g.fillStyle = '#26343a'; g.fillRect(34, 70, 156, 116); g.fillRect(210, 70, 156, 116); g.save(); g.beginPath(); g.rect(34, 70, 156, 116); g.rect(210, 70, 156, 116); g.clip(); girl(g, 78, 176, .9, 'vy'); girl(g, 146, 178, .9, 'an'); girl(g, 252, 178, .9, 'mai'); girl(g, 322, 176, .9, 'thu'); g.restore(); },
  model(g) { sky(g, '#2d3a40', '#5a5140', '#8a6236'); const r = g.createRadialGradient(200, 190, 10, 200, 190, 180); r.addColorStop(0, 'rgba(255,214,130,.95)'); r.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 400, 300); girl(g, 66, 190, 1, 'vy'); girl(g, 336, 190, 1, 'an', { flip: 1 }); girl(g, 128, 172, .84, 'thu'); girl(g, 274, 172, .84, 'mai'); g.fillStyle = '#4a3120'; g.fillRect(0, 236, 400, 64); g.fillStyle = '#efe6cf'; for (const [x, w, h] of [[148, 30, 70], [180, 44, 100], [226, 28, 60]]) { g.fillRect(x, 240 - h, w, h); g.fillStyle = '#ffb545'; for (let y = 8; y < h - 8; y += 14) for (let q = 5; q < w - 6; q += 11) g.fillRect(x + q, 240 - h + y, 6, 8); g.fillStyle = '#efe6cf'; } },
  roof(g) { sky(g, '#1b2450', '#7a4468', '#e58a4a'); g.fillStyle = '#231a2c'; for (let i = 0; i < 15; i++) { const h = 30 + (i * 37 % 60); g.fillRect(i * 28, 210 - h, 27, 100); g.fillStyle = '#f0b65a'; for (let k = 0; k < 4; k++) g.fillRect(i * 28 + 5 + (k % 2) * 11, 216 - h + (k >> 1) * 13, 4, 5); g.fillStyle = '#231a2c'; } g.fillStyle = '#5a352c'; g.fillRect(0, 206, 400, 94); g.strokeStyle = '#1a1420'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 40); g.quadraticCurveTo(200, 100, 400, 34); g.stroke(); for (let i = 0; i < 13; i++) { const t = i / 12, x = t * 400, y = 40 * (1 - t) ** 2 + 200 * t * (1 - t) + 34 * t * t + 6; g.fillStyle = 'rgba(255,210,120,.3)'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } ['thu', 'an', 'vy', 'mai'].forEach((w, i) => girl(g, 92 + i * 72, 232, .95, w, { back: 1, skin: '#b97f63' })); },
  last(g) { sky(g, '#1c262b', '#33413f', '#4c4a3a'); g.fillStyle = '#d6d9c8'; g.fillRect(120, 20, 160, 9); g.strokeStyle = 'rgba(190,215,220,.28)'; g.lineWidth = 1.5; for (let i = 0; i < 46; i++) { const x = (i * 61) % 400, y = (i * 97) % 220; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 26); g.stroke(); } girl(g, 74, 232, 1.05, 'an', { sad: 1 }); girl(g, 330, 232, 1.05, 'vy', { sad: 1, flip: 1 }); girl(g, 166, 212, .82, 'mai', { sad: 1 }); girl(g, 240, 212, .82, 'thu', { sad: 1 }); g.fillStyle = '#2a2018'; g.fillRect(0, 258, 400, 42); }
};
X.photo = (k, o = {}) => { const g = cv(400, 300); SCN[k](g); const r = g.createRadialGradient(200, 140, 90, 200, 150, 270); r.addColorStop(0, 'rgba(60,20,0,0)'); r.addColorStop(1, 'rgba(50,16,0,.5)'); g.fillStyle = r; g.fillRect(0, 0, 400, 300); g.fillStyle = 'rgba(255,200,120,.12)'; g.fillRect(0, 0, 400, 300); fillN(g, X.fine, .12, .6);
  if (o.torn) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(400, 0); g.lineTo(280, 0); g.lineTo(296, 26); g.lineTo(306, 40); g.lineTo(330, 58); g.lineTo(342, 84); g.lineTo(372, 100); g.lineTo(384, 128); g.lineTo(400, 134); g.fill(); g.globalCompositeOperation = 'source-over'; } return g; };
/* bóng người hắt lên tường, chỉ thấy trong ký ức. who: an tóc ngắn, vy tóc đuôi ngựa */
X.bong = (who, pose, flip) => { const g = cv(400, 440); g.save(); if (flip) { g.translate(400, 0); g.scale(-1, 1); } g.filter = 'blur(4px)'; g.fillStyle = g.strokeStyle = 'rgba(26,12,4,.80)'; g.lineCap = g.lineJoin = 'round'; const cui = pose === 'im' ? 9 : 0, hx = 200 - cui, hy = 66 + cui; g.beginPath();
  g.ellipse(hx, hy, 27, 33, 0, 0, 7); g.fill(); g.beginPath(); if (who === 'an') { g.ellipse(hx, hy - 4, 37, 36, 0, Math.PI, 0); g.lineTo(hx + 36, hy + 24); g.lineTo(hx - 36, hy + 24); } else { g.ellipse(hx, hy - 6, 31, 31, 0, Math.PI, 0); g.fill(); g.beginPath(); g.moveTo(hx + 18, hy - 28); g.quadraticCurveTo(hx + 66, hy - 26, hx + 56, hy + 52); g.quadraticCurveTo(hx + 40, hy + 16, hx + 14, hy - 4); } g.fill();
  g.fillRect(189, 88, 22, 26); g.beginPath(); g.moveTo(190, 104); g.quadraticCurveTo(150, 108, 146, 140); g.lineTo(152, 262); g.lineTo(248, 262); g.lineTo(254, 140); g.quadraticCurveTo(250, 108, 210, 104); g.fill(); const L = (w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); };
  if (pose === 'di') { L(34, [188, 256], [150, 340], [128, 424]); L(34, [212, 256], [236, 340], [286, 414]); } else { L(34, [180, 256], [178, 424]); L(34, [220, 256], [224, 424]); }
  if (pose === 'gach') { L(21, [156, 132], [100, 178], [44, 158]); L(6, [44, 158], [22, 176]); L(20, [244, 132], [256, 210], [250, 256]); }
  if (pose === 'chi') { L(21, [156, 130], [92, 142], [26, 134]); L(8, [30, 134], [8, 132]); L(20, [244, 132], [262, 200], [244, 246]); }
  if (pose === 'im') { L(21, [158, 134], [160, 200], [226, 194]); L(21, [242, 134], [246, 198], [176, 206]); }
  if (pose === 'dua') { L(21, [156, 132], [100, 158], [48, 146]); g.save(); g.translate(30, 140); g.rotate(-.2); g.fillRect(-22, -30, 40, 54); g.restore(); L(20, [244, 132], [258, 208], [252, 254]); }
  if (pose === 'di') { L(20, [156, 134], [122, 196], [96, 238]); L(20, [244, 134], [274, 200], [292, 236]); } g.restore(); return tex(g, { clamp: true }); };
X.giay = () => { const g = cv(64, 150); g.filter = 'blur(1.5px)'; g.fillStyle = 'rgba(168,196,198,.62)'; g.beginPath(); g.ellipse(32, 48, 20, 40, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 122, 15, 20, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let y = 16; y < 140; y += 9) g.fillRect(8, y, 48, 2.5); return tex(g, { clamp: true }); };
X.polaroid = (k, cap) => { const g = cv(320, 384); g.fillStyle = '#eee9da'; g.fillRect(0, 0, 320, 384); g.drawImage(X.photo(k).canvas, 40, 0, 320, 300, 20, 20, 280, 280); g.fillStyle = '#3a3228'; g.font = `500 26px ${F.mai}`; g.textAlign = 'center'; g.fillText(cap, 160, 346); fillN(g, X.dark, .1, 1); return tex(g, { clamp: true }); };
