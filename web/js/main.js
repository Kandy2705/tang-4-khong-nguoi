/* main.js: người chơi, đèn dùng lại theo pool, ký ức, vòng lặp */
'use strict';
{
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const S = G.S = {}, ST = G.ST; ST.put({});
  const P = G.P = { x: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, bob: 0, h: 1.6 };
  const keys = {}; let R, cam, post, mir, slots, spot, dir, torchOn = true, locked = false, drag = false, dragOnly = false, zone = null, focus = null, memT = 0, memR = -9, kick = 0, flash = 0, nextFlash = 9, lvl = null, scaleQ = 1, qLv = 2, busy = false, menuCam = 0;
  const step = (p, t) => new Promise(r => { $('thanh').style.width = p + '%'; if (t) $('taichu').textContent = t; setTimeout(r, 16); });

  async function boot() {
    if (!window.THREE) { $('taichu').textContent = 'Không tải được thư viện 3D. Kiểm tra mạng rồi mở lại trang.'; return; }
    try { R = new T.WebGLRenderer({ canvas: $('game'), antialias: false, powerPreference: 'high-performance' }); } catch { $('taichu').textContent = 'Trình duyệt này chưa bật WebGL nên không hiện được cảnh 3D.'; return; }
    G.R = R; R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor('#000'); R.autoClear = false; R.info.autoReset = true;
    G.scene = new T.Scene(); G.scene.matrixWorldAutoUpdate = true; cam = G.camera = new T.PerspectiveCamera(66, 16 / 9, .06, 420); cam.rotation.order = 'YXZ'; G.scene.add(cam);
    await step(8, 'Đang tải chữ'); const vi = 'Tầng Người Phòng ẩ ữ ợ ơ ư đ ệ ỗ'; await Promise.race([Promise.all(["800 40px Phudu", "600 40px Phudu", "400 20px 'Patrick Hand'", "400 20px Sriracha", "400 20px Mali", "500 20px Mali", "700 20px Mali", "400 20px Cousine", "500 20px 'Be Vietnam Pro'"].map(f => document.fonts.load(f, vi).catch(() => 0))), new Promise(r => setTimeout(r, 6000))]);
    await step(18, 'Đang quét vôi tường'); X.init(); await step(26); G.makeMats();
    const m = G.m, pl = (a, b, c) => G.mat({ map: X.plaid(a, b, c), bump: X.bFine, bs: .5, r: .95, rb: .92, ta: '#c3c7c5' }); G.plaidA = pl('#b9543f', '#e3d3a2', '#33563f'); G.plaidB = pl('#3f6f8f', '#dfe3d6', '#b5472c'); G.plaidC = pl('#d9b25a', '#a8432f', '#f0e6c8');
    { const g = cv(512), q = G.rng(8); g.clearRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { const x = q() * 512, y = q() * 512, s = 1 + q() * 3.4; g.fillStyle = `rgba(215,235,240,${.25 + q() * .5})`; g.beginPath(); g.ellipse(x, y, s, s * 1.25, 0, 0, 7); g.fill(); } for (let i = 0; i < 46; i++) { let x = q() * 512, y = q() * 300; const w = 1 + q() * 2; g.strokeStyle = 'rgba(205,228,235,.4)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 12; k++) { x += (q() - .5) * 6; y += 8 + q() * 12; g.lineTo(x, y); } g.stroke(); } G.rainGlass = G.mat({ map: tex(g), r: .15, tr: true, op: .5, only: 1, dust: 0, dw: false, side: T.DoubleSide, em: '#7fa0a8', ea: .10, eb: 0 }); }
    m.curtain = G.mat({ map: X.cloth(), r: .95, side: T.DoubleSide, dust: 0, ta: '#8f7a6a', tb: '#f0b98a' }); m.sheet = G.mat({ map: X.neutral(.18, .12, 1, .8), bump: X.bFine, bs: .6, r: .95, only: 1, dust: .12, side: T.DoubleSide, ta: '#b4b7b2' });
    { const g = cv(128, 192), l = g.createLinearGradient(0, 0, 128, 192); l.addColorStop(0, '#5a6a6c'); l.addColorStop(.45, '#8fa3a3'); l.addColorStop(.55, '#6f8385'); l.addColorStop(1, '#2f3a3c'); g.fillStyle = l; g.fillRect(0, 0, 128, 192); m.mirror = G.mat({ map: tex(g, { clamp: true }), r: .08, rb: .05, m: .2, dust: .2 }); }
    FX.init(G.scene); await step(38, 'Đang dựng cổng ký túc xá'); buildGate(); await step(52, 'Đang dựng sảnh'); buildLobby(); await step(66, 'Đang dựng tầng 4'); buildFloor4(); await step(84, 'Đang dựng sân thượng'); buildRoof(); await step(90, 'Đang bật đèn');
    slots = arr(G.NL, () => { const l = new T.PointLight('#fff', 1, 10, 2); G.scene.add(l); return { l, e: null, f: 0 }; });
    spot = new T.SpotLight('#ffeccb', 15, 30, .5, .85, 1.15); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = .1; spot.shadow.bias = -.0008; spot.shadow.normalBias = .015; G.scene.add(spot, spot.target);
    dir = new T.DirectionalLight('#fff', 1); dir.castShadow = true; dir.shadow.mapSize.set(4096, 2048); dir.shadow.bias = -.0006; dir.shadow.normalBias = .01; dir.shadow.autoUpdate = false; G.scene.add(dir, dir.target);
    post = G.post = new G.Post(R); mir = G.mir = new G.Mirror(R); UI.init(); G.setQuality(G.quality); size(); addEventListener('resize', size); input();
    enter('gate', 0, 13, 0); for (const k in G.levels) G.levels[k].g.visible = true; if (R.compileAsync && !window.__still) await Promise.race([R.compileAsync(G.scene, cam), new Promise(r => setTimeout(r, 20000))]).catch(() => 0); await step(97);
    G.toMenu(); const hot = window.claude?.hot; hot?.snapshot(() => ({ S, lv: lvl?.id, p: [P.x, P.z, P.yaw, P.pitch], play: UI.mode !== 'menu' })); const d = hot?.data; if (d?.play && d.S?.v === 2 && G.levels[d.lv]) { ST.put(d.S); G.fromMenu = false; enter(d.lv, ...d.p); ST.sync(true); UI.show('nghi'); }
    await step(100, ''); frame(0, true); $('tai').classList.add('xong'); G.ready = true; if (!window.__still) requestAnimationFrame(loop);
  }

  /* chất lượng */
  G.setQuality = v => { if (!R) return; qLv = v === 'nhe' ? 0 : v === 'vua' ? 1 : 2; scaleQ = v === 'nhe' ? .6 : v === 'vua' ? .8 : 1; size(); };
  const size = () => { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, G.quality === 'dep' ? 1.6 : 1.15), cap = Math.min(1, 2300 / (w * d)); const W = Math.max(320, Math.round(w * d * cap * scaleQ)), H = Math.max(200, Math.round(h * d * cap * scaleQ)); R.setSize(W, H, false); post.size(W, H, qLv > 0 ? 4 : 0); const q = qLv > 1 ? .5 : .33; mir.size(Math.round(W * q), Math.round(H * q)); cam.aspect = w / h; cam.fov = w / h > 1.5 ? 64 : 74; cam.updateProjectionMatrix(); FX.dust.material.uniforms.uPx.value = H / 720; };
  /* tự chỉnh theo máy: bỏ qua lúc trang chạy ẩn và các khung khựng do nạp cảnh; máy khỏe lại thì nâng hình lên */
  let acc = 0, cnt = 0, wait = 0, ups = 0; const level = k => { scaleQ = clamp(k, .45, 1); qLv = scaleQ < .56 ? 0 : scaleQ < .75 ? 1 : 2; size(); };
  const auto = dt => { if (G.quality !== 'tu') return; if (document.hidden || !document.hasFocus() || dt > .12) { acc = cnt = 0; return; } acc += dt; wait -= dt; if (++cnt < 90) return; const a = acc / cnt; acc = cnt = 0; if (a > .029 && scaleQ > .46) { level(scaleQ * .84); wait = 15; } else if (a < .019 && scaleQ < 1 && wait <= 0 && ups < 6) { level(scaleQ / .84); wait = 8; ups++; } }; G.auto = auto;

  /* vào khu vực */
  function enter(id, x, z, yaw, pitch = 0) {
    const L = G.levels[id]; for (const k in G.levels) G.levels[k].g.visible = k === id; G.level = lvl = L; Object.assign(P, { x, z, yaw, pitch, vx: 0, vz: 0 }); const e = L.env, c = (u, v) => u.value.set(v);
    c(U.uAmbA0, e.ambA[0]); c(U.uAmbA1, e.ambA[1]); c(U.uAmbB0, e.ambB[0]); c(U.uAmbB1, e.ambB[1]); c(U.uFogA, e.fogA); c(U.uFogB, e.fogB); U.uFogD.value.set(...e.fog); U.uRain.value = id === 'gate' || id === 'roof' ? 1 : 0; U.uWet.value = { gate: 1, lobby: .55, floor4: .78, roof: .95 }[id]; ST.night(id);
    FX.ru.uK0.value.set(...(e.keep ? [e.keep[0], -99, e.keep[2]] : [1e4, 1e4, 1e4])); FX.ru.uK1.value.set(...(e.keep ? [e.keep[1], 4, e.keep[3]] : [1e4, 1e4, 1e4])); if (id === 'roof') FX.ru.uK1.value.y = 2.8; FX.ru.uKey.value.set(...e.key);
    const b = e.dir.b, v = V3(...e.dir.v).normalize(), ctr = V3((b[0] + b[1]) / 2, (b[4] + b[5]) / 2, (b[2] + b[3]) / 2); dir.target.position.copy(ctr); dir.position.copy(ctr).addScaledVector(v, 40); dir.target.updateMatrixWorld(); dir.updateMatrixWorld(); const M_ = new T.Matrix4().lookAt(dir.position, ctr, V3(0, 1, 0)).invert(), s = dir.shadow.camera; let q = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < 8; i++) { const p = V3(b[i & 1], b[4 + (i >> 1 & 1)], b[2 + (i >> 2 & 1)]).sub(dir.position).applyMatrix4(M_); q = [Math.min(q[0], p.x), Math.max(q[1], p.x), Math.min(q[2], p.y), Math.max(q[3], p.y)]; } [s.left, s.right, s.bottom, s.top] = q; s.near = 1; s.far = 90; s.updateProjectionMatrix(); dir.shadow.needsUpdate = true;
    for (const e of L.em) e.dead = 0; G.lone.userData.u.uEA.value = .85;  for (const o of slots) { o.e = null; o.f = 0; } FX.lamps(L); zone = null; FX.next = []; lights(9, true); G.scene.updateMatrixWorld(true);
  }
  G.enter = enter;

  /* nhấp nháy đèn. Người dùng tắt chuyển động thì đèn đứng yên */
  const flick = (e, t) => { if (calm || !e.fl) return e.fl === 4 ? .5 : 1; const s = e.p.x * 7.7 + e.p.z * 3.1, n = (Math.sin(t * 7.3 + s) + Math.sin(t * 12.7 + s * 2) + Math.sin(t * 3.1 + s)) / 3; if (e.fl === 1) return .93 + .07 * n; const w = Math.sin(t * .53 + s) + Math.sin(t * .91 + s * 1.7); if (e.fl === 2) return w > 1.5 ? .35 + .4 * (n > 0) : 1; if (e.fl === 3) return w > .75 ? (n > -.1 ? .95 : .16) : .9 + .06 * n; return w > .1 ? (n > .15 ? 1 : .1) : .05; };
  function lights(dt, now) {
    const c = cam.position, p = G.memP, E = lvl.em; for (const e of E) { const off = e.dead || (e === lvl.stair && !S.power); const k = off ? 0 : flick(e, G.time); e.k += (k - e.k) * Math.min(1, dt * 28); e.w = Math.max((off ? 0 : e.ia) * (1 - p), e.ib * p) / (e.p.distanceToSquared(c) + 5); if (e.mat) { if (e.e0 == null) e.e0 = e === lvl.stair ? 4 : e.mat.userData.u.uEA.value; e.mat.userData.u.uEA.value = e.e0 * e.k; } if (e.s) { const i = lerp((off ? 0 : e.ia) * e.k * .045, e.ib * .045, p); e.s.material.color.copy(e.a).lerp(e.b, p).multiplyScalar(Math.min(.55, i)); e.s.visible = i > .01; } }
    const top = [...E].filter(e => e.w > .0005).sort((a, b) => b.w - a.w).slice(0, G.NL); for (const s of slots) { const keep = s.e && top.includes(s.e); s.f = clamp(s.f + (keep ? 1 : -1) * dt * 4, 0, 1); if (!keep && s.f <= 0) s.e = null; } for (const e of top) if (!slots.some(s => s.e === e)) { const s = slots.find(s => !s.e); if (s) { s.e = e; s.f = now ? 1 : .02; } }
    slots.forEach((s, i) => { const e = s.e; if (!e) { U.uLA.value[i].set(0, 0, 0); U.uLB.value[i].set(0, 0, 0); return; } s.l.position.copy(e.p); s.l.distance = e.d; const a = (e.dead || (e === lvl.stair && !S.power) ? 0 : e.ia) * e.k * s.f, b = e.ib * s.f; U.uLA.value[i].set(e.a.r * a, e.a.g * a, e.a.b * a); U.uLB.value[i].set(e.b.r * b, e.b.g * b, e.b.b * b).multiplyScalar(lvl.env.mb || 1); const q = e.box; U.uBoxMin.value[i].set(...(q ? q[0] : [-999, -999, -999])); U.uBoxMax.value[i].set(...(q ? q[1] : [999, 999, 999])); });
    const D = lvl.env.dir, f = 1 + flash * 9; const sw = ST.sweep || 0; U.uDirA.value.set(D.A[0] * f + sw * 3.4, D.A[1] * f + sw * 2.5, D.A[2] * f + sw * 1.4); U.uDirB.value.set(...D.B); FX.uFlash.value = flash; FX.uP.value = sstep(2, 14, memR);
  }

  /* ký ức lan ra từ chỗ An đứng */
  G.memory = (on, soft) => { memT = on ? 1 : 0; const c = U.uMemC.value; if (on) c.copy(cam.position).setY(1); else c.copy(cam.position).setY(1); if (on) memR = -1; else memR = Math.min(memR, 38); kick = calm || soft ? 0 : 1; if (!soft) AU.remember(on); $('qchu').textContent = on ? 'Trở về hiện tại' : 'Nhớ lại ngày xưa'; if (on && !soft && UI.mode === 'play') ST.recall(zone?.id); };
  const memStep = dt => { if (memT) memR = Math.min(600, memR + dt * (3.5 + Math.max(0, memR) * 2.1)); else if (memR > -9) memR = Math.max(-9, memR - dt * (7 + Math.max(0, memR) * 2.4)); G.memP = sstep(-.5, 11, memR); U.uMemR.value = memR; kick *= Math.exp(-dt * 2.6); };

  /* tương tác */
  const say = (...a) => a.forEach(t => UI.say('an', t));
  const DO = {
    torch() { S.torch = true; torchOn = true; lvl.torch.visible = false; }, fuse() { S.fuse = 1; hideFuse(); }, putfuse() { if (!S.fuse) return say('Ổ cầu chì trống. Chắc phải tìm trong phòng bảo vệ.'); S.fuse = 2; lvl.fuse.visible = true; AU.click(); },
    cb2() { AU.click(); S.cb2 = S.cb2 ? 0 : 1; if (S.cb2 && S.fuse < 2) { S.cb2 = 0; say('Chưa có cầu chì thì gạt cũng vậy thôi.'); } sw(); },
    cb1() { AU.click(); if (S.fuse < 2) return say('Chưa có cầu chì thì gạt cũng vậy thôi.'); if (!S.cb2) { flash = .12; return say('Nhảy lại rồi. Phải bật CB-2 trước.'); } S.power = 1; sw(); setTimeout(() => say('...Trên đó còn ai sao?'), 1500); if (AU.on) for (let i = 0; i < 4; i++) setTimeout(() => AU.puff(90, .12, .25, 1), 500 + i * 430); },
    up() { if (!S.power) return say('Cầu thang tối đen. Phải bật điện lại đã.'); if (!S.found.includes('phongbi')) return say('Khoan. Trong hộp thư có cái phong bì đề 402.'); G.go('floor4', .3, 1.6, 0); }, ...ST.act
  };
  const hideFuse = () => { }; const sw = () => { const L = G.levels.lobby; L.sw[1].rotation.x = S.cb2 ? -.55 : .55; L.sw[0].rotation.x = S.power ? -.55 : .55; L.led[0].userData.u.uEA.value = S.power ? 0 : 1.6; L.led[1].userData.u.uEA.value = S.power ? 2.2 : 0; };
  const restore = () => { const L = G.levels.lobby; L.torch.visible = !S.torch; L.fuse.visible = S.fuse === 2; sw(); }; G.restore = restore;
  const gone = it => (it.when && !it.when(S)) || (it.act === 'torch' && S.torch) || (it.act === 'fuse' && S.fuse) || (it.act === 'putfuse' && S.fuse === 2) || (it.act === 'cb1' && S.power) || (it.act === 'cb2' && S.power);
  const labelOf = it => { if (!it.door) { if (it.act === 'lich' && !S.lich) return 'Ghép lại tờ lịch'; if (it.act === 'coc' && S.cups) return 'Xem bốn chiếc cốc'; if (it.act === 'polaroid' && S.photos) return 'Xem dây ảnh'; if (it.act === 'capsule' && S.capsule) return 'Xem hộp thời gian'; if (it.act === 'nganthu' && S.lich) return S.found.includes('notethu') ? 'Xem ảnh nhóm' : 'Lấy đồ trong ngăn kéo'; return it.label; } const d = it.door; if (d.locked) return `Phòng ${d.id}, khóa`; if (d.id === '402' && !S.seal && !ST.block('402')) return 'Gỡ giấy niêm phong, mở cửa 402'; return d.t > d.max * .6 ? 'Đóng cửa' : 'Mở cửa'; };
  function use(it) {
    if (it.door) { const d = it.door, no = d.locked ? 'Khóa rồi.' : ST.block(d.id); if (no) { AU.click(); AU.puff(300, .08, .5, 2); return say(no); } if (d.id === '402' && !S.seal) { S.seal = 1; AU.paper(); ST.sync(); say('402...'); } d.t = d.t > d.max * .6 ? 0 : d.max; d.sol.on = d.t < d.max * .6; AU.door(); ST.save(); return; }
    if (it.act) DO[it.act](it); if (it.doc) UI.open(it.doc); if (it.go) G.go(...it.go); }
  function look() {
    if (UI.mode !== 'play') { focus = null; return; } const f = cam.getWorldDirection(V3()), c = cam.position; let best = null, bs = -1; const dots = $('chams'); let n = 0;
    for (const it of lvl.items) { if (gone(it)) continue; if (it.zone && it.zone !== zone?.id) continue; const v = it.p.clone().sub(c), d = v.length(); if (d > 4.2) continue; const a = f.dot(v.normalize()), lim = Math.cos(Math.atan2(it.r, d) + .05); if (d < 2.5 && a > lim) { const s = a - (it.door ? .05 : 0) - d * .01; if (s > bs) { bs = s; best = it; } } if (!it.door && !it.go && it.act !== 'ketthuc' && a > .5) { const q = it.p.clone().project(cam); let e = dots.children[n]; if (!e) { e = document.createElement('i'); e.className = 'cham'; dots.append(e); } e.hidden = false; e.style.transform = `translate(${(q.x * .5 + .5) * innerWidth}px,${(-q.y * .5 + .5) * innerHeight}px)`; e.style.opacity = sstep(4.2, 2.6, d) * .8; e._i = it; n++; } }
    for (let i = n; i < dots.children.length; i++) dots.children[i].hidden = true; for (let i = 0; i < n; i++) if (dots.children[i]._i === best) dots.children[i].hidden = true;
    focus = best; $('moi').hidden = !best; $('tam').style.opacity = best ? 0 : 1; if (best) { const t = labelOf(best); if ($('moichu').textContent !== t) $('moichu').textContent = t; } }

  const VO = { cong: ['Mình đã nghĩ sẽ không bao giờ quay lại đây nữa.', 'Nhưng rồi phong bì đó xuất hiện.', 'Không có tên người gửi. Chỉ có một chiếc chìa khóa... và số phòng 402.', 'Căn phòng Vy khóa lại, rồi biến mất cùng toàn bộ bản vẽ của tụi mình.', 'Bao nhiêu năm rồi, mình vẫn chưa tha thứ được.'], hanhlang: ['Mười phút thôi.', 'Mình chỉ cần biết năm đó rốt cuộc đã xảy ra chuyện gì... rồi sẽ rời đi.'] };
  const zones = () => { const z = lvl.zones.find(q => P.x > q.x0 && P.x < q.x1 && P.z > q.z0 && P.z < q.z1); if (z && z !== zone) { zone = z; UI.plate(z.quiet ? null : z); if (VO[z.id] && !S.seen[z.id]) { S.seen[z.id] = 1; say(...VO[z.id]); if (z.id === 'hanhlang') UI.chapter('Tầng 4', 'Chương 1'); } } };

  /* di chuyển, va chạm hình tròn với hộp */
  const RAD = .24; function hit(x, z) { for (const c of lvl.col) { if (!c.on) continue; const dx = x - clamp(x, c.x0, c.x1), dz = z - clamp(z, c.z0, c.z1); if (dx * dx + dz * dz < RAD * RAD) return true; } const b = lvl.bounds; return x < b[0] || x > b[1] || z < b[2] || z > b[3]; }
  G.hit = hit;
  function move(dt) {
    const run = keys.ShiftLeft || keys.ShiftRight, v = run ? 4.1 : 2.15; let fx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), fz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const s = Math.sin(P.yaw), c = Math.cos(P.yaw), k = 1 - Math.exp(-dt * 10); P.vx += ((fx * c + fz * s) * v - P.vx) * k; P.vz += ((-fx * s + fz * c) * v - P.vz) * k;
    const ox = P.x, oz = P.z, n = Math.ceil(Math.hypot(P.vx, P.vz) * dt / .1) || 1; for (let i = 0; i < n; i++) { const nx = P.x + P.vx * dt / n; if (!hit(nx, P.z)) P.x = nx; const nz = P.z + P.vz * dt / n; if (!hit(P.x, nz)) P.z = nz; } const d = Math.hypot(P.x - ox, P.z - oz), pb = P.bob; P.bob += d; if (Math.floor(pb / .78) !== Math.floor(P.bob / .78)) AU.step(lvl.id !== 'lobby' && G.memP < .5, run); }

  function camera(dt) {
    if (G.cine) { const c = G.cine; cam.position.set(c.x, c.y + (calm ? 0 : Math.sin(G.time * .7) * .006), c.z); cam.rotation.set(c.pitch, c.yaw, 0); P.x = c.x; P.z = c.z; }
    else if (UI.mode === 'menu' || (UI.mode !== 'play' && G.fromMenu)) { menuCam += calm ? 0 : dt; const t = menuCam; cam.position.set(1.2 + Math.sin(t * .11) * .35, 1.5 + Math.sin(t * .17) * .04, 18.2); cam.rotation.set(.135 + Math.sin(t * .13) * .006, .39 + Math.sin(t * .09) * .02, 0); P.x = cam.position.x; P.z = cam.position.z; }
    else { const a = calm ? 0 : P.bob / .78 * PI, sp = Math.min(1, Math.hypot(P.vx, P.vz) / 2); cam.position.set(P.x + Math.cos(a) * .012 * sp * Math.cos(P.yaw), P.h + Math.abs(Math.sin(a)) * .028 * sp + Math.sin(G.time * 1.1) * .004 + (calm ? 0 : Math.sin(G.time * 71) * .007 * (ST.shake || 0)), P.z); cam.rotation.set(P.pitch, P.yaw, 0); } cam.updateMatrixWorld(); }
  const td = V3(0, 0, -1); function torch(dt) {
    const want = cam.getWorldDirection(V3()); td.lerp(want, 1 - Math.exp(-dt * 11)).normalize(); const r = V3(1, 0, 0).applyQuaternion(cam.quaternion); spot.position.copy(cam.position).addScaledVector(r, .2).add(V3(0, -.24, 0)); spot.target.position.copy(cam.position).addScaledVector(td, 8); const on = torchOn && S.torch && UI.mode !== 'menu' && !G.fromMenu && !G.cine; spot.intensity = on ? 15 : 0; spot.updateMatrixWorld(); spot.target.updateMatrixWorld(); FX.ru.uTP.value.copy(spot.position); FX.ru.uTD.value.copy(td); FX.ru.uTI.value = on ? 1 : 0; }

  function frame(dt, force) {
    G.time += dt; U.uTime.value = G.time % 3600; memStep(dt); if (UI.mode === 'play' && !busy) move(dt); camera(dt); torch(Math.max(dt, .001));
    if (!calm && G.memP < .4) { nextFlash -= dt; if (nextFlash < 0) { nextFlash = (14 + Math.random() * 18) / (1 + (S.h | 0) * .25); flash = .55; setTimeout(() => AU.on && AU.thunder(), 1100 + Math.random() * 1400); } } flash *= Math.exp(-dt * 3.4);
    for (const d of lvl.doors) { d.a += (d.t - d.a) * (1 - Math.exp(-dt * 4)); d.g.rotation.y = d.ry + d.a; } for (const m of lvl.mv || []) { const t = m[1](S); m.v += (t - (m.v ??= t)) * (1 - Math.exp(-dt * 3.2)); m[2](m[0], m.v); } for (const f of lvl.upd) f(dt); lights(Math.max(dt, .001)); FX.update(dt, lvl); if (UI.mode === 'play') { zones(); look(); UI.goal(ST.goal(), ST.sub()); } else $('moi').hidden = true; if (dt) ST.update(dt, zone);
    const out = lvl.id === 'gate' || lvl.id === 'roof'; AU.tick(out, zone && ['hanhlang', 'bep', 'sanh'].includes(zone.id) ? 1 : 0); FX.sky.position.copy(cam.position); FX.rain.visible = lvl.env.rain && G.memP < .99; draw(); }
  function draw() {
    const refl = lvl.id !== 'x'; if (refl) { FX.rain.visible = false; FX.dust.visible = false; mir.render(G.scene, cam); FX.rain.visible = lvl.env.rain && G.memP < .99; FX.dust.visible = true; } const c = post.comp.uniforms; c.uT.value = G.time % 100; c.uMem.value = G.memP; c.uKick.value = kick; c.uExp.value = (G.expo || 1) * lerp({ gate: 1.95, lobby: 1.95, floor4: 1.9, roof: 1.75 }[lvl.id], { gate: .92, lobby: 1, floor4: 1, roof: .95 }[lvl.id], G.memP); post.render(G.scene, cam, qLv); }
  let last = 0; const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); auto(Math.min(.2, (t - last) / 1000 || .016)); last = t; if (UI.mode === 'canh' || UI.mode === 'cai' || UI.mode === 'cacket') return; frame(dt); };

  /* chuyển cảnh */
  G.go = (id, x, z, yaw, pitch = 0) => { if (busy) return; busy = true; $('den').style.opacity = 1; setTimeout(() => { enter(id, x, z, yaw, pitch); $('den').style.opacity = 0; busy = false; ST.save(); }, 480); };
  const begin = (lv, x, z, yaw, pitch) => { AU.start(); ST.queue.length = 0; ST.shake = ST.sweep = 0; G.fromMenu = false; G.cine = null; UI.stopTape(); UI.hush(); if (memT) G.memory(false, true); memR = -9; $('qchu').textContent = 'Nhớ lại ngày xưa'; UI.show('play'); torchOn = true; $('den').style.opacity = 1; enter(lv, x, z, yaw, pitch); ST.sync(true); td.set(-Math.sin(yaw), 0, -Math.cos(yaw)); setTimeout(() => { $('den').style.transitionDuration = ''; $('den').style.opacity = 0; }, 60); lock(); };
  G.playScene = s => { ST.preset(s.id); ST.free = true; begin(s.lv, s.p[0], s.p[1], s.yaw, s.pitch); };
  G.newGame = () => { ST.put({}); ST.free = false; begin('gate', .6, 13.2, 0, .1); UI.chapter('', 'Tòa B4 sẽ bị tháo dỡ vào sáng mai.'); ST.save(); };
  G.loadGame = () => { const d = ST.load(); if (!d) return G.newGame(); ST.put(d.S); ST.fit(); ST.free = false; begin(d.lv, ...d.p); };
  G.toMenu = () => { if (UI.mode !== 'load') ST.save(); G.fromMenu = true; G.cine = null; UI.stopTape(); UI.hush(); G.unlock(); $('den').style.opacity = 0; if (memT) G.memory(false, true); enter('gate', 0, 13, 0); const c = !!ST.load(); $('m-tiep').hidden = !c; $('m-choi').textContent = c ? 'Chơi lại từ đầu' : 'Chơi từ đầu'; $('m-ket').textContent = `Các kết (${ST.kets().length}/3)`; UI.show('menu'); };
  G.resume = () => { UI.show('play'); clearTimeout(UI.tapeT); lock(); }; G.unlock = () => { if (document.pointerLockElement) { G.quietUnlock = 1; document.exitPointerLock(); } };
  const lock = () => { if (dragOnly) return; const c = $('game'); try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => { if (!locked) freeLook(); }); } catch { freeLook(); } }; let tries = 0; const freeLook = () => { if (++tries < 3) { if (UI.mode === 'play') UI.toast('Bấm chuột vào màn hình để nhìn quanh'); return; } dragOnly = true; UI.say('', 'Giữ chuột và kéo để nhìn quanh.'); };

  function input() {
    const cv_ = $('game'); addEventListener('mousemove', e => { if (UI.mode !== 'play' || !(locked || drag)) return; const k = G.sens; P.yaw -= clamp(e.movementX, -200, 200) * k; P.pitch = clamp(P.pitch - clamp(e.movementY, -200, 200) * k, -1.45, 1.45); });
    cv_.addEventListener('mousedown', () => { if (UI.mode !== 'play') return; if (locked) { if (focus) use(focus); } else { drag = true; lock(); } }); addEventListener('mouseup', () => { drag = false; });
    document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === cv_; if (locked) { tries = 0; } if (was && !locked && UI.mode === 'play' && !G.quietUnlock) UI.show('nghi'); G.quietUnlock = 0; }); document.addEventListener('pointerlockerror', () => freeLook());
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    addEventListener('keydown', e => { if (e.target.matches?.('input,select')) return; const k = e.code; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(k) && UI.mode === 'play') e.preventDefault(); if (e.repeat) return; keys[k] = true; const m = UI.mode;
      if (k === 'KeyQ' && (m === 'play' || m === 'menu')) { AU.start(); G.memory(!memT); }
      if (m === 'play') { if (k === 'KeyE' && focus) use(focus); else if (k === 'KeyF') { if (S.torch) { torchOn = !torchOn; AU.click(); } else say('Chưa có đèn pin. Hình như trên quầy trực có một cái.'); } else if (k === 'KeyJ' || k === 'Tab') UI.journal(); else if (k === 'KeyH') $('hud').classList.toggle('an'); else if (k === 'Escape') { if (!locked) UI.show('nghi'); } }
      else if (m === 'doc') { if (k === 'KeyE' || k === 'Escape' || k === 'Space') { e.preventDefault(); G.resume(); } } else if (m === 'do') { if (k === 'Escape' || (k === 'KeyE' && e.target.tagName !== 'BUTTON')) G.resume(); } else if (m === 'phim') { if (k === 'Escape') ST.skip(); } else if (m === 'goi') { if (k === 'Escape' && ST.back) G.resume(); } else if (m === 'cacket') { if (k === 'Escape') UI.show(UI.ketBack || 'menu'); } else if (m === 'so') { if (k === 'KeyJ' || k === 'Escape' || k === 'Tab') { e.preventDefault(); G.resume(); } } else if (m === 'nghi' && k === 'Escape') G.resume(); else if ((m === 'canh' || m === 'cai') && k === 'Escape') document.querySelector(`#${m} [data-ve]`).click(); });
    addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('contextmenu', e => { if (UI.mode === 'play') e.preventDefault(); });
  }
  /* chụp tĩnh để soát hình */
  G.still = (o) => { G.fromMenu = !!o.menu; UI.show(o.menu ? 'menu' : 'play'); if (o.preset) ST.preset(o.preset); if (o.S) Object.assign(S, o.S); S.torch = true; S.power = o.power ?? 1; ST.sync(true); G.memP = o.mem ? 1 : 0; const L = o.lv; enter(L, o.p[0], o.p[1], o.yaw || 0, o.pitch || 0); td.set(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch)); if (o.open) for (const d of lvl.doors) if (o.open.includes(d.id)) { d.t = d.a = d.max; d.sol.on = false; } torchOn = o.torch ?? true; memT = o.mem ? 1 : 0; memR = o.memR ?? (o.mem ? 600 : -9); U.uMemC.value.set(P.x, 1, P.z); kick = o.kick || 0; flash = 0; nextFlash = 99; G.time = o.t ?? 4; for (const e of lvl.em) e.k = 1; frame(.0001); frame(.0001); };
  G.frame1 = () => frame(.0001);
  boot();
}
