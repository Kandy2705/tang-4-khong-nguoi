/* mats.js: bảng chất liệu dùng chung */
'use strict';
G.makeMats = () => {
  const m = G.m = {}, mk = G.mat, wl = (a, b, o) => { const t = X.wall(a, b, o); return mk({ ...t, bump: X.bWall, bs: .55, r: .86, rb: .7, dust: 0 }); };
  const P = '#d9dcd8'; // hiện tại mọi thứ ngả xám lạnh
  m.wHall = wl('#d8c68f', '#5d9384', { seed: 3, line: '#3f6d61' });
  m.wThu = wl('#cdd6c4', '#7d9fa6', { seed: 8, peel: .67, line: '#54777e' });
  m.wBep = wl('#e0d6b4', '#dfe3d8', { seed: 14, tile: 1, band: 1.6, peel: .68, line: '#4d8c7c' });
  m.wMai = wl('#e6cfa0', '#cf8f7a', { seed: 21, peel: .68, line: '#a5614f' });
  m.wVy = wl('#c9c8b4', '#6c8f82', { seed: 34, peel: .7, line: '#47695f' });
  m.wSanh = wl('#dcc88a', '#5d9384', { seed: 40, line: '#3f6d61' });
  m.wOut = wl('#d3b974', '#c4a55f', { seed: 52, band: .5, peel: .60, line: '#8d7440' });
  const ce = X.wall('#d9d6c6', '#d9d6c6', { seed: 60, band: 0, peel: .66 }); m.ceil = mk({ ...ce, bump: X.bWall, bs: .5, r: .95, dust: 0 });
  const gb = X.gachBong('#c9bfa2', '#3f6f66', '#b5673f', '#2f3a3a'); m.fHall = mk({ ...gb, bs: 1.4, r: .42, rb: .28, wet: 1, dust: 0, ta: '#b9beb9' });
  const gs = X.gachBong('#d2c6a6', '#a8553a', '#3f6f66', '#3a3330'); m.fSanh = mk({ ...gs, bs: 1.4, r: .42, rb: .28, wet: 1, dust: 0, ta: '#b9beb9' });
  m.fRoom = mk({ ...X.tile('#c9c2ab', 4), bs: 1.3, r: .5, rb: .34, wet: 1, dust: 0, ta: '#c0c4bf' });
  m.fBep = mk({ ...X.tile('#b9c4b8', 6, { seed: 7 }), bs: 1.3, r: .5, rb: .34, wet: 1, dust: 0, ta: '#c0c4bf' });
  m.fRoof = mk({ ...X.tile('#a9583c', 4, { moss: 1, gw: 6 }), bs: 1.6, r: .75, rb: .7, wet: 1, dust: 0, ta: '#aab0ae', tb: '#c9b8b0' });
  m.fYard = mk({ ...X.ground('#77756c', { moss: 1 }), bs: 2.4, r: .85, rb: .85, wet: 1, dust: 0 });
  const w1 = X.wood('#a5703f', '#5e3819'), w2 = X.wood('#7a4a2a', '#3c2010');
  m.wood = mk({ map: w1, bump: X.bFine, bs: .5, r: .62, rb: .45, ta: P }); m.wood2 = mk({ map: w2, bump: X.bFine, bs: .5, r: .55, rb: .4, ta: P });
  const chip = X.chip(), clean = X.neutral(.05, .04, 1, 1), dirty = X.neutral(.4, .25, 1, 1.3), cloth = X.cloth();
  m.paint = mk({ map: chip, mapB: clean, bump: X.bFine, bs: .6, r: .6, rb: .42, ta: P });         // gỗ, sắt sơn: hiện tại tróc
  m.pl = mk({ map: dirty, mapB: clean, r: .55, rb: .38, ta: P });                                // nhựa, men, sứ
  m.metal = mk({ map: dirty, mapB: clean, r: .42, rb: .3, m: .35, ta: P });
  m.iron = mk({ map: chip, mapB: clean, r: .7, rb: .5, m: .2, ta: P });
  m.cloth = mk({ map: cloth, bump: cloth, bs: .6, r: .95, rb: .92, ta: '#c3c7c5' });
  m.clothA = mk({ map: cloth, bump: cloth, bs: .8, r: .95, only: 1, dust: .3, side: T.DoubleSide });
  m.plA = mk({ map: dirty, r: .55, only: 1, ta: P }); m.plB = mk({ map: clean, r: .4, only: 2, dust: 0 });
  m.woodB = mk({ map: w1, r: .5, only: 2, dust: 0 }); m.clothB = mk({ map: cloth, r: .92, only: 2, dust: 0, side: T.DoubleSide });
  m.nilon = mk({ r: .16, rb: .12, tr: true, op: .2, dust: 0, dw: false, bump: X.bFine, bs: .5 });
  m.glass = mk({ r: .08, tr: true, op: .16, dust: 0, dw: false, c: '#9fb4b0' });
  m.leaf = mk({ map: clean, r: .7, only: 2, dust: 0, side: T.DoubleSide }); m.dead = mk({ map: dirty, r: .9, only: 1, side: T.DoubleSide });
  m.tile = mk({ ...X.tile('#d9ddd0', 6, { seed: 12 }), bs: 1, r: .4, rb: .25, ta: P }); m.ironA = mk({ map: chip, r: .7, m: .2, only: 1, ta: P }); m.fol = mk({ map: X.leaves(), at: .45, r: .8, side: T.DoubleSide, dust: 0, cast: false, ta: '#9fb0a6', tb: '#ffe2a8' }); m.bark = mk({ map: w2, r: .9, dust: 0, cast: false, ta: P });
  m.blob = mk({ map: X.blob(), r: 1, tr: true, op: .75, dust: 0, dw: false, off: 2, cast: false });
  m.ledB = mk({ em: '#fff', emMap: null, only: 2, dust: 0, r: .5 });
  m.black = mk({ r: .9, dust: 0, ta: '#0b0c0c', tb: '#1a1410' });
  G.glowTex = X.glow();
};
/* tranh, giấy dán: mỗi tấm một chất liệu */
G.decal = (t, o = {}) => G.mat({ map: t, r: o.r ?? .85, rb: o.rb, tr: !!o.tr, at: o.at || 0, only: o.only, dust: o.dust ?? .15, off: 1, ta: o.ta || '#cfd2cc', side: o.side, em: o.em, emMap: o.em ? t : null, ea: o.ea, eb: o.eb, cast: false });
/* đèn phát sáng, có trạng thái riêng để nhấp nháy */
G.glowMat = (c, a, b) => G.mat({ em: c, r: .5, dust: 0, ea: a, eb: b, cast: false, ta: '#444', tb: '#777' });
