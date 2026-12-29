/* night.js: đêm trôi dần tới sáng, ký ức sai rồi được sửa, ba cái kết */
'use strict';
/* ---------- Đêm: giờ đi theo tiến trình, không ép người chơi chạy đua ---------- */
const DEM = [ // giờ, còn lại, lượng mưa, nước trên sàn tầng 4, gợn nước
  ['22:05', 'Còn gần 8 tiếng', .5, .8, 0], ['22:40', 'Còn hơn 7 tiếng', .58, .85, 0], ['23:50', 'Còn 6 tiếng', .68, .95, 0], ['1:20', 'Còn chưa tới 5 tiếng', .8, 1.1, 0], ['2:45', 'Còn 3 tiếng', .92, 1.32, .3], ['4:00', 'Còn 2 tiếng', 1, 1.6, .55], ['5:10', 'Còn 50 phút', .62, 1.75, .4]];
const seen1 = k => { const s = G.S.seen; if (s[k]) return false; return s[k] = 1; };
ST.hour = () => { const S = G.S; return S.box ? 6 : has('capsule') ? 5 : has('thumai') ? 4 : has('cassette1') ? 3 : has('notethu') ? 2 : S.power ? 1 : 0; };
ST.queue = []; ST.later = f => ST.queue.push(f);
ST.night = id => {
  const h = G.S.h | 0, d = DEM[h], calmMenu = G.fromMenu; $('gio').textContent = d[0]; FX.amt.value = calmMenu ? 1 : d[2]; if (id === 'floor4') { U.uWet.value = d[3]; U.uRain.value = d[4]; } if (id === 'lobby') U.uWet.value = .55 + h * .11;
  const dawn = calmMenu ? 0 : h === 6 ? .5 : 0; ST.dawn(dawn); const g = G.levels.gate; if (g?.may) { const on = h > 4 && !calmMenu; g.may.ia = on ? 24 : 0; g.may.e0 = on ? 6 : 0; } AU.eng(calmMenu ? 0 : h > 4 ? { gate: .5, lobby: .26, floor4: .13, roof: .3 }[id] : 0); };
ST.dawn = v => { FX.uDawn.value = v; const e = G.level?.env; if (!e || !v) return; U.uAmbA0.value.set(e.ambA[0]).lerp(col('#3a4650'), v * .7); U.uAmbA1.value.set(e.ambA[1]).lerp(col('#7f8d99'), v * .7); U.uFogA.value.set(e.fogA).lerp(col('#5d5f66'), v * .6); };
/* sau mỗi bước tiến: xem giờ có nhích không, ký ức nào vừa được sửa */
const FIX = { coc: ['Vy vẫn ngồi đó mà. Sao mình lại nhớ là ghế trống?', S => S.cups], anh: ['Tấm nào cũng có Vy. Vậy mà trong đầu mình, chỗ đó trống trơn.', S => S.photos], loi: ['Mình đã đi ra trước khi cậu ấy kịp nói.', () => has('cassette2b')], gach: ['Mình gạch dòng đó. Rồi mình đổ cho Vy.', () => has('banchep')] };
ST.check = () => { const S = G.S, h = ST.hour(); for (const k in FIX) if (!S.fix[k] && FIX[k][1](S)) { S.fix[k] = 1; const n = Object.values(S.fix).filter(Boolean).length; UI.toast(`Ký ức đã sửa: ${n} trên 4`); ST.later(() => say(FIX[k][0])); }
  if (h > S.h) { S.h = h; ST.sync(); ST.night(G.level.id); ST.later(() => { UI.chapter(DEM[h][0], DEM[h][1] + ' trước khi máy vào'); }); } };
/* bản lưu làm từ trước khi có giờ và ký ức: tính lại cho khớp, không báo ồn ào */
ST.fit = () => { const S = G.S; S.h = Math.max(S.h | 0, ST.hour()); for (const k in FIX) if (FIX[k][1](S)) S.fix[k] = 1; };
/* lúc bấm Q: An tin điều gì, và sự thật là gì */
ST.recall = z => { const S = G.S, one = (k, ...t) => { if (seen1('q-' + k)) say(...t); };
  if (z === 'bep') S.cups ? one('bep1', 'Bốn cái cốc. Không thiếu ai.') : one('bep0', 'Mình nhớ rõ mà. Vy lúc nào cũng bỏ bàn trước, cốc để ngoài bồn.');
  if (z === '406') has('banchep') ? one('4061', 'Cái bóng cầm bút trên tường... là mình.') : one('4060', 'Vy đứng ngay đây, gạch dòng kiểm tra. Mình nhớ vậy.');
  if (z === '404') has('cassette2b') ? one('4043', 'Vy có đưa bản mạch ra. Người quay lưng là mình.') : has('cassette2') ? one('4042', 'Tụi mình đứng ngay bức tường này. Vy khoanh tay, không thèm trả lời.') : S.photos ? one('4041', 'Vy vẫn ở trong mấy tấm ảnh.') : one('4040', 'Mình không nhớ có Vy trong mấy tấm này.');
  if (z === '402') S.box ? one('4021', 'Nó vẫn ở đây. Vẫn sáng.') : one('4020', 'Trống trơn. Bao năm nay mình vẫn nghĩ căn phòng này trống trơn.'); };
ST.sub = () => { const S = G.S; if (S.box && has('cassette3') && G.level.id === 'floor4') { const a = []; if (has('banchep') && !S.seen['q-4061']) a.push('406'); if (has('cassette2b') && !S.seen['q-4043']) a.push('404'); if (a.length) return `Muốn thì ghé ${a.join(' và ')}, bấm Q nhìn lại lần nữa.`; } const n = ST.phone(); return S.box && n < 3 ? `Số cũ của Vy: mới có ${n} trên 3 mảnh.` : ''; };
/* chạy mỗi khung hình lúc đang chơi */
let sweepT = 5;
ST.live = (dt, z) => { const S = G.S, L = G.level; if (ST.queue.length && !UI.busy) ST.queue.shift()(); ST.shake = Math.max(0, (ST.shake || 0) - dt * .7); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (S.h > 4 && (L.id === 'roof' || L.id === 'floor4') && !UI.busy && seen1('mayxuc')) { ST.shake = 1; AU.rumble(); UI.say('', '(Dưới sân, máy xúc nổ máy thử. Sàn nhà rung lên.)'); say('Họ tới sớm vậy...'); for (const e of L.em) if (e.fl) { e.dead = 1; setTimeout(() => { e.dead = 0; }, 700); } }
  if (L.id === 'floor4' && S.h > 4 && !calm) { sweepT -= dt; if (sweepT < 0) { if (sweepT < -2.8) { sweepT = 9 + Math.random() * 7; ST.sweep = 0; } else ST.sweep = Math.sin(-sweepT / 2.8 * Math.PI); } } else ST.sweep = 0;
  if (z?.id === 'hanhlang' && has('capsule') && !S.seal && G.P.z < -5 && seen1('khe')) { const e = L.khe; e.dead = 1; AU.click(); UI.say('', '(Ánh đèn dưới khe cửa 402 vụt tắt, rồi sáng lại.)'); say('Ai đang ở trong đó?'); setTimeout(() => { e.dead = 0; }, 1900); } };

/* ---------- Ba cái kết ---------- */
G.KET = [
  { n: 'Kết thường', img: 'ket-thuong', t: 'Sự thật đã được trả về đúng chỗ, nhưng quá khứ thì không thể sống lại.', g: 'Để Mai và Thư cùng đọc bản nhận lỗi.' },
  { n: 'Kết im lặng', img: 'ket-imlang', t: 'Mai và Thư vẫn tin vào phiên bản cũ, y như An đã từng. Lần này, người im lặng là An.', g: 'Làm đúng điều Vy xin trong thư.' },
  { n: 'Kết thật', img: 'ket-that', t: 'Tầng 4 không còn ai. Nhưng ở đầu dây bên kia vẫn có người nghe máy.', g: 'Trả sự thật về chỗ cũ, rồi gọi vào một số điện thoại cũ.' }];
ST.kets = () => { try { return JSON.parse(localStorage.getItem('t4-ket') || '[]').filter(n => G.KET.some(k => k.n === n)); } catch { return ST.mem || []; } };
ST.canCall = () => ST.phone() === 3 && has('anhdu', 'cassette1', 'cassette2', 'cassette2b', 'cassette3', 'thumai', 'thuvy', 'notethu', 'toinay');
const ask = (t, p, list) => new Promise(r => { $('goiso').textContent = t; $('goichu').textContent = p; $('goinut').replaceChildren(...list.map(([n, v]) => { const b = el('button', 'nut', n); b.onclick = () => { $('goinut').replaceChildren(); r(v); }; return b; })); UI.show('goi'); $('goinut').firstChild.focus(); });
ST.choose = async () => { UI.hush(); G.unlock(); ST.back = 1; const v = await ask('Bản nhận lỗi của Vy', 'Trong thư, Vy xin An đừng kể với Mai và Thư. Nhưng hai người họ vẫn đang tin vào phiên bản sai.', [['Bỏ vào hộp thư tầng 4, để Mai và Thư cùng biết', 'tra'], ['Giữ kín cho Vy, mang về', 'giu'], ['Để lát nữa', '']]); ST.back = 0; v ? ST.end(v) : G.resume(); };
ST.end = async kind => {
  ST.save(); skip = 0; UI.hush(); UI.stopTape(); UI.show('phim'); G.unlock(); AU.paper(); await wait(500); say(kind === 'giu' ? 'Cậu ấy đã xin như vậy. Mình giữ.' : 'Mai, Thư... tới lượt hai cậu đọc.'); await wait(3200); await fade(1);
  // hành lang nhìn lần cuối, đèn tắt dần
  G.enter('floor4', .2, 1.4, 0); const L = G.level, d4 = L.doors.find(d => d.id === '402'); d4.t = d4.a = d4.max; const c = G.cine = { x: .15, y: 1.56, z: -1.4, yaw: 0, pitch: -.02, step(dt) { c.z += dt * .22; } }; const lamps = L.em.filter(e => Math.abs(e.p.x) < .1 && e.p.y > 2.9 && e.p.z > -30 && e.p.z < 0).sort((a, b) => a.p.z - b.p.z), old = lamps.map(e => [e, e.ia, e.fl, e.e0]); for (const e of lamps) { e.ia = 7; e.fl = 0; e.e0 = 3.4; } UI.hush(); await fade(0, 1400); await wait(1600); for (const e of lamps) { e.dead = 1; AU.click(); FX.amt.value *= .74; await wait(950); } await wait(1100); await fade(1, 700); for (const [e, a, b, q] of old) { e.ia = a; e.fl = b; e.e0 = q; e.dead = 0; }
  // ngoài cổng, trời hửng sáng, máy xúc đã bật đèn, ô cửa 402 tắt
  G.enter('gate', .8, 14, 0); ST.dawn(.62); FX.amt.value = .3; G.cine = { x: 2.2, y: 1.62, z: 17.6, yaw: .1, pitch: .19 }; const w = G.level.em.find(e => e.p.x === 8); skip = 0; await fade(0, 1400); await wait(2600); w.dead = 1; G.lone.userData.u.uEA.value = 0; AU.click(); FX.amt.value = .12; await wait(2400);
  if (kind === 'giu') { say('Vậy là chỉ còn mình biết.'); await wait(3600); AU.rumble(); await wait(1500); return ST.card(1); }
  if (ST.canCall()) { const yes = await ask('0404 406 402', 'Ba mảnh giấy ghép lại thành một số điện thoại cũ.', [['Gọi cho Vy', 1], ['Cất số đi', 0]]); if (yes) return ST.call(); }
  ST.card(0, ST.canCall() ? 'Số của Vy vẫn nằm trong túi áo.' : ST.phone() < 3 ? `Mới tìm được ${ST.phone()} trên 3 mảnh số điện thoại của Vy.` : 'Đã đủ số điện thoại, nhưng còn vài lá thư hoặc cassette chưa mở.'); };
ST.call = async () => { const T = async (who, t, au, gap) => { const a = AU.voice(au); a.volume = AU.loud(); a.play().catch(() => 0); UI.say(who, t); await wait(gap); UI.hush(); };
  skip = 0; $('goichu').textContent = 'Đang gọi...'; UI.show('goi'); for (let i = 0; i < 3; i++) { AU.ring(); await wait(2700); } $('goichu').textContent = ''; await wait(2200); UI.show('phim'); FX.amt.value = .04; AU.eng(.12); await T('vy', 'Alo?', 'goi-alo', 3600); await T('an', 'Mình đã vào 402 rồi.', 'goi-an', 3400); await wait(3800); await T('vy', 'Ừ... mình biết sẽ có ngày cậu mở nó.', 'goi-vy', 5200); AU.eng(0); G.lone.userData.u.uEA.value = .85; G.memory(true, true); AU.remember(true); await wait(5200); ST.card(2); };
ST.card = (i, more = '') => { const k = G.KET[i]; ST.mem = [...new Set([...ST.kets(), k.n])]; try { localStorage.setItem('t4-ket', JSON.stringify(ST.mem)); } catch { } $('ketten').textContent = k.n; $('ketchu').textContent = k.t; $('ketdem').textContent = `${more}${more ? ' ' : ''}Đã mở ${ST.kets().length} trên 3 kết, tìm thấy ${G.S.found.length} trên ${Object.keys(G.DOCS).length} món.`; $('ket-lai').hidden = ST.free || !ST.load(); UI.hush(); UI.show('ket'); };

/* ---------- Âm thanh ---------- */
AU.loud = () => Math.min(1, AU.vol * 1.5); AU.voice = n => { const a = new Audio(`voice/${n}.mp3`); a.volume = AU.loud(); return a; };
AU.eng = v => { if (!AU.on) return; if (!AU.en) { const c = AU.c, g = AU.en = c.createGain(), f = c.createBiquadFilter(), n = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(), lf = c.createOscillator(), lg = c.createGain(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 210; for (const q of [31, 46.5, 62.4]) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sawtooth'; o.frequency.value = q; og.gain.value = .3; o.connect(og).connect(f); o.start(); } n.buffer = AU.nb; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 130; ng.gain.value = .8; n.connect(nf).connect(ng).connect(f); n.start(); lf.frequency.value = 7.3; lg.gain.value = .12; lf.connect(lg).connect(ng.gain); lf.start(); f.connect(g).connect(AU.g); } AU.set(AU.en.gain, v, .8); };
AU.rumble = () => { AU.puff(60, 2.6, 1.5, .6); AU.puff(110, 1.6, .9, .7); AU.blip(38, 1.8, .4, 'sawtooth', 30); };
