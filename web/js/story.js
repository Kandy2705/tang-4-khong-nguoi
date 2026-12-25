/* story.js: tiến trình, lưu game, khoảnh khắc rợn, hai cái kết */
'use strict';
const ST = G.ST = { free: false };
ST.fresh = () => ({ v: 2, found: [], seen: {}, spook: {}, open: [], torch: false, fuse: 0, cb2: 0, power: 0, lichP: [0, 0, 0, 0], lichOK: 0, lich: 0, cups: 0, anhP: [0, 0, 0, 0, 0, 0], photos: 0, capsule: 0, seal: 0, ruongAnh: 0, box: 0 });
ST.put = d => { const S = G.S; for (const k in S) delete S[k]; Object.assign(S, ST.fresh(), d); };
/* trạng thái đầu mỗi chương, dùng cho "Chọn cảnh" */
ST.stage = { cong: 0, sanh: 0, 'hanh-lang': 1, p406: 1, bep: 2, p404: 3, 'san-thuong': 4, p402: 5 };
ST.preset = id => { const n = ST.stage[id], d = {}; const f = [['thongbao', 'denpin', 'sotruc', 'phongbi', 'cudan', 'bienban402', 'cauchi', 'huongdan'], ['lich', 'checklist', 'notethu', 'anhnhom', 'deadline'], ['coc', 'trucbep', 'notetulanh', 'anhbep', 'cassette1', 'bienbansua', 'mach'], ['polaroid', 'anhxe', 'thumai', 'anhroof', 'cassette2'], ['capsule', 'anhdu']]; d.found = f.slice(0, n).flat(); d.torch = n > 0; if (id === 'sanh') d.torch = false; if (n > 0) Object.assign(d, { fuse: 2, cb2: 1, power: 1 }); if (n > 1) Object.assign(d, { lichP: [1, 1, 1, 1], lichOK: 1, lich: 1, open: ['bep'] }); if (id === 'p406') d.open = ['406']; if (n > 2) Object.assign(d, { cups: 1, open: ['bep', '404'] }); if (n > 3) Object.assign(d, { anhP: [1, 1, 1, 1, 1, 1], photos: 1 }); if (n > 4) Object.assign(d, { capsule: 1, seal: 1, open: ['402'] }); d.seen = { cong: id === 'cong' ? 0 : 1, hanhlang: id === 'hanh-lang' ? 0 : 1 }; ST.put(d); };
ST.save = () => { const L = G.level, P = G.P; if (ST.free || G.fromMenu || G.cine || !L) return; G.S.open = L.id === 'floor4' ? L.doors.filter(d => d.t > d.max * .6).map(d => d.id) : G.S.open; try { localStorage.setItem('t4-luu', JSON.stringify({ S: G.S, lv: L.id, p: [P.x, P.z, P.yaw, P.pitch] })); } catch { } };
ST.load = () => { try { const d = JSON.parse(localStorage.getItem('t4-luu')); return d && d.S && d.S.v === 2 && G.levels[d.lv] ? d : null; } catch { return null; } };
ST.sync = now => { const S = G.S; for (const k in G.levels) { const L = G.levels[k]; L.sync?.(S); if (now) for (const m of L.mv || []) { m.v = m[1](S); m[2](m[0], m.v); } } G.restore(); if (now) for (const d of G.levels.floor4.doors) if (!d.locked) { d.t = d.a = S.open.includes(d.id) ? d.max : d.id === '406' ? .55 : 0; d.sol.on = d.t < d.max * .6; } };
ST.mark = () => { ST.sync(); ST.save(); };
const has = (...k) => k.every(i => G.S.found.includes(i));
ST.got = id => { const S = G.S, d = G.DOCS[id]; if (id === 'notethu' && !has('anhnhom')) S.found.push('anhnhom'); if (id === 'capsule' && !has('anhdu')) S.found.push('anhdu'); if (d.kem) UI.toast('Nhặt được: ' + d.kem); if (d.phone) UI.toast(`Mảnh số điện thoại: ${ST.phone()} trên 3`); ST.mark(); };
ST.phone = () => ['sotay', 'danhthiep', 'notexe'].filter(k => has(k)).length;

/* khóa cửa theo tiến trình; trả về câu nói nếu chưa mở được */
ST.block = id => id === 'bep' && !has('notethu') ? 'Bếp chung khóa. Hồi đó Thư giữ chìa.' : id === '404' && !has('cassette1') ? 'Phòng Mai khóa. Chìa để ở đâu ta?' : id === '402' && !has('capsule') ? 'Chìa trong phong bì mở được ổ dưới. Nhưng còn một ổ nữa ở trên, gắn hồi niêm phong.' : null;
const say = (...a) => a.forEach(t => UI.say('an', t));
ST.act = {
  manhlich(it) { const S = G.S; S.lichP[it.i] = 1; const n = S.lichP.filter(Boolean).length; AU.paper(); UI.toast(`Mảnh lịch: ${n} trên 4`); if (n === 4) say('Đủ bốn mảnh. Ghép lại lên tường thử.'); ST.mark(); },
  lich() { G.S.lich ? UI.open('lich') : PZ.lich(); },
  nganthu() { if (!G.S.lich) { AU.click(); return say('Ngăn kéo khóa bằng ngày tháng. Thư hay lấy mốc trên lịch làm mã.'); } if (!has('notethu')) UI.open('notethu'); else UI.open('anhnhom'); },
  coc() { G.S.cups ? UI.open('coc') : PZ.coc(); }, tudo() { AU.click(); say('Tủ khóa. Trên cánh tủ có bốn chấm màu, giống màu bốn chiếc cốc.'); },
  pola(it) { const S = G.S; S.anhP[it.i] = 1; const n = S.anhP.filter(Boolean).length; AU.paper(); UI.toast(`Ảnh polaroid: ${n} trên 6`); if (n === 6) say('Đủ sáu tấm. Hồi đó Mai treo theo thứ tự thời gian.'); ST.mark(); },
  polaroid() { G.S.photos ? UI.open('polaroid') : PZ.polaroid(); }, hopmai() { AU.click(); say('Hộp khóa sáu số. Mai có thói quen đánh số sau lưng ảnh.'); },
  roof() { if (!has('thumai')) { AU.click(); return say('Cửa sân thượng khóa. Chìa chắc Mai giữ.'); } G.go('roof', 2.6, 5.2, .4); },
  capsule() { G.S.capsule ? UI.open('capsule') : PZ.capsule(); }, ruong() { PZ.ruong(); }, ketthuc() { ST.end(); }
};
ST.goal = () => { const S = G.S, L = G.level.id; if (L === 'gate') return 'Vào bên trong ký túc xá';
  if (!S.power) return !S.torch ? 'Tìm cách lên tầng 4' : S.fuse === 2 ? 'Bật CB-2 trước, sau đó CB-1' : S.fuse ? 'Gắn cầu chì vào bảng điện' : 'Tìm cầu chì trong phòng bảo vệ';
  if (L === 'lobby' && !S.box) return has('phongbi') ? 'Lên tầng 4' : 'Mở phong bì trong hộp thư';
  const n = S.lichP.filter(Boolean).length, m = S.anhP.filter(Boolean).length;
  if (!S.lich) return n < 4 ? `Tìm các mảnh lịch ở phòng 406 (${n}/4)` : 'Ghép lại tờ lịch trên tường 406'; if (!has('notethu')) return 'Mở ngăn kéo bàn của Thư'; if (!S.cups) return 'Vào bếp chung, sắp lại bốn chiếc cốc'; if (!has('cassette1')) return 'Nghe cassette trong tủ đồ ở bếp';
  if (!S.photos) return m < 6 ? `Tìm ảnh polaroid trong phòng 404 (${m}/6)` : 'Treo ảnh lên dây theo thời gian'; if (!has('thumai')) return 'Đọc thư trong hộp dưới gầm giường của Mai'; if (!S.capsule || !has('capsule')) return L === 'roof' ? 'Mở hộp thời gian' : 'Lên sân thượng, tìm hộp thời gian';
  if (!S.seal) return 'Mở phòng 402'; if (!S.box) return 'Mở hộp dưới giường trong 402'; if (!has('nhanloi', 'thuvy')) return 'Đọc những gì Vy để lại'; if (!has('cassette3')) return 'Nghe cassette cuối'; return L === 'lobby' ? 'Bỏ bản nhận lỗi và ảnh vào hộp thư tầng 4' : 'Đem thư của Vy xuống sảnh'; };

/* tiếng cười và hơi ấm vụt qua sau khi bốn chiếc cốc về chỗ */
ST.laugh = () => setTimeout(() => { if (G.memP > .1) return; G.memory(true, true); [0, 160, 420, 700].forEach((t, i) => setTimeout(() => AU.clink(i), t)); UI.say('', '(Tiếng cười vụt qua, rồi tắt.)'); setTimeout(() => G.memory(false, true), 1900); }, 2450);

/* ---------- Khoảnh khắc rợn: mỗi thứ một lần, không có gì lao vào mặt ---------- */
const once = k => { const s = G.S.spook; if (s[k] || !G.spook) return false; s[k] = 1; return true; };
const lampFar = () => G.levels.floor4.em.find(e => Math.abs(e.p.z + 25.4) < .1);
let inBep = 0, rad = 0, sv = 0;
ST.update = (dt, z) => {
  if (G.cine?.step) G.cine.step(dt); if (UI.mode !== 'play') { if (rad) AU.radio(0); return; } if ((sv += dt) > 8) { sv = 0; ST.save(); }
  const L = G.level, P = G.P, S = G.S, id = z?.id; if (L.id !== 'floor4') { if (rad) { rad = 0; AU.radio(0); } return; }
  if (G.memP < .1) {
    if (id === 'hanhlang' && !S.seal && P.z < -8.5 && P.z > -15 && Math.cos(P.yaw) > .94 && once('bong')) { const e = lampFar(), b = L.bong; b.position.z = P.z - 9.2; b.visible = true; AU.low2(); setTimeout(() => { e.dead = 1; }, 1500); setTimeout(() => { b.visible = false; }, 1750); setTimeout(() => { e.dead = 0; AU.click(); say('...Ai đó?'); }, 2500); }
    if (id === 'hanhlang' && has('notethu') && Math.abs(P.z + 8.8) < 1.2 && once('go')) { [0, 420, 840].forEach(t => setTimeout(AU.knock, t)); UI.say('', '(Ba tiếng gõ cửa, từ trong phòng 405.)'); }
    if (id === 'bep') { inBep += dt; if (inBep > 2.4 && !S.cups && once('radio')) { rad = 13; UI.say('', '(Radio tự bật.)'); } } else inBep = 0;
    if (id === '404' && S.photos && once('nhac')) { setTimeout(() => { AU.box(); UI.say('', '(Hộp nhạc tự quay.)'); }, 2600); }
    if (id === '402' && P.z < -31.7 && !S.box && once('cua')) { const d = L.doors.find(d => d.id === '402'); d.t = 0; d.sol.on = true; AU.door(); for (const e of L.em) if (Math.abs(e.p.x) < .1 && e.p.z > -30) { e.dead = 1; setTimeout(() => { e.dead = 0; }, 1300); } UI.say('', '(Cửa khép lại sau lưng.)'); } }
  if (rad > 0) { rad -= dt; const q = L.radioP, d = Math.hypot(P.x - q[0], P.z - q[2]); if (d < 1.25) rad = 0; if (rad <= 0) { rad = 0; AU.click(); AU.radio(0); } else AU.radio(1 / (1 + d * d * .12)); }
};

/* ---------- Kết ---------- */
let skip = 0; ST.skip = () => { skip = 1; }; const wait = ms => new Promise(r => { const t0 = performance.now(), f = () => performance.now() - t0 > ms || skip ? r() : setTimeout(f, 40); f(); });
const fade = async (v, ms = 900) => { $('den').style.transitionDuration = ms + 'ms'; $('den').style.opacity = v; await wait(ms + 60); };
ST.canCall = () => ST.phone() === 3 && has('anhdu', 'cassette1', 'cassette2', 'cassette3', 'thumai', 'thuvy', 'notethu');
ST.end = async () => {
  ST.save(); skip = 0; UI.hush(); UI.show('phim'); G.unlock(); AU.paper(); await wait(500); say('Mọi thứ về đúng chỗ của nó rồi.'); await wait(2900); await fade(1);
  // hành lang nhìn lần cuối, đèn tắt dần
  G.enter('floor4', .2, 1.4, 0); const L = G.level, d4 = L.doors.find(d => d.id === '402'); d4.t = d4.a = d4.max; const c = G.cine = { x: .15, y: 1.56, z: -1.4, yaw: 0, pitch: -.02, step(dt) { c.z += dt * .22; } }; const lamps = L.em.filter(e => Math.abs(e.p.x) < .1 && e.p.y > 2.9 && e.p.z > -30 && e.p.z < 0).sort((a, b) => a.p.z - b.p.z), old = lamps.map(e => [e, e.ia, e.fl, e.e0]); for (const e of lamps) { e.ia = 7; e.fl = 0; e.e0 = 3.4; } UI.hush(); await fade(0, 1400); await wait(1600); for (const e of lamps) { e.dead = 1; AU.click(); FX.amt.value *= .74; await wait(950); } await wait(1100); await fade(1, 700); for (const [e, a, b, q] of old) { e.ia = a; e.fl = b; e.e0 = q; e.dead = 0; }
  // ngoài cổng, ô cửa 402 tắt đèn
  G.enter('gate', .8, 14, 0); G.cine = { x: 2.2, y: 1.62, z: 17.6, yaw: .1, pitch: .19 }; const w = G.level.em.find(e => e.p.x === 8); skip = 0; await fade(0, 1400); await wait(2600); w.dead = 1; G.lone.userData.u.uEA.value = 0; AU.click(); FX.amt.value = .12; await wait(2600);
  if (ST.canCall()) { $('goiso').textContent = '0404 406 402'; $('goichu').textContent = 'Ba mảnh giấy ghép lại thành một số điện thoại cũ.'; UI.show('goi'); const yes = await new Promise(r => { const a = el('button', 'nut', 'Gọi cho Vy'), b = el('button', 'nut', 'Cất số đi'); a.onclick = () => r(1); b.onclick = () => r(0); $('goinut').replaceChildren(a, b); a.focus(); }); $('goinut').replaceChildren(); if (yes) return ST.call(); }
  ST.card('Kết thường', 'Sự thật đã được trả về đúng chỗ, nhưng quá khứ thì không thể sống lại.', ST.canCall() ? 'Lần sau thử gọi vào số đó xem.' : ST.phone() < 3 ? `Có một cái kết khác. Mới tìm được ${ST.phone()} trên 3 mảnh số điện thoại của Vy. Bấm "Chơi tiếp" ở màn hình đầu để quay lại tìm.` : 'Có một cái kết khác. Còn vài lá thư hoặc cassette chưa mở.');
};
ST.call = async () => {
  skip = 0; $('goichu').textContent = 'Đang gọi...'; for (let i = 0; i < 3; i++) { AU.ring(); await wait(2700); } $('goichu').textContent = ''; await wait(2600); UI.show('phim'); FX.amt.value = .04; UI.say('vy', 'Alo?'); await wait(4200); UI.hush(); say('Mình đã vào 402 rồi.'); await wait(3600); UI.hush(); await wait(3800); UI.say('vy', 'Ừ... mình biết sẽ có ngày cậu mở nó.'); await wait(5200); UI.hush(); G.lone.userData.u.uEA.value = .85; G.memory(true); await wait(5200);
  ST.card('Kết thật', 'Tầng 4 không còn ai. Nhưng ở đầu dây bên kia vẫn có người nghe máy.', ''); };
ST.card = (a, b, c) => { $('ketten').textContent = a; $('ketchu').textContent = b; $('ketdem').textContent = `${c}${c ? ' ' : ''}Đã tìm thấy ${G.S.found.length} trên ${Object.keys(G.DOCS).length} món.`; UI.hush(); UI.show('ket'); try { const e = JSON.parse(localStorage.getItem('t4-ket') || '[]'); if (!e.includes(a)) localStorage.setItem('t4-ket', JSON.stringify([...e, a])); } catch { } };

/* âm thanh thêm */
AU.tap = () => { AU.puff(1900, .035, .22, 2); }; AU.win = () => { [523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => AU.blip(f, .9, .07, 'triangle'), i * 110)); }; AU.clink = i => AU.blip([2350, 2790, 2090, 3130][i % 4], .5, .05, 'sine'); AU.knock = () => { AU.puff(190, .12, 1.1, 3); AU.blip(95, .1, .25, 'sine'); }; AU.low2 = () => { AU.blip(58, 2.6, .28, 'sine', 40); AU.puff(140, 2.2, .3, 1); };
AU.ring = () => { if (!AU.on) return; const c = AU.c, o = c.createOscillator(), g = c.createGain(), n = c.currentTime; o.frequency.value = 425; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.09, n + .03); g.gain.setValueAtTime(.09, n + 1); g.gain.linearRampToValueAtTime(0, n + 1.04); o.connect(g).connect(AU.g); o.start(); o.stop(n + 1.1); };
AU.box = () => [659, 784, 988, 880, 784, 659, 587, 659, 784, 659, 587, 523].forEach((f, i) => setTimeout(() => { AU.blip(f * 2, 1.1, .035, 'sine'); AU.blip(f * 4, .4, .012, 'sine'); }, i * 330 + (i > 8 ? (i - 8) * 130 : 0)));
AU.radio = v => { if (!AU.on) return; if (!AU.rd) { const c = AU.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = AU.rd = c.createGain(), o = c.createOscillator(), og = c.createGain(), lf = c.createOscillator(), lg = c.createGain(); s.buffer = AU.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 1.2; g.gain.value = 0; o.type = 'triangle'; o.frequency.value = 610; og.gain.value = .02; lf.frequency.value = 3.1; lg.gain.value = 180; lf.connect(lg).connect(o.frequency); s.connect(f).connect(g); o.connect(og).connect(g); g.connect(AU.g); s.start(); o.start(); lf.start(); } AU.set(AU.rd.gain, v * .55, .08); };
