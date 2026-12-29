/* core.js: chất liệu dùng chung, ánh sáng theo phòng, bộ dựng hình khối, hậu kỳ */
'use strict';
const T = THREE;
const G = window.G = {
  NL: 7,                      // số đèn trong pool, dùng lại cho mọi phòng
  time: 0, memP: 0, level: null, levels: {}
};
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const col = c => new T.Color(c);
const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
G.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Uniform chung cho mọi chất liệu.
   Hậu tố A là hiện tại (lạnh, bỏ hoang), B là ký ức (ấm, còn người ở). */
const U = G.U = {
  uTime: { value: 0 }, uMemR: { value: -9 }, uMemC: { value: V3() },
  uAmbA0: { value: col('#0b1013') }, uAmbA1: { value: col('#1a262b') },
  uAmbB0: { value: col('#5a4430') }, uAmbB1: { value: col('#8a7050') },
  uFogA: { value: col('#0c1417') }, uFogB: { value: col('#6b4a2c') }, uFogD: { value: new T.Vector2(.02, .008) },
  uLA: { value: arr(G.NL, () => V3()) }, uLB: { value: arr(G.NL, () => V3()) },
  uBoxMin: { value: arr(G.NL, () => V3(-999, -999, -999)) }, uBoxMax: { value: arr(G.NL, () => V3(999, 999, 999)) },
  uDirA: { value: V3() }, uDirB: { value: V3() }, uDirMin: { value: V3(-999, -999, -999) },
  uRefl: { value: null }, uReflM: { value: new T.Matrix4() }, uWet: { value: 1 }, uRain: { value: 0 }, uReflOn: { value: 1 }
};

const GLSL_COMMON = /* glsl */`
uniform float uTime,uMemR; uniform vec3 uMemC;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 memAt(vec3 p){float d=distance(p,uMemC);float n=(vn(p*1.6)-.5)*1.5+(vn(p*7.)-.5)*.35;
 float q=uMemR-(d+n);return vec2(smoothstep(-.1,.1,q),exp(-abs(q)*5.5));}
`;
G.GLSL = GLSL_COMMON;

const FRAG_HEAD = /* glsl */`
varying vec3 vWP; varying vec4 vE;
uniform vec3 uAmbA0,uAmbA1,uAmbB0,uAmbB1,uFogA,uFogB,uDirA,uDirB,uDirMin; uniform vec2 uFogD;
uniform vec3 uLA[${G.NL}],uLB[${G.NL}],uBoxMin[${G.NL}],uBoxMax[${G.NL}];
uniform vec3 uTA,uTB; uniform float uRB,uDust,uEA,uEB;
#ifdef HAS_MAPB
uniform sampler2D uMapB;
#endif
#ifdef WET
uniform sampler2D uRefl; uniform mat4 uReflM; uniform float uWet,uRain,uReflOn;
#endif
${GLSL_COMMON}
float gMem,gBand,gPud=0.,gDeep=0.; vec3 gRip=vec3(0.);
float boxM(vec3 a,vec3 b){vec3 q=max(a-vWP,vWP-b);float d=max(q.x,max(q.y,q.z));return 1.-smoothstep(0.,.55,d);}
vec2 ripple(vec2 p,float t){vec2 o=vec2(0.);
 for(int k=0;k<2;k++){vec2 q=p*(1.6+float(k)*.9)+float(k)*7.3;vec2 c=floor(q);vec2 f=fract(q)-.5;
  float r=h13(vec3(c,3.+float(k)));float tt=t*(.9+r*.5)+r*9.;float cyc=floor(tt);tt=fract(tt);
  vec2 off=(vec2(h13(vec3(c,cyc)),h13(vec3(c,cyc+5.)))-.5)*.6;vec2 d=f-off;float l=length(d);
  float w=sin((l-tt*.45)*60.)*smoothstep(.06,0.,abs(l-tt*.45))*(1.-tt);o+=d/max(l,.02)*w;}
 return o;}
`;

const LIGHTS = T.ShaderChunk.lights_fragment_begin
  .replace('getPointLightInfo( pointLight, geometryPosition, directLight );',
    `getPointLightInfo( pointLight, geometryPosition, directLight );
     directLight.color *= mix(uLA[ i ],uLB[ i ],gMem)*boxM(uBoxMin[ i ],uBoxMax[ i ]);`)
  .replace('getSpotLightInfo( spotLight, geometryPosition, directLight );',
    `getSpotLightInfo( spotLight, geometryPosition, directLight );
     { float ca=dot(directLight.direction,spotLight.direction); directLight.color/=1.+2.6*exp(-length(spotLight.position-geometryPosition)*.75);
       directLight.color*=(1.-gMem)*(.6+.8*smoothstep(.93,.999,ca)+.25*smoothstep(.915,.925,ca)*(1.-smoothstep(.93,.945,ca))); }`)
  .replace('getDirectionalLightInfo( directionalLight, directLight );',
    `getDirectionalLightInfo( directionalLight, directLight );
     directLight.color = mix(uDirA,uDirB,gMem)*step(uDirMin.x,vWP.x);`)
  .replace('vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );',
    `vec3 wN=transpose(mat3(viewMatrix))*geometryNormal; float up=wN.y*.5+.5;
     vec3 irradiance = PI*mix(mix(uAmbA0,uAmbA1,up),mix(uAmbB0,uAmbB1,up),gMem);`);

function patch(shader) {
  Object.assign(shader.uniforms, U, this.userData.u);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 aE; varying vec3 vWP; varying vec4 vE;')
    .replace('#include <project_vertex>', `#include <project_vertex>
      vE=aE;
      #ifdef USE_INSTANCING
      vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
      vWP=(modelMatrix*vec4(transformed,1.)).xyz;
      #endif`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + FRAG_HEAD)
    .replace('#include <clipping_planes_fragment>', `
      { vec2 m=memAt(vWP); gMem=m.x; gBand=m.y; }
      #if ONLY==1
      if(gMem>.5) discard;
      #elif ONLY==2
      if(gMem<.5) discard;
      #endif`)
    .replace('#include <map_fragment>', `
      #ifdef USE_MAP
      { vec4 s=texture2D(map,vMapUv);
      #ifdef HAS_MAPB
        s=mix(s,texture2D(uMapB,vMapUv),gMem);
      #endif
        diffuseColor*=s; }
      #endif`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=mix(uTA,uTB,gMem);
      { float g=vn(vWP*.8)*.6+vn(vWP*3.1)*.4; diffuseColor.rgb*=mix(.62+.62*g,.92+.14*g,gMem);
        vec4 e=1.-mix(.62,.34,gMem)*exp(-vE/.28); diffuseColor.rgb*=e.x*e.y*e.z*e.w; }
      #ifdef WET
      { float p=vn(vec3(vWP.xz*.42,2.))*.62+vn(vec3(vWP.xz*1.3,5.))*.3+vn(vec3(vWP.xz*5.,1.))*.08;
        gPud=smoothstep(.62-.24*uWet,.70-.24*uWet,p)*(1.-gMem)*step(.01,uWet);
        gDeep=smoothstep(1.1,1.65,uWet)*(1.-gMem); diffuseColor.rgb*=mix(1.,.45,gPud); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.046,.044),gDeep*.72);
        if(uRain>.0) gRip=vec3(ripple(vWP.xz,uTime),0.)*uRain*(1.-gMem); }
      #endif`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,uRB,gMem);
      #ifdef WET
      roughnessFactor=mix(roughnessFactor,.55,gPud);
      #endif`)
    .replace('#include <normal_fragment_maps>', `
      #ifdef WET
      vec3 flatN=normal;
      #endif
      #include <normal_fragment_maps>
      { vec3 w=transpose(mat3(viewMatrix))*normal;
      #ifdef WET
        normal=normalize(mix(normal,flatN,gPud)+(viewMatrix*vec4(gRip.x,0.,gRip.y,0.)).xyz*.25*gPud);
      #endif
        float du=smoothstep(.55,.95,w.y)*(1.-gMem)*uDust*(.35+.65*vn(vWP*vec3(9.,1.,9.)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.19,.175),du); }`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(uEA,uEB,gMem);')
    .replace('#include <lights_fragment_begin>', LIGHTS)
    .replace('#include <opaque_fragment>', `
      #ifdef WET
      { vec3 Vw=normalize(cameraPosition-vWP); float c=clamp(Vw.y,0.,1.);
        vec4 rc=uReflM*vec4(vWP,1.); vec2 uv=rc.xy/rc.w;
        uv+=gRip.xy*.035*gPud+(vec2(vn(vWP*vec3(14.,1.,14.)),vn(vWP.zyx*vec3(13.,1.,13.)))-.5)*mix(.035,.006,gPud);
        float lod=mix(mix(4.2,3.4,gMem),.6,gPud);
        vec3 r=textureLod(uRefl,clamp(uv,.002,.998),lod).rgb;
        float fr=.05+.17*gDeep+.95*pow(1.-c,mix(4.,2.6,gDeep));
        outgoingLight+=min(r,vec3(6.))*fr*mix(mix(.34,.42,gMem),1.05,gPud)*uReflOn; }
      #endif
      outgoingLight+=vec3(1.,.44,.11)*gBand*.6;
      #include <opaque_fragment>`)
    .replace('#include <fog_fragment>', `
      { float fd=length(vViewPosition); float ff=1.-exp(-fd*mix(uFogD.x,uFogD.y,gMem));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFogA,uFogB,gMem),ff); }`);
}

/* Tạo chất liệu. only: 1 chỉ có ở hiện tại, 2 chỉ có trong ký ức */
G.mat = (o = {}) => {
  const m = new T.MeshStandardMaterial({
    color: '#fff', map: o.map || null, bumpMap: o.bump || null, bumpScale: o.bs ?? 1,
    roughness: o.r ?? .82, metalness: o.m ?? 0, side: o.side ?? T.FrontSide,
    transparent: !!o.tr, opacity: o.op ?? 1, alphaTest: o.at ?? 0, vertexColors: true,
    emissive: col(o.em || '#000'), emissiveMap: o.emMap || null, depthWrite: o.dw ?? true
  });
  if (o.off) { m.polygonOffset = true; m.polygonOffsetFactor = -o.off; m.polygonOffsetUnits = -o.off; }
  m.defines.ONLY = o.only || 0;
  if (o.mapB) m.defines.HAS_MAPB = '';
  if (o.wet) m.defines.WET = '';
  m.userData.u = {
    uTA: { value: col(o.ta || '#fff') }, uTB: { value: col(o.tb || '#fff') }, uRB: { value: o.rb ?? o.r ?? .75 },
    uDust: { value: o.dust ?? .6 }, uEA: { value: o.ea ?? 1 }, uEB: { value: o.eb ?? 1 }, uMapB: { value: o.mapB || null }
  };
  m.onBeforeCompile = patch;
  m.userData.cast = o.cast ?? !o.tr; m.userData.recv = o.recv ?? true;
  return m;
};

/* ---------- Hình khối ---------- */
const geoCache = new Map();
function cached(k, f) { let g = geoCache.get(k); if (!g) geoCache.set(k, g = f()); return g; }

// hộp vát cạnh, UV tính theo mét
function boxGeo(w, h, d, r = .008) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  return cached(`b${w.toFixed(4)},${h.toFixed(4)},${d.toFixed(4)},${r.toFixed(4)}`, () => {
    const seg = r > .0015 ? 3 : 1, g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    const H = [w / 2, h / 2, d / 2], per = (seg + 1) ** 2;
    for (let i = 0; i < p.count; i++) {
      const v = [p.getX(i), p.getY(i), p.getZ(i)];
      if (seg === 3) {
        const q = v.map((x, a) => Math.abs(x) > H[a] * .9 ? x : Math.sign(x) * (H[a] - r));
        const inn = q.map((x, a) => clamp(x, -(H[a] - r), H[a] - r)), dl = q.map((x, a) => x - inn[a]), L = Math.hypot(...dl) || 1;
        for (let a = 0; a < 3; a++) v[a] = inn[a] + dl[a] / L * r;
        p.setXYZ(i, ...v); n.setXYZ(i, dl[0] / L, dl[1] / L, dl[2] / L);
      }
      const f = Math.floor(i / per);
      if (f < 2) uv.setXY(i, v[2], v[1]); else if (f < 4) uv.setXY(i, v[0], v[2]); else uv.setXY(i, v[0], v[1]);
    }
    return g;
  });
}
const cylGeo = (rt, rb, h, seg = 16, open = false) => cached(`c${rt},${rb},${h},${seg},${open}`, () => new T.CylinderGeometry(rt, rb, h, seg, 1, open));
const sphGeo = (r, a = 16, b = 12) => cached(`s${r},${a},${b}`, () => new T.SphereGeometry(r, a, b));
const quadGeo = (w, h) => cached(`q${w},${h}`, () => new T.PlaneGeometry(w, h));
const torGeo = (r, t, a = 8, b = 24, arc = 6.2832) => cached(`t${r},${t},${a},${b},${arc}`, () => new T.TorusGeometry(r, t, a, b, arc));
const latheGeo = (pts, seg = 20) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
const tubeGeo = (pts, r = .01, seg = 24, rs = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(...p))), seg, r, rs);

/* Builder: gom hình khối theo chất liệu rồi ghép lại, để cả tầng chỉ tốn vài chục lần vẽ */
class Builder {
  constructor() { this.M = new T.Matrix4(); this.st = []; this.b = new Map(); this.col = []; }
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    this.st.push(this.M.clone());
    this.M.multiply(new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry || 0, rz, 'YXZ')), V3(s, s, s)));
    fn(this); this.M = this.st.pop(); return this;
  }
  wpos(x, y, z) { return V3(x, y, z).applyMatrix4(this.M); }
  add(mat, geo, x = 0, y = 0, z = 0, o = {}) {
    const m = new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), Array.isArray(o.s) ? V3(...o.s) : V3(o.s || 1, o.s || 1, o.s || 1)).premultiply(this.M);
    if (!this.b.has(mat)) this.b.set(mat, []);
    this.b.get(mat).push({ g: geo, m, c: o.c, e: o.e }); return this;
  }
  box(mat, w, h, d, x = 0, y = 0, z = 0, o = {}) { return this.add(mat, boxGeo(w, h, d, o.r), x, y + h / 2, z, o); }
  cyl(mat, rt, rb, h, x = 0, y = 0, z = 0, o = {}) { return this.add(mat, cylGeo(rt, rb, h, o.seg || 16, o.open), x, y + h / 2, z, o); }
  // thanh nối hai điểm
  rod(mat, a, b, r = .01, o = {}) {
    const A = V3(...a), B = V3(...b), d = B.clone().sub(A), L = d.length(), g = cylGeo(r, r, +L.toFixed(4), o.seg || 8);
    const q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), m = new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, V3(1, 1, 1)).premultiply(this.M);
    if (!this.b.has(mat)) this.b.set(mat, []);
    this.b.get(mat).push({ g, m, c: o.c }); return this;
  }
  sph(mat, r, x, y, z, o = {}) { return this.add(mat, sphGeo(r, o.a, o.b), x, y, z, o); }
  quad(mat, w, h, x, y, z, o = {}) { return this.add(mat, quadGeo(w, h), x, y, z, o); }
  tor(mat, r, t, x, y, z, o = {}) { return this.add(mat, torGeo(r, t, o.a, o.b, o.arc), x, y, z, o); }
  tube(mat, pts, r, o = {}) { return this.add(mat, tubeGeo(pts, r, o.seg, o.rs), 0, 0, 0, o); }
  // va chạm: hộp trên mặt bằng, theo toạ độ thế giới
  solid(x, z, w, d) {
    const p = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(q => this.wpos(x + q[0], 0, z + q[1]));
    const c = { x0: Math.min(...p.map(q => q.x)), x1: Math.max(...p.map(q => q.x)), z0: Math.min(...p.map(q => q.z)), z1: Math.max(...p.map(q => q.z)), on: true };
    this.col.push(c); return c;
  }
  /* tường một mặt, nhìn từ trong phòng: chạy từ trái sang phải. ops: ô trống {s,w,y0,y1} */
  wall(mat, x0, z0, x1, z1, h, ops = [], o = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, nx = -dz, nz = dx, y0 = o.y0 || 0, uh = o.uh || 3.2, uw = o.uw || 4;
    const pos = [], nor = [], uv = [], e = [], idx = [];
    const piece = (a, b, c, d) => {
      if (b - a < .001 || d - c < .001) return; const k = pos.length / 3;
      for (const [s, y] of [[a, c], [b, c], [b, d], [a, d]]) { pos.push(x0 + dx * s, y0 + y, z0 + dz * s); nor.push(nx, 0, nz); uv.push((s + (o.uo || 0)) / uw, y / uh); e.push(s, L - s, y0 ? 9 : y, h - y); }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    let s = 0;
    for (const p of [...ops].sort((a, b) => a.s - b.s)) { piece(s, p.s, 0, h); piece(p.s, p.s + p.w, 0, p.y0 || 0); piece(p.s, p.s + p.w, p.y1, h); s = p.s + p.w; }
    piece(s, L, 0, h);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aE', new T.Float32BufferAttribute(e, 4)); g.setIndex(idx);
    this.add(mat, g, 0, 0, 0, { c: o.c });
    if (o.solid !== false) { let q = 0; const t = .09; const put = (a, b) => { if (b - a < .02) return; this.solid(x0 + dx * (a + b) / 2 - nx * t, z0 + dz * (a + b) / 2 - nz * t, Math.abs(dx) * (b - a) + Math.abs(nx) * t * 2, Math.abs(dz) * (b - a) + Math.abs(nz) * t * 2); };
      for (const p of [...ops].sort((a, b) => a.s - b.s)) if (!(p.y0 > .3)) { put(q, p.s); q = p.s + p.w; } put(q, L); }
    return this;
  }
  flat(mat, x0, z0, x1, z1, y, up = 1, us = 1, o = {}) {
    const g = new T.BufferGeometry(), c = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], n = o.noE;
    g.setAttribute('position', new T.Float32BufferAttribute(c.flatMap(p => [p[0], y, p[1]]), 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(c.flatMap(() => [0, up, 0]), 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(c.flatMap(p => [p[0] / us, -p[1] / us]), 2));
    g.setAttribute('aE', new T.Float32BufferAttribute(c.flatMap(p => n ? [9, 9, 9, 9] : [p[0] - x0, x1 - p[0], p[1] - z0, z1 - p[1]]), 4));
    g.setIndex(up > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]); return this.add(mat, g, 0, 0, 0, o);
  }
  /* phòng: ô trống mỗi phía cho theo toạ độ thế giới {c: tâm, w, y0, y1} */
  room(x0, z0, x1, z1, h, m, ops = {}) {
    const f = (list, start, dir) => (list || []).map(p => ({ s: (p.c - start) * dir - p.w / 2, w: p.w, y0: p.y0 || 0, y1: p.y1 }));
    if (ops.n !== false) this.wall(m.wn || m.wall, x0, z0, x1, z0, h, f(ops.n, x0, 1));
    if (ops.s !== false) this.wall(m.ws || m.wall, x1, z1, x0, z1, h, f(ops.s, x1, -1));
    if (ops.w !== false) this.wall(m.ww || m.wall, x0, z1, x0, z0, h, f(ops.w, z1, -1));
    if (ops.e !== false) this.wall(m.we || m.wall, x1, z0, x1, z1, h, f(ops.e, z0, 1));
    { // vỏ ngoài: chặn nắng lọt qua mép tường
      const k = .05, q = .12, S = G.m.black, w = (a, b, c, d, l, st, dr) => this.wall(S, a, b, c, d, h + .06, f(l, st, dr).map(p => ({ ...p, y1: p.y1 })), { solid: false });
      if (ops.n !== false) w(x0 - q, z0 - k, x1 + q, z0 - k, ops.n, x0 - q, 1); if (ops.s !== false) w(x1 + q, z1 + k, x0 - q, z1 + k, ops.s, x1 + q, -1); if (ops.w !== false) w(x0 - k, z1 + q, x0 - k, z0 - q, ops.w, z1 + q, -1); if (ops.e !== false) w(x1 + k, z0 - q, x1 + k, z1 + q, ops.e, z0 - q, 1);
      if (m.ceil) this.flat(S, x0 - q, z0 - q, x1 + q, z1 + q, h + .05, -1, 1); }
    if (m.floor) this.flat(m.floor, x0, z0, x1, z1, 0, 1, m.fs || 1.2);
    if (m.ceil) this.flat(m.ceil, x0, z0, x1, z1, h, -1, 3);
    return this;
  }
  build(parent) {
    const out = [], nm = new T.Matrix3(), v = V3(), c = new T.Color();
    for (const [mat, list] of this.b) {
      let nv = 0, ni = 0; for (const e of list) { nv += e.g.attributes.position.count; ni += e.g.index ? e.g.index.count : e.g.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), C = new Float32Array(nv * 3), E = new Float32Array(nv * 4).fill(9), I = new Uint32Array(ni);
      let a = 0, b = 0;
      for (const e of list) {
        const p = e.g.attributes.position, n = e.g.attributes.normal, u = e.g.attributes.uv, ae = e.g.attributes.aE, k = p.count; nm.getNormalMatrix(e.m); c.set(e.c || '#fff');
        for (let i = 0; i < k; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(e.m).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3);
          UV[(a + i) * 2] = u.getX(i); UV[(a + i) * 2 + 1] = u.getY(i); C[(a + i) * 3] = c.r; C[(a + i) * 3 + 1] = c.g; C[(a + i) * 3 + 2] = c.b;
          if (ae) for (let j = 0; j < 4; j++) E[(a + i) * 4 + j] = ae.array[i * 4 + j];
        }
        if (e.g.index) { const ix = e.g.index.array; for (let i = 0; i < ix.length; i++) I[b + i] = ix[i] + a; b += ix.length; } else { for (let i = 0; i < k; i++) I[b + i] = a + i; b += k; }
        a += k;
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aE', new T.BufferAttribute(E, 4)); g.setIndex(new T.BufferAttribute(I, 1));
      const mesh = new T.Mesh(g, mat); mesh.castShadow = mat.userData.cast; mesh.receiveShadow = mat.userData.recv; if (mat.userData.order) mesh.renderOrder = mat.userData.order;
      parent.add(mesh); out.push(mesh);
    }
    return out;
  }
}
G.Builder = Builder;
// dựng một vật rời (để xoay, mở, ẩn hiện)
G.piece = (parent, x, y, z, ry, fn) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; g.rotation.y = ry || 0; const b = new Builder(); fn(b); b.build(g); parent.add(g); return g; };

/* ---------- Hậu kỳ ---------- */
class Post {
  constructor(r) {
    this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene();
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q);
    const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.ssao = mk(/* glsl */`varying vec2 vUv;uniform sampler2D tD;uniform mat4 uPI,uP;uniform vec2 uPx;uniform float uFar;
      vec3 pos(vec2 u){float d=texture2D(tD,u).r;vec4 p=uPI*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
      void main(){float d0=texture2D(tD,vUv).r;if(d0>.99999){gl_FragColor=vec4(1.);return;}
        vec3 p=pos(vUv);vec3 a=pos(vUv+vec2(uPx.x,0.))-p,b=p-pos(vUv-vec2(uPx.x,0.));vec3 c=pos(vUv+vec2(0.,uPx.y))-p,e=p-pos(vUv-vec2(0.,uPx.y));
        vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
        vec2 g=mod(gl_FragCoord.xy,4.);float r0=(g.x*4.+g.y)/16.;r0=fract(r0*7.+.13*g.x);
        float o=0.;const int N=10;float R=.42;
        for(int i=0;i<N;i++){float f=(float(i)+.5+r0*.5)/float(N);float an=(float(i)*2.39996+r0*6.2832);
          vec2 off=vec2(cos(an),sin(an))*f*R/max(-p.z,.3)*vec2(uP[0][0],uP[1][1])*.5;off=clamp(off,-.12,.12);
          vec3 q=pos(vUv+off)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+.001)-.08)*smoothstep(R*1.6,R*.3,l);}
        o=1.-o/float(N)*2.4;gl_FragColor=vec4(clamp(o,0.,1.),0.,0.,1.);}`,
      { tD: { value: null }, uPI: { value: new T.Matrix4() }, uP: { value: new T.Matrix4() }, uPx: { value: new T.Vector2() }, uFar: { value: 1 } });
    this.down = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);
      for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(t,vUv+vec2(x,y)*px).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.5,th*1.5,l+.0001);gl_FragColor=vec4(c,1.);}`,
      { t: { value: null }, px: { value: new T.Vector2() }, th: { value: .8 } });
    this.blur = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vUv).rgb*.227;
      c+=(texture2D(t,vUv+px*1.385).rgb+texture2D(t,vUv-px*1.385).rgb)*.316;c+=(texture2D(t,vUv+px*3.23).rgb+texture2D(t,vUv-px*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,
      { t: { value: null }, px: { value: new T.Vector2() } });
    this.comp = mk(/* glsl */`varying vec2 vUv;uniform sampler2D tC,tA,tB,tB2;uniform vec2 uPx;uniform float uT,uMem,uKick,uExp,uFade,uAO,uGrain;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 c=vUv-.5;float r2=dot(c,c);vec2 uv=vUv+c*r2*uKick*.18;
        vec2 ca=c*r2*(.006+uKick*.05);
        vec3 k=vec3(texture2D(tC,uv+ca).r,texture2D(tC,uv).g,texture2D(tC,uv-ca).b);
        float a=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)a+=texture2D(tA,uv+(vec2(x,y)*2.-1.)*uPx).r;a*=.25;
        k*=mix(1.,mix(a,sqrt(a),uMem),uAO);
        vec3 b=texture2D(tB,uv).rgb,b2=texture2D(tB2,uv).rgb;k+=b*mix(.16,.22,uMem)+b2*mix(.30,.42,uMem);
        k*=uExp;k=aces(k);
        float l=dot(k,vec3(.299,.587,.114));
        vec3 A=mix(vec3(l),k,.86);A=mix(A,A*vec3(.86,1.02,1.06)+vec3(.0,.006,.010),.75);A=pow(A,vec3(1.04));
        vec3 B=mix(vec3(l),k,.98);B=B*vec3(1.035,.99,.92)+vec3(.030,.018,.008)*(1.-l);
        B+=vec3(.16,.07,.02)*smoothstep(.55,1.05,length(vUv-vec2(1.02,.92))*-1.+1.35)*.35;
        k=mix(A,B,uMem);
        k*=1.-r2*mix(.85,.62,uMem);
        k=pow(max(k,0.),vec3(1./2.2));
        float g=h(gl_FragCoord.xy+fract(uT*7.3)*vec2(171.,93.))-.5;k+=g*mix(.05,.032,uMem)*uGrain*(1.-.5*l);
        gl_FragColor=vec4(k*uFade,1.);}`,
      { tC: { value: null }, tA: { value: null }, tB: { value: null }, tB2: { value: null }, uPx: { value: new T.Vector2() }, uT: { value: 0 }, uMem: { value: 0 }, uKick: { value: 0 }, uExp: { value: 1 }, uFade: { value: 1 }, uAO: { value: 1 }, uGrain: { value: 1 } });
  }
  size(w, h, samples) {
    if (this.w === w && this.h === h && this.smp === samples) return; this.w = w; this.h = h; this.smp = samples;
    for (const k of ['rt', 'ao', 'b1', 'b1b', 'b2', 'b2b']) this[k] && this[k].dispose();
    const o = { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    const dt = new T.DepthTexture(w, h); dt.minFilter = dt.magFilter = T.NearestFilter;
    this.rt = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples, depthTexture: dt });
    const R = (d, p = o) => new T.WebGLRenderTarget(Math.max(2, w / d | 0), Math.max(2, h / d | 0), p);
    this.ao = R(2, { ...o, type: T.UnsignedByteType }); this.b1 = R(4); this.b1b = R(4); this.b2 = R(16); this.b2b = R(16);
  }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.sc, this.cam); }
  render(scene, cam, quality) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
    const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    const { w, h } = this, c = this.comp.uniforms;
    if (quality > 0) { const u = this.ssao.uniforms; u.tD.value = this.rt.depthTexture; u.uPI.value.copy(cam.projectionMatrixInverse); u.uP.value.copy(cam.projectionMatrix); u.uPx.value.set(1.5 / w, 1.5 / h); this.pass(this.ssao, this.ao); }
    c.uAO.value = quality > 0 ? 1 : 0;
    const d = this.down.uniforms, b = this.blur.uniforms;
    d.t.value = this.rt.texture; d.px.value.set(1 / w, 1 / h); d.th.value = .9; this.pass(this.down, this.b1);
    const bl = (a, t, s = 1) => { b.t.value = a.texture; b.px.value.set(s / a.width, 0); this.pass(this.blur, t); b.t.value = t.texture; b.px.value.set(0, s / a.height); this.pass(this.blur, a); };
    bl(this.b1, this.b1b);
    d.t.value = this.b1.texture; d.px.value.set(1 / this.b1.width, 1 / this.b1.height); d.th.value = .0001; this.pass(this.down, this.b2); bl(this.b2, this.b2b); bl(this.b2, this.b2b, 1.6);
    c.tC.value = this.rt.texture; c.tA.value = this.ao.texture; c.tB.value = this.b1.texture; c.tB2.value = this.b2.texture; c.uPx.value.set(1 / this.ao.width, 1 / this.ao.height);
    this.pass(this.comp, null); r.shadowMap.autoUpdate = au;
  }
}
G.Post = Post;

/* Mặt sàn ướt: vẽ lại cảnh từ camera soi gương qua mặt phẳng y=0 */
class Mirror {
  constructor(r) { this.r = r; this.cam = new T.PerspectiveCamera(); this.rt = null; this.hide = []; }
  size(w, h) { if (this.rt && this.rt.width === w && this.rt.height === h) return; this.rt && this.rt.dispose(); this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); U.uRefl.value = this.rt.texture; }
  render(scene, cam) {
    const v = this.cam, p = cam.getWorldPosition(V3()), f = cam.getWorldDirection(V3()), up = V3(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));
    v.position.set(p.x, -p.y, p.z); v.up.set(up.x, -up.y, up.z); v.lookAt(p.x + f.x, -p.y - f.y, p.z + f.z); v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix); v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    U.uReflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const au = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false; this.hide.forEach(m => { m.visible = false; });
    const t = U.uRefl.value; U.uRefl.value = null; this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(scene, v); U.uRefl.value = t;
    this.hide.forEach(m => { m.visible = true; }); this.r.shadowMap.autoUpdate = au;
  }
}
G.Mirror = Mirror;
