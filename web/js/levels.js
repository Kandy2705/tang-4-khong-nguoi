/* levels.js: bốn khu vực, dựng theo mô tả môi trường trong kịch bản */
'use strict';
const PI = Math.PI, H2 = PI / 2;
class Level {
  constructor(id) { this.id = id; this.g = new T.Group(); this.b = new Builder(); this.items = []; this.em = []; this.zones = []; this.doors = []; this.upd = []; this.drops = []; this.env = {}; G.levels[id] = this; }
  item(id, x, y, z, r, label, o = {}) { const it = { id, p: V3(x, y, z), r, label, on: true, ...o }; this.items.push(it); return it; }
  zone(id, x0, x1, z0, z1, o = {}) { this.zones.push({ id, x0, x1, z0, z1, ...o }); }
  /* đèn: a/ia lúc hiện tại, b/ib trong ký ức; box giới hạn ánh sáng trong phòng */
  light(o) { this.em.push({ fl: 0, d: 14, ...o, p: V3(...o.p), a: col(o.a || '#bfe0dc'), b: col(o.b || '#ffc27a'), ia: o.ia || 0, ib: o.ib || 0, k: 1, cur: 0 }); return this.em[this.em.length - 1]; }
  door(o) {
    const w = o.w || .95, h = 2.1, c = { x: o.x, z: o.z, ry: o.ry || 0 };
    this.b.at(o.x, 0, o.z, c.ry, b => { PR.frame(b, w, h, o.t || .24, o.fc || '#4b7f6e'); if (o.vent !== false) PR.bongGio(b, 4, 1, 0, h + .12, 0); if (o.sill !== false) b.box(G.m.pl, w + .06, .012, .26, 0, 0, 0, { c: '#8a8576' }); });
    const piv = new T.Vector3(-w / 2, 0, o.lz ?? -.06).applyAxisAngle(V3(0, 1, 0), c.ry), g = G.piece(this.g, o.x + piv.x, .012, o.z + piv.z, c.ry, b => { (o.leaf || PR.leaf)(b, w, h - .015, { c: o.c }); });
    this.b.at(o.x, 0, o.z, c.ry, b => { if (o.plate) b.quad(o.plate, .36, .225, -w / 2 - .34, 1.72, o.pz ?? .132); });
    const mid = V3(o.x, 1.05, o.z), cd = this.b; let sol; this.b.at(o.x, 0, o.z, c.ry, b => { sol = b.solid(0, 0, w, .1); });
    const D = { id: o.id, g, ry: c.ry, a: o.open || 0, t: o.open || 0, max: o.max || 1.75, sol, locked: o.locked }; sol.on = !(D.t > .5); this.doors.push(D);
    if (o.label !== false) D.item = this.item('door:' + o.id, mid.x, mid.y, mid.z, .55, '', { door: D, name: o.label, any: true }); return D;
  }
  done() { this.b.build(this.g); this.col = this.b.col; this.b = null; this.g.visible = false; G.scene.add(this.g); }
}
G.Level = Level;
const paperMat = (o, d) => G.decal(X.paper(o), d);
const sc4 = ['#3b5fa6', '#c04a32', '#e0a63a', '#4d9c86'];
const tubeA = '#cfe6dd', tubeB = '#ffe7c6';

/* thành phố phía xa, dùng chung cho tầng 4 và sân thượng */
function skyline(b, seed, y, o = {}) {
  const r = G.rng(seed); if (!G.m.city) { const g = cv(512), e = cv(512); g.fillStyle = '#2b3236'; g.fillRect(0, 0, 512, 512); e.fillStyle = '#000'; e.fillRect(0, 0, 512, 512); const q = G.rng(5); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const l = q(); g.fillStyle = '#1a2024'; g.fillRect(x * 32 + 8, y * 32 + 8, 16, 18); if (l < .2) { e.fillStyle = ['#ffcf8a', '#ffe3b4', '#bfe0e6', '#ffb767'][q() * 4 | 0]; e.globalAlpha = .4 + q() * .6; e.fillRect(x * 32 + 8, y * 32 + 8, 16, 18); e.globalAlpha = 1; } } G.m.city = G.mat({ map: tex(g, { rep: [0.058, 0.058] }), emMap: tex(e, { rep: [0.058, 0.058] }), em: '#fff', ea: .55, eb: 1.1, dust: 0, cast: false, recv: false, tb: '#c98a70' }); }
  for (let i = 0; i < (o.n || 90); i++) { const a = r() * 6.283, d = 46 + r() * 110, w = o.low ? 4 + r() * 6 : 7 + r() * 9, h = o.low ? 14 + r() * 9 : 6 + r() * r() * 32; const x = Math.cos(a) * d + (o.x || 0), z = Math.sin(a) * d + (o.z || 0); b.add(G.m.city, boxGeo(+w.toFixed(0), +h.toFixed(0), 8, 0), x, y + h / 2, z, { ry: r() * .6 }); }
}

/* ============ CỔNG ============ */
function buildGate() {
  const L = new Level('gate'), b = L.b, m = G.m, wall = m.wOut;
  L.env = { ambA: ['#182429', '#33474f'], ambB: ['#5b5048', '#a08e7c'], fogA: '#131d21', fogB: '#c98d55', fog: [.017, .006], rain: 1, keep: null, dir: { v: [-9, 14, 16], A: [.34, .48, .56], B: [2.7, 1.8, 1.15], b: [-20, 20, -14, 18, 0, 17] }, key: [4.6, 4.3, 8.2], spl: [-9, 9, -4, 15] };
  b.flat(m.fYard, -90, -90, 90, 90, 0, 1, 5, { noE: 1 }); skyline(b, 61, -9, { n: 120, low: 1 }); skyline(b, 62, -4, { n: 40 });
  // tòa nhà: 7 gian, 4 tầng
  const Z = -6, FH = 3.2, ops = arr(4, () => []); const bay = i => -12 + i * 4;
  for (let f = 0; f < 4; f++) { for (let i = 0; i < 7; i++) if (i !== 3) ops[f].push({ s: bay(i) - 1 + 14, w: 2, y0: .95, y1: 2.35 }); if (f) ops[f].push({ s: 13.2, w: 1.6, y0: .5, y1: 2.9 }); else ops[f].push({ s: 12.9, w: 2.2, y0: 0, y1: 2.4 }); b.wall(wall, -14, Z, 14, Z, FH, ops[f], { y0: f * FH, solid: f === 0 }); }
  b.wall(wall, 14, Z, 14, Z - 10, 12.8, [], { solid: false, uh: 3.2 }); b.wall(wall, -14, Z - 10, -14, Z, 12.8, [], { solid: false, uh: 3.2 });
  const dark = G.decal(X.neutral(.6, .3, 1, 1), { ta: '#0a0e10', tb: '#0a0e10', dust: 0 }), lit = G.glowMat('#ffbf6a', 0, 1.5), lone = G.glowMat('#ffb35e', .85, 1.5), cold = G.glowMat('#9fc9c4', .045, 1.4); G.lone = lone;
  const r = G.rng(17);
  for (let f = 0; f < 4; f++) for (let i = 0; i < 7; i++) { if (i === 3) continue; const x = bay(i), y = f * FH + .95, is402 = f === 3 && i === 5; b.at(x, y, Z, 0, () => {
    b.quad(is402 ? lone : r() < .62 ? lit : cold, 2, 1.4, 0, .7, -.34); b.box(m.paint, 2.24, .07, .34, 0, -.07, .1, { c: '#c9b987' }); b.box(m.paint, 2.3, .06, .5, 0, 1.48, .2, { c: '#c9b987' }); b.box(m.paint, .05, 1.4, .06, 0, 0, -.03, { c: '#4f8573' });
    for (let k = 1; k < 13; k++) b.cyl(m.iron, .009, .009, 1.4, -1 + k * 2 / 13, 0, .02, { c: '#3f4c48', seg: 5 }); for (const q of [.4, 1]) b.box(m.iron, 2, .025, .012, 0, q, .02, { c: '#3f4c48', r: 0 });
    for (const s of [-1, 1]) { const a = r() < .75 ? 1.25 + r() * .5 : .3 + r() * .5; b.at(s * 1.02, 0, .04, 0, () => b.at(0, 0, 0, s * (PI - a), () => { const c = '#4f8573'; b.box(m.paint, .92, .06, .03, s * -.46, 0, 0, { c }); b.box(m.paint, .92, .06, .03, s * -.46, 1.32, 0, { c }); for (const q of [.03, .89]) b.box(m.paint, .06, 1.38, .03, s * -q, 0, 0, { c }); for (let k = 0; k < 15; k++) b.box(m.paint, .84, .07, .008, s * -.46, .06 + k * .083, 0, { c, rx: -.6, r: 0 }); })); } if (r() < .22) { b.box(m.metal, .78, .52, .3, r() < .5 ? -.5 : .5, -.72, .22, { c: '#b9beb6', r: .02 }); } }); }
  for (let f = 1; f < 4; f++) { PR.bongGio(b, 8, 12, 0, f * FH + .5, Z + .04, { c: '#cdbd88' }); b.quad(f === 3 ? cold : lit, 1.6, 2.4, 0, f * FH + 1.7, Z - .5); }
  for (let f = 1; f <= 4; f++) b.box(m.paint, 28.4, .22, .34, 0, f * FH - .11, Z + .12, { c: '#c4b178' }); for (const x of [-14, -10, -6, -2, 2, 6, 10, 14]) b.box(wall, .42, 12.8, .26, x, 0, Z + .1, { r: .01 });
  b.box(m.paint, 28.8, .16, .7, 0, 12.8, Z + .2, { c: '#b9a870' }); b.box(wall, 28.4, .9, .2, 0, 12.9, Z + .1); b.at(-8, 13, Z - 5, .2, () => PR.tank(b)); b.at(5, 13, Z - 4, 0, () => PR.tank(b)); b.at(-3, 13, Z - 3, .5, () => PR.antenna(b, 3.4)); b.at(10, 13, Z - 2, -.4, () => PR.antenna(b, 2.6));
  // mái hiên, cửa vào
  b.box(m.paint, 5, .2, 2.6, 0, 2.95, Z + 1.3, { c: '#c4b178' }); for (const x of [-2.1, 2.1]) { b.box(wall, .3, 2.95, .3, x, 0, Z + 2.3); b.solid(x, Z + 2.3, .34, .34); } b.box(m.paint, 5.2, .15, 3, 0, 0, Z + 1.4, { c: '#8f897a' });
  const nha = G.decal(X.plate('NHÀ B4', '', { w: 1024, h: 256, fs: 170 }), { r: .3, dust: 0 }); b.box(m.metal, 2.5, .64, .04, 0, 3.2, Z + 2.5, { c: '#1b3b86' }); b.quad(nha, 2.46, .61, 0, 3.52, Z + 2.53);
  b.at(-.02, .15, Z, 0, () => { PR.frame(b, 2.2, 2.25, .24); }); b.quad(m.black, 2.2, 2.4, 0, 1.2, Z - 1.6); const doorGlow = G.glowMat('#5fae8a', .10, 0); b.quad(doorGlow, 2.2, 2.3, 0, 1.15, Z - 1.5);
  const lf = G.piece(L.g, -1.1, .16, Z + .02, 0, q => PR.leaf(q, 1.09, 2.2)); lf.rotation.y = .5; const lf2 = G.piece(L.g, 1.1, .16, Z + .02, PI, q => PR.leaf(q, 1.09, 2.2)); lf2.rotation.y = PI - .22;
  const tb = paperMat({ w: 420, h: 560, f: F.may, h1: 'THÔNG BÁO', hs: 46, hf: F.sign, hw: 800, hc: '#a52820', al: 'center', y: 50, t: 'Tòa B4 sẽ bị tháo dỡ vào sáng mai.\n\nĐề nghị không ai ở lại trong tòa nhà sau 22 giờ đêm nay.', fs: 27, fn: g => X.stamp(g, 300, 450, 1.1) }, { only: 1 }); G.m.tb = tb; b.quad(tb, .46, .62, 1.62, 1.62, Z + .02);
  // cổng và hàng rào
  const gz = 9.4; for (const x of [-2.6, 2.6]) { b.box(wall, .62, 3, .62, x, 0, gz, { r: .02 }); b.box(m.paint, .78, .14, .78, x, 3, gz, { c: '#c4b178' }); b.solid(x, gz, .64, .64); } b.box(m.iron, 5.8, .1, .12, 0, 3.24, gz, { c: '#5a4636' }); b.box(m.iron, 5.8, .1, .12, 0, 4.02, gz, { c: '#5a4636' });
  const sg = X.plate('KÝ TÚC XÁ B4', '', { w: 1400, h: 230, fs: 150 }); b.box(m.iron, 4.6, .7, .05, 0, 3.32, gz, { c: '#4a3a30' }); b.quad(G.decal(sg, { r: .35, dust: 0 }), 4.52, .66, 0, 3.67, gz + .035);
  const gate = (q, w) => { const c = '#4a5a56'; for (const y of [.12, 1.1, 2.1]) q.box(m.iron, w, .06, .05, w / 2, y, 0, { c }); for (const x of [0, w]) q.box(m.iron, .06, 2.3, .06, x, .06, 0, { c }); for (let i = 1; i < 14; i++) q.cyl(m.iron, .011, .011, 2.3 + Math.sin(i / 14 * PI) * .16, i * w / 14, .08, 0, { c, seg: 6 }); for (let i = 0; i < 4; i++) q.tor(m.iron, .13, .009, .3 + i * .54, 1.6, 0, { c, b: 18, a: 5 }); };
  G.piece(L.g, -2.28, 0, gz, 1.18, q => gate(q, 2.2)); G.piece(L.g, 2.28, 0, gz, PI - .86, q => gate(q, 2.2));
  for (const s of [-1, 1]) { b.box(wall, 15, .9, .22, s * 10.4, 0, gz); b.solid(s * 10.4, gz, 15, .4); for (let i = 0; i < 48; i++) b.cyl(m.iron, .012, .012, 1.3, s * (3.2 + i * .3), .9, gz, { c: '#4a5a56', seg: 5 }); for (const y of [1.1, 2]) b.box(m.iron, 15, .04, .03, s * 10.4, y, gz, { c: '#4a5a56' }); }
  // đèn đường
  b.cyl(m.iron, .06, .09, 4.6, 4.6, 0, 8.2, { c: '#5b6663' }); b.tube(m.iron, [[4.6, 4.6, 8.2], [4.5, 4.95, 8.2], [3.9, 5, 8.2], [3.6, 4.9, 8.2]], .035, { }); b.cyl(m.iron, .05, .24, .14, 3.55, 4.76, 8.2, { c: '#3f6d61' }); const lamp = G.glowMat('#ffd9a0', 5, 7); b.sph(lamp, .075, 3.55, 4.74, 8.2); L.light({ p: [3.55, 4.55, 8.2], a: '#ffd2a0', ia: 34, b: '#ffc27a', ib: 26, d: 20, fl: 2, mat: lamp, spr: 1.5 }); b.solid(4.6, 8.2, .3, .3);
  L.light({ p: [0, 2.5, Z + 1.6], a: '#8fd0b0', ia: 2.2, b: '#ffc27a', ib: 16, d: 9, fl: 1 }); L.light({ p: [8, 10.9, Z + 1.4], a: '#ffb35e', ia: 7, b: '#ffb35e', ib: 8, d: 7, spr: 0 });
  b.at(-7.6, 0, 1.2, .5, () => PR.excavator(b)); for (let i = 0; i < 4; i++) { const x = 5.2 + i * 1.7, z = 1.4 + i * .4; b.cyl(m.plA, .04, .05, 1, x, 0, z, { c: i % 2 ? '#c23a2a' : '#e2ded0' }); b.cyl(m.plA, .17, .19, .05, x, 0, z, { c: '#2a2c2c' }); if (i < 3) for (let k = 0; k < 6; k++) b.box(m.plA, .3, .07, .006, x + .16 + k * .29, .82 - Math.sin((k + .5) / 6 * PI) * .09, z + (k + .5) * .067, { c: k % 2 ? '#e6e2d4' : '#c23a2a', ry: -.23, r: 0 }); }
  b.at(9.2, 0, -1.2, 0, () => PR.tree(b, 8.5, 3)); b.at(-13, 0, -1, 0, () => PR.tree(b, 9.5, 8)); b.at(12, 0, 6, 0, () => PR.tree(b, 7, 12)); b.at(-10.5, 0, 11.8, 0, () => PR.tree(b, 7.5, 19)); b.at(20, 0, -12, 0, () => PR.tree(b, 14, 23)); b.at(-21, 0, -12, 0, () => PR.tree(b, 14, 27));
  for (let i = 0; i < 5; i++) { b.at(-5.6 - i * .62, 0, -4.6, .12, () => { PR.bike(b, ['#a5382a', '#3b5fa6', '#4d9c86', '#e0a63a', '#6a6f72'][i]); }); }
  { const g = G.glowMat('#ffe9c0', 0, 0); b.sph(g, .09, -6.35, 2.75, 1.05, { a: 10, b: 8 }); b.sph(g, .09, -6.05, 2.75, .52, { a: 10, b: 8 }); L.may = L.light({ p: [-5.6, 2.7, 1.2], a: '#ffe2b0', ia: 0, b: '#000', ib: 0, d: 16, mat: g, spr: 1.4 }); }
  L.item('thongbao', 1.62, 1.6, Z + .05, .35, 'Đọc thông báo', { doc: 'thongbao' }); L.item('go:sanh', 0, 1.3, Z, .8, 'Vào ký túc xá', { go: ['lobby', 0, 3.9, 0] });
  L.zone('cong', -40, 40, -40, 40, { plate: 'B4', name: 'Cổng ký túc xá' });
  b.solid(-20, 14.6, 60, .2); L.bounds = [-9, 9, -5.6, 15]; L.floorT = 'wet'; L.done(); return L;
}

/* ============ SẢNH ============ */
function buildLobby() {
  const L = new Level('lobby'), b = L.b, m = G.m, h = 3.2;
  L.env = { mb: 1.3, ambA: ['#1b2926', '#30443f'], ambB: ['#75684f', '#a8977a'], fogA: '#0d1614', fogB: '#7a5630', fog: [.03, .01], rain: 1, keep: [-10.6, 6.2, -14, 5.1], dir: { v: [3, 5, 9], A: [.34, .5, .56], B: [3.2, 1.8, .9], b: [-7, 7, -8, 7, 0, 4] }, key: [0, 2, 8] };
  b.room(-6, -7, 6, 5, h, { wall: m.wSanh, floor: m.fSanh, ceil: m.ceil }, { n: [{ c: 3.6, w: 2.2, y1: 2.55 }], s: [{ c: 0, w: 2.2, y1: 2.4 }, { c: -4, w: 1.8, y0: .95, y1: 2.3 }, { c: 4, w: 1.8, y0: .95, y1: 2.3 }], w: [{ c: -.6, w: .95, y1: 2.32 }, { c: -3.2, w: 1.7, y0: 1.05, y1: 2.1 }] });
  for (const x of [-4, 4]) b.at(x, .95, 5.08, PI, () => PR.window(b, 1.8, 1.35)); b.at(0, 0, 5.1, PI, () => PR.frame(b, 2.2, 2.4)); b.solid(0, 5.3, 2.4, .2);
  b.flat(m.fYard, -14, 5.2, 14, 22, 0, 1, 5, { noE: 1 });
  const lf = G.piece(L.g, 1.1, .01, 5.1, PI, q => PR.leaf(q, 1.08, 2.3)); lf.rotation.y = PI - .9; const lf2 = G.piece(L.g, -1.1, .01, 5.1, 0, q => PR.leaf(q, 1.08, 2.3)); lf2.rotation.y = .06;
  // phòng bảo vệ
  b.room(-9.6, -5, -6.2, .8, h, { wall: m.wThu, floor: m.fRoom, ceil: m.ceil }, { e: [{ c: -.6, w: .95, y1: 2.32 }, { c: -3.2, w: 1.7, y0: 1.05, y1: 2.1 }] });
  b.at(-6.1, 1.05, -3.2, H2, () => { PR.frame(b, 1.7, 1.05, .24); b.quad(m.glass, 1.7, 1.05, 0, .52, 0, { c: '#9fc4bc' }); b.box(m.wood, 1.9, .04, .5, 0, -.04, .1); });
  L.door({ id: 'baove', x: -6.1, z: -.6, ry: H2, label: 'cửa phòng bảo vệ', open: 1.5 });
  b.at(-9.2, 0, -3, H2, () => { PR.desk(b, 1.3, .62, { dr: 1 }); b.at(-.42, .75, -.05, .3, () => PR.radio(b)); b.box(m.pl, .34, .3, .3, .4, .75, -.1, { c: '#3a3d3e', r: .02 }); b.quad(m.black, .26, .2, .38, .91, .055); PR.mug(b, '#cfd8d2', .08, .75, .14); }); b.at(-8.4, 0, -3, -.5, () => PR.stool(b, '#3f6f8f'));
  b.at(-8.5, 0, .28, 0, () => PR.bed(b, { single: 1, c: '#7a8a80', mat: G.plaidA })); b.at(-9.25, 0, -1.4, H2, () => PR.locker(b, { c: '#6f857c' }));
  const hd = X.paper({ w: 420, h: 300, f: F.thu, fs: 34, t: 'Nguồn phụ cầu thang: gắn cầu chì dự phòng, bật CB-2 trước, sau đó CB-1.', y: 40 }); b.quad(G.decal(hd), .32, .23, -9.585, 1.5, -3.1, { ry: H2 });
  b.at(-8.95, .752, -2.55, .5, () => { b.cyl(m.pl, .014, .014, .07, 0, .014, 0, { rz: H2, c: '#e8e4d6' }); b.cyl(m.metal, .0155, .0155, .012, -.034, .043, 0, { rz: H2, c: '#c9a24a' }); b.cyl(m.metal, .0155, .0155, .012, .034, .043, 0, { rz: H2, c: '#c9a24a' }); });
  const gb = G.glowMat('#ffcf96', .35, 7); b.at(-7.9, h, -2.2, 0, () => PR.bulb(b, gb)); L.light({ p: [-7.9, 2.45, -2.2], a: '#ffc58a', ia: 3.2, b: '#ffc27a', ib: 11, d: 8, fl: 1, mat: gb, box: [[-9.7, 0, -5.1], [-6.0, 3.3, .9]], spr: .5 });
  // quầy trực
  b.at(-2.9, 0, -4.3, 0, () => { const w = m.wood; b.box(w, 3, 1.02, .08, 0, 0, .32); b.box(w, 3.12, .045, .5, 0, 1.02, .22, { r: .015 }); b.box(w, 2.9, .035, .62, 0, .72, -.05); for (let i = 0; i < 6; i++) b.box(w, .4, .7, .02, -1.24 + i * .496, .16, .365, { r: .01 }); b.box(w, .08, 1.02, .8, -1.46, 0, -.05); b.box(w, .08, 1.02, .8, 1.46, 0, -.05); b.solid(0, .1, 3.1, .8);
    b.at(-.75, 1.066, .2, .12, () => { b.box(m.cloth, .44, .02, .31, 0, 0, 0, { c: '#7a2f28', r: .004 }); b.quad(paperMat({ w: 512, h: 360, oly: 1, f: F.thu, fs: 25, h1: 'Sổ trực tòa B4', hs: 30, hf: F.thu, t: 'Tầng 2: đã trả phòng, khóa.\nTầng 3: đã trả phòng, khóa.\nTầng 4: điện chập chờn.\nPhòng 402 – niêm phong.\nKhông tự ý mở.', y: 14 }), .42, .29, 0, .0225, 0, { rx: -H2 }); });
    b.at(.05, 1.066, .25, -.2, () => b.quad(paperMat({ w: 420, h: 560, f: F.may, h1: 'Tầng 4, danh sách cư dân', hs: 30, hf: F.sign, t: '401  đã rời đi\n402  niêm phong\n403  đã rời đi\n404  Mai, đã rời đi\n405  đã rời đi\n406  Thư, đã rời đi', fs: 25 }), .21, .29, 0, .002, 0, { rx: -H2 })); PR.mug(b, '#d8d4c4', 1.1, 1.066, .2); b.cyl(m.pl, .05, .05, .11, .9, 1.066, .12, { c: '#3a5a52' }); for (let i = 0; i < 4; i++) b.rod(m.pl, [.9 + i * .012, 1.09, .12], [.87 + i * .03, 1.24, .1], .004, { c: ['#b23a2c', '#2f5f9f', '#222', '#c9a24a'][i] }); b.at(1.1, .755, -.1, 0, () => PR.books(b, .5, 5)); });
  L.torch = G.piece(L.g, -2.35, 1.09, -4.02, .7, q => { q.cyl(m.metal, .022, .022, .16, 0, -.08, 0, { rz: H2, c: '#8b9596' }); q.cyl(m.metal, .036, .024, .06, -.1, -.03, 0, { rz: H2, c: '#a9b2b2' }); });
  // hộp thư
  b.at(-2.9, 0, -6.98, 0, () => { b.box(m.iron, 2.7, 1.06, .2, 0, .98, .1, { c: '#587a70' }); const r = G.rng(4); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = -1.18 + i * .295, y = 1.01 + j * .255; b.box(m.iron, .275, .235, .014, x, y, .205, { c: '#6f9488', rz: r() < .1 ? .04 : 0 }); b.box(m.black, .15, .012, .004, x, y + .175, .213, { r: 0 }); b.box(m.pl, .09, .035, .003, x, y + .1, .213, { c: '#e0dcc8', r: 0 }); b.cyl(m.metal, .008, .008, .01, x + .1, y + .05, .21, { rx: H2, c: '#b9a26a', seg: 8 }); } });
  const env = X.paper({ w: 420, h: 280, bg: '#d9c79a', f: F.vy, fs: 40, t: '402', p: 170, y: 100 }); b.quad(G.decal(env), .25, .165, -2.27, 1.72, -6.735, { rz: -.14, rx: -.1 }); b.quad(paperMat({ w: 420, h: 560, f: F.may, h1: 'BIÊN BẢN NIÊM PHONG', hs: 34, hf: F.sign, hw: 800, al: 'center', t: 'Phòng 402, tầng 4, tòa B4.\n\nLý do: phục vụ kiểm tra sự cố điện.\n\nCửa khóa, đã dán giấy niêm phong.', fs: 26, fn: g => X.stamp(g, 300, 460) }), .21, .28, -4.75, 1.62, -6.985);
  b.quad(G.m.tb, .46, .62, -.15, 1.75, -6.985);
  // đồng hồ chết
  b.add(m.pl, cylGeo(.19, .19, .04, 30), -.15, 2.55, -6.97, { rx: H2, c: '#8f3a2c' }); b.add(m.pl, cylGeo(.165, .165, .045, 30), -.15, 2.55, -6.965, { rx: H2, c: '#e6e2d2' }); b.box(m.black, .01, .1, .004, -.12, 2.55, -6.938, { rz: -.9, r: 0 }); b.box(m.black, .007, .13, .004, -.18, 2.56, -6.936, { rz: .5, r: 0 });
  // bảng điện
  b.at(1.35, 1.1, -6.98, 0, () => { b.box(m.iron, .62, .84, .1, 0, 0, .05, { c: '#59635f' }); b.box(m.black, .54, .76, .01, 0, .04, .1); b.box(m.pl, .13, .2, .05, -.16, .5, .12, { c: '#d9d4c2' }); for (const x of [0, .16]) { b.box(m.pl, .11, .24, .06, x, .44, .125, { c: '#1f2426' }); } b.quad(G.decal(X.plate('CB-1', '', { w: 256, h: 110, fs: 60 })), .11, .047, 0, .38, .11); b.quad(G.decal(X.plate('CB-2', '', { w: 256, h: 110, fs: 60 })), .11, .047, .16, .38, .11); for (let i = 0; i < 5; i++) b.tube(m.pl, [[-.2 + i * .1, .33, .11], [-.22 + i * .11, .2, .14], [-.18 + i * .09, .06, .11]], .006, { c: ['#b23a2c', '#2f5f9f', '#c9a24a', '#222', '#4d9c86'][i], seg: 10 }); b.at(-.31, 0, .1, -2.1, () => b.box(m.iron, .62, .84, .015, .31, 0, 0, { c: '#59635f' })); for (const x of [-.2, 0, .2]) b.cyl(m.pl, .012, .012, 1.3, x, .84, .03, { c: '#8a8f8a', seg: 8 }); });
  L.fuse = G.piece(L.g, 1.19, 1.7, -6.83, 0, q => { q.cyl(m.pl, .022, .022, .12, 0, -.06, 0, { c: '#f0ece0' }); q.cyl(m.metal, .024, .024, .02, 0, -.07, 0, { c: '#c9a24a' }); q.cyl(m.metal, .024, .024, .02, 0, .05, 0, { c: '#c9a24a' }); }); L.fuse.visible = false;
  L.sw = [1.35, 1.51].map(x => { const g = G.piece(L.g, x, 1.66, -6.82, 0, q => q.box(m.pl, .035, .09, .035, 0, -.045, .02, { c: '#c23a2a' })); g.rotation.x = .55; return g; });
  const led = G.glowMat('#ff4a30', 1.6, 0), ledOK = G.glowMat('#58e08a', 0, 0); b.sph(led, .012, 1.12, 1.9, -6.87, { a: 8, b: 6 }); b.sph(ledOK, .012, 1.16, 1.9, -6.87, { a: 8, b: 6 }); L.led = [led, ledOK];
  // bảng tin, ghế băng
  b.at(5.985, 0, -2.2, -H2, () => { b.box(m.wood, 2.5, 1.3, .03, 0, 1, .015); b.box(m.cloth, 2.4, 1.2, .012, 0, 1.05, .03, { c: '#8f6f4a' }); const r = G.rng(31); for (let i = 0; i < 9; i++) b.quad(m.clothA, .18 + r() * .1, .24 + r() * .06, -1 + i * .25, 1.35 + r() * .55, .042 + i * .0006, { c: ['#d8d2bd', '#cfd6cf', '#d9c79a', '#c9b0a0'][r() * 4 | 0], rz: (r() - .5) * .3 }); for (let i = 0; i < 6; i++) b.quad(G.decal(X.polaroid(['gate', 'meal', 'bus', 'roof', 'model', 'gate'][i], ''), { only: 2 }), .24, .29, -.95 + i * .37, 1.68 + (i % 2) * .16, .044, { rz: (r() - .5) * .16 }); });
  for (const z of [-2.2, .9]) b.at(5.6, 0, z, -H2, () => { for (let i = 0; i < 4; i++) b.box(m.wood, 1.9, .025, .085, 0, .44, -.14 + i * .1); for (const x of [-.75, .75]) { b.box(m.iron, .04, .44, .36, x, 0, 0, { c: '#4a5553' }); } b.quad(m.blob, 2.4, .8, 0, .006, 0, { rx: -H2 }); b.solid(0, 0, 1.9, .45); });
  // nệm cũ, bàn ghế chất đống
  b.at(-4.9, 0, 3.7, .15, () => { for (let i = 0; i < 4; i++) b.box(m.clothA, 1.8, .15, .85, (i % 2) * .08, i * .155, 0, { c: ['#9aa79c', '#a88f78', '#8f9aa5', '#b3a88a'][i], r: .05, ry: (i % 2) * .05 }); b.box(m.clothA, .85, .14, 1.7, 1.15, .75, -.2, { rz: 1.35, c: '#a79c86', r: .05 }); b.solid(0, 0, 2.2, 1); }); b.at(4.9, 0, 3.6, 0, () => { PR.armchair(b, '#b9b4a2', { m: m.plA }); b.at(.02, .22, .02, .05, () => PR.armchair(b, '#b23a2c', { m: m.plA })); b.at(-.02, .44, .03, -.04, () => PR.armchair(b, '#b9b4a2', { m: m.plA })); }); b.at(5.3, 0, 2.4, 0, () => { PR.pot(b, .24); b.at(0, .1, 0, 0, () => PR.plant(b, 5, 1.6)); });
  // cầu thang
  b.room(2.5, -12.4, 4.7, -7.2, 5.6, { wall: m.wSanh }, { s: false }); b.flat(m.fSanh, 2.5, -7.9, 4.7, -7, 0, 1, 1.2, { noE: 1 }); b.at(3.6, 0, -7.1, 0, () => { for (const x of [-1.13, 1.13]) b.box(m.pl, .08, 2.62, .32, x, 0, 0, { c: '#8d8a78' }); b.box(m.pl, 2.34, .1, .32, 0, 2.53, 0, { c: '#8d8a78' }); });
  for (const x of [-4.95, 4.35]) { const q = .18; b.wall(m.wSanh, x - q, -.9 + q, x + q, -.9 + q, h, [], { solid: 0 }); b.wall(m.wSanh, x + q, -.9 + q, x + q, -.9 - q, h, [], { solid: 0 }); b.wall(m.wSanh, x + q, -.9 - q, x - q, -.9 - q, h, [], { solid: 0 }); b.wall(m.wSanh, x - q, -.9 - q, x - q, -.9 + q, h, [], { solid: 0 }); b.box(m.pl, .4, .1, .4, x, 0, -.9, { c: '#6d5a48' }); b.solid(x, -.9, .38, .38); }
  b.at(2.3, 0, -3.1, .5, () => { PR.carton(b, .5, .36, .42, { m: m.clothA }); b.at(.52, 0, .1, .4, () => PR.carton(b, .42, .3, .38, { m: m.clothA })); b.at(.1, .36, .02, .3, () => PR.carton(b, .4, .26, .34, { m: m.clothA, c: '#b99262' })); b.solid(.25, 0, 1, .6); }); b.at(-1.55, 0, 1.7, 1.1, () => { b.box(m.wood, 1.7, .04, .3, 0, .42, 0); for (const x of [-.7, .7]) b.box(m.wood, .06, .42, .26, x, 0, 0); b.quad(m.blob, 2, .7, 0, .006, 0, { rx: -H2 }); b.solid(0, 0, 1.2, .9); b.box(m.clothA, .4, .12, .3, -.4, .46, 0, { c: '#8f9aa5', r: .05, ry: .3 }); });
  b.tube(m.plB, arr(17, i => [-4 + i * .51, 3.1 - Math.sin(i / 16 * PI) * .16, .55]), .004, { c: '#3a2a1c', rs: 4, seg: 30 });
  for (let i = 0; i < 4; i++) b.at(1.75 + i * .5, 0, -.2 + i * .05, .5, () => PR.bike(b, ['#3b5fa6', '#c04a32', '#e0a63a', '#4d9c86'][i])); for (const [x, z, k] of [[-1.0, -6.6, 1], [2.1, -6.6, 2], [-.5, -4.2, 3]]) b.at(x, 0, z, k, () => { b.cyl(m.plB, .17, .13, .3, 0, 0, 0, { c: '#b5633f' }); b.at(0, .06, 0, 0, () => PR.plant(b, k + 7, 1.7)); }); for (let i = 0; i < 9; i++) b.at(-4 + i * 1.02, 2.98 - Math.sin(i / 8 * PI) * .16, .55, 0, () => { b.sph(m.plB, .1, 0, 0, 0, { c: sc4[i % 4] }); b.cyl(m.plB, .03, .03, .22, 0, -.11, 0, { c: '#e6d9a8' }); });
  b.rod(m.wood, [5.86, 2.7, -5.6], [5.2, 0, -5.6], .025); b.rod(m.wood, [5.86, 2.7, -5.15], [5.2, 0, -5.15], .025); for (let i = 1; i < 9; i++) b.rod(m.wood, [5.2 + i * .073, i * .3, -5.6], [5.2 + i * .073, i * .3, -5.15], .014);
  for (let i = 0; i < 16; i++) { const q = G.rng(i + 300); b.box(m.plA, .05 + q() * .13, .02 + q() * .03, .05 + q() * .1, 1.2 + q() * 2.6, 0, .2 + q() * 2, { c: '#b9b5a4', ry: q() * 3, r: .004 }); }
  for (let i = 0; i < 12; i++) { b.box(m.pl, 2.2, .17, .32, 3.6, i * .17, -7.95 - i * .29, { c: '#a59f8e', r: .006 }); b.box(m.pl, 2.2, .02, .04, 3.6, (i + 1) * .17 - .018, -7.8 - i * .29, { c: '#7a4634', r: 0 }); } b.box(m.pl, 2.2, .1, 1.3, 3.6, 1.95, -11.8, { c: '#a59f8e' });
  for (let i = 0; i < 12; i += 1) b.box(m.iron, .025, .85, .025, 2.62, .17 + i * .17, -7.95 - i * .29, { c: '#3f6d61' }); b.rod(m.wood, [2.62, 1.05, -7.9], [2.62, 2.95, -11.15], .03); b.solid(3.6, -8.2, 2.2, .3);
  const st = G.glowMat('#e2f2e4', 0, 5); b.at(3.6, 4.2, -9.6, 0, () => PR.tuyp(b, st)); L.stair = L.light({ p: [3.6, 3.7, -9.4], a: '#d3ecdf', ia: 0, b: '#ffd9a0', ib: 16, d: 12, fl: 2, mat: st, box: [[2.4, 0, -12.5], [4.8, 6, -5.6]], ma: 4 });
  // đèn thoát hiểm và đèn sảnh
  const ex = G.decal(X.paper({ w: 512, h: 170, bg: '#0f6b46', c: '#eafff2', f: F.sign, h1: 'LỐI THOÁT', hs: 84, hf: F.sign, hw: 800, al: 'center', y: 36, hc: '#eafff2' }), { em: '#6fffc0', ea: 1.4, eb: .7, dust: 0 }); b.box(m.pl, .74, .27, .08, 3.6, 2.72, -6.95, { c: '#1c2a24' }); b.quad(ex, .7, .235, 3.6, 2.855, -6.905); L.light({ p: [3.6, 2.5, -6.2], a: '#4fe0a0', ia: 5.2, b: '#ffd9a0', ib: 0, d: 11, box: [[-6.1, 0, -7.1], [6.1, 3.3, 5.1]], spr: 0 });
  for (const [x, z, a] of [[-1.6, -2.2, 1], [1.6, 1.4, 0]]) { const t = G.glowMat(a ? '#dff0ea' : '#ffe9c4', a ? .5 : 0, 5); b.at(x, h, z, 0, () => PR.tuyp(b, t)); L.light({ p: [x, 2.95, z], a: tubeA, ia: a ? 5 : 0, b: tubeB, ib: 14, d: 12, fl: a ? 3 : 0, mat: t, box: [[-6.1, 0, -7.1], [6.1, 3.3, 5.1]], ma: a ? 3 : 0 }); }
  L.light({ p: [0, 1.6, 6.2], a: '#ffcf9a', ia: 7, b: '#ffb765', ib: 10, d: 11 });
  b.at(0, h, -1, 0, () => PR.fan(b)); const fb = G.piece(L.g, 0, h - .42, -1, .3, q => PR.fanBlades(q)); L.upd.push(dt => { fb.rotation.y += dt * 5 * G.memP; });
  for (let i = 0; i < 9; i++) { const r = G.rng(i + 90); PR.litter(b, -2 + r() * 6, -5 + r() * 8, r() * 6); }
  b.at(-9.12, .753, -3.42, .3 + H2, () => { b.box(m.cloth, .15, .016, .21, 0, 0, 0, { c: '#2f5a4a', r: .003 }); b.quad(paperMat({ w: 300, h: 420, oly: 1, f: F.thu, fs: 26, t: 'Vy, phòng 402\n____ ___ 402', y: 60 }), .14, .2, 0, .0175, 0, { rx: -H2 }); });
  L.item('sotay', -9.12, .78, -3.42, .13, 'Xem sổ tay của cô Bình', { doc: 'sotay', zone: 'baove' }); L.item('hopthu4', -3.5, 1.86, -6.75, .22, 'Lấy bản nhận lỗi của Vy ra', { act: 'ketthuc', when: S => S.box && ['cassette3', 'nhanloi'].every(k => S.found.includes(k)) });
  L.item('denpin', -2.35, 1.09, -4.02, .16, 'Lấy đèn pin', { doc: 'denpin', act: 'torch' }); L.item('sotruc', -3.65, 1.07, -4.1, .24, 'Đọc sổ trực', { doc: 'sotruc' }); L.item('cudan', -2.85, 1.07, -4.05, .16, 'Xem danh sách cư dân', { doc: 'cudan' }); L.item('phongbi', -2.27, 1.72, -6.7, .17, 'Mở phong bì', { doc: 'phongbi' }); L.item('bienban402', -4.75, 1.62, -6.95, .2, 'Đọc biên bản niêm phong', { doc: 'bienban402' }); L.item('cauchi', -8.95, .78, -2.55, .14, 'Lấy cầu chì', { doc: 'cauchi', act: 'fuse', zone: 'baove' }); L.item('huongdan', -9.55, 1.5, -3.1, .2, 'Đọc giấy hướng dẫn', { doc: 'huongdan', zone: 'baove' });
  L.item('p-fuse', 1.19, 1.7, -6.82, .11, 'Gắn cầu chì', { act: 'putfuse' }); L.item('p-cb1', 1.35, 1.66, -6.8, .07, 'Gạt CB-1', { act: 'cb1' }); L.item('p-cb2', 1.51, 1.66, -6.8, .07, 'Gạt CB-2', { act: 'cb2' });
  L.item('go:tang4', 3.6, 1.2, -7.7, .8, 'Lên tầng 4', { act: 'up' }); L.item('go:cong', 0, 1.2, 5.1, .7, 'Ra cổng', { go: ['gate', 0, -4.6, PI] });
  L.zone('baove', -9.7, -6.1, -5.1, .9, { plate: 'BV', name: 'Phòng bảo vệ' }); L.zone('sanh', -6.1, 6.1, -7.1, 5.2, { plate: 'B4', name: 'Sảnh ký túc xá' }); L.bounds = [-9.4, 5.8, -8, 4.9]; L.done(); return L;
}
