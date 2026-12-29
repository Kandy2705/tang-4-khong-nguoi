/* fx.js: bầu trời, mưa, bụi, giọt nước (dùng pool), quầng đèn, âm thanh */
'use strict';
const FX = G.FX = {};
FX.uFlash = { value: 0 }; FX.uP = { value: 0 };
FX.init = scene => {
  // trời
  const sky = FX.sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { uTime: U.uTime, uF: FX.uFlash, uP: FX.uP, uD: FX.uDawn = { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime,uF,uP,uD;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec2 p=v.xz/(y+.18);
      float c=fb(p*1.4+uTime*.012),c2=fb(p*3.1-uTime*.02+c);
      vec3 A=mix(vec3(.020,.032,.040),vec3(.085,.115,.125),c*c2*2.2);A+=vec3(.17,.105,.055)*exp(-y*6.5)*(.6+.6*c);{vec3 dw=mix(vec3(.62,.40,.30),vec3(.13,.19,.27),smoothstep(0.,.32,y));A=mix(A,dw*(.55+.7*c),uD);}A+=vec3(.55,.68,.80)*uF*(.25+1.6*c*c2);
      float s=atan(v.z,v.x);vec3 B=mix(vec3(1.35,.62,.26),vec3(.62,.26,.30),smoothstep(0.,.22,y));B=mix(B,vec3(.16,.13,.30),smoothstep(.16,.6,y));
      float w=smoothstep(.42,.72,fb(vec2(s*2.2,y*9.)+uTime*.004));B+=vec3(.75,.32,.14)*w*exp(-y*3.2);
      gl_FragColor=vec4(mix(A,B,uP),1.);}` }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  // mưa
  const N = FX.N = 5200, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const r = G.rng(1), s = new Float32Array(N * 4); for (let i = 0; i < s.length; i++) s[i] = r(); g.setAttribute('s', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
  FX.ru = { uTime: U.uTime, uMemR: U.uMemR, uMemC: U.uMemC, uK0: { value: V3() }, uK1: { value: V3() }, uKey: { value: V3() }, uTP: { value: V3() }, uTD: { value: V3(0, 0, -1) }, uTI: { value: 0 }, uF: FX.uFlash, uAmt: FX.amt = { value: 1 } };
  const rain = FX.rain = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: FX.ru,
    vertexShader: `attribute vec4 s;uniform vec3 uK0,uK1,uKey,uTP,uTD;uniform float uTI,uF,uAmt;${G.GLSL}varying float a;varying vec2 q;
    void main(){vec3 B=vec3(26.,13.,26.);vec3 w=vec3(-1.3,-13.-s.w*4.,.7);vec3 p=s.xyz*B+w*uTime;vec3 o=cameraPosition-B*vec3(.5,.42,.5);p=o+mod(p-o,B);
      float L=.34+.2*s.w;vec3 d=normalize(w);vec3 v=normalize(p-cameraPosition);vec3 sd=normalize(cross(d,v));float dc=distance(p,cameraPosition);
      vec3 P=p+d*(-position.y*L)+sd*position.x*(.0028+dc*.0007);q=vec2(position.x+.5,position.y);
      bvec3 i0=greaterThan(P,uK0),i1=lessThan(P,uK1);float in_=float(all(i0)&&all(i1));
      a=.075+.55/(1.+pow(distance(p,uKey)*.8,2.))+uF*.18;vec3 t=p-uTP;float tl=length(t);a+=uTI*smoothstep(.90,.985,dot(t/tl,uTD))*.85/(1.+tl*.22);a*=smoothstep(.3,1.4,dc)*(1.-memAt(p).x);
      if(in_>.5||s.x*.37+fract(s.y*7.)*.63>uAmt||p.y<.0||a<.004)gl_Position=vec4(2.,2.,2.,1.);else gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader: 'varying float a;varying vec2 q;void main(){float e=smoothstep(0.,.5,q.x)*smoothstep(1.,.5,q.x)*sin(q.y*3.1416);gl_FragColor=vec4(vec3(.72,.88,.95)*a*e*.62,1.);}' }));
  rain.frustumCulled = false; rain.renderOrder = 8; scene.add(rain);
  // bụi: hiện tại thấy trong tia đèn pin, ký ức thấy trong nắng
  const M_ = 420, dg = new T.BufferGeometry(), dp = new Float32Array(M_ * 3); for (let i = 0; i < dp.length; i++) dp[i] = r(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  FX.dust = new T.Points(dg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...FX.ru, uPx: { value: 1 } }, vertexShader: `uniform vec3 uTP,uTD;uniform float uTI,uPx;${G.GLSL}varying vec4 c;void main(){vec3 B=vec3(9.,4.,9.);vec3 p=position*B+vec3(sin(uTime*.13+position.y*20.)*.6,uTime*-.03+sin(uTime*.2+position.x*30.)*.2,cos(uTime*.11+position.z*20.)*.6);vec3 o=cameraPosition-B*.5;p=o+mod(p-o,B);vec3 t=p-uTP;float l=length(t);float m=memAt(p).x;float a=uTI*(1.-m)*smoothstep(.93,.99,dot(t/l,uTD))*.7/(1.+l*.5)+m*.16*(.5+.5*sin(uTime+position.x*60.));c=vec4(mix(vec3(.9,.95,.9),vec3(1.,.7,.35),m)*a,1.);vec4 v=viewMatrix*vec4(p,1.);gl_PointSize=uPx*(1.4+position.x*2.2)*4./max(-v.z,.6);gl_Position=projectionMatrix*v;if(l<.35)gl_Position=vec4(2.);}`, fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb*smoothstep(.5,.0,d),1.);}' })); FX.dust.frustumCulled = false; FX.dust.renderOrder = 9; scene.add(FX.dust);
  // pool giọt nước dột: 10 giọt dùng lại mãi
  FX.dropG = new T.Group(); const dm = new T.MeshBasicMaterial({ color: '#8fb0b8', transparent: true, opacity: .7 }); FX.pool = arr(10, i => { const m = new T.Mesh(sphGeo(.011, 8, 6), dm); m.scale.y = 2.4; m.visible = false; FX.dropG.add(m); return { m, live: false, v: 0 }; }); const rm = new T.MeshBasicMaterial({ color: '#a9c8cc', transparent: true, opacity: .5, depthWrite: false }); FX.rings = arr(8, () => { const m = new T.Mesh(new T.RingGeometry(.9, 1, 24), rm.clone()); m.rotation.x = -Math.PI / 2; m.visible = false; FX.dropG.add(m); return { m, t: 9 }; }); scene.add(FX.dropG); FX.next = [];
  // khói từ cốc trà trong ký ức
  FX.steam = arr(4, i => { const s = new T.Sprite(new T.SpriteMaterial({ map: G.glowTex, color: '#ffe6c4', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return s; });
  FX.sprites = [];
};
FX.lamps = L => { for (const s of FX.sprites) s.visible = false; let i = 0; for (const e of L.em) { if (e.spr === 0) { e.s = null; continue; } let s = FX.sprites[i++]; if (!s) { s = new T.Sprite(new T.SpriteMaterial({ map: G.glowTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.renderOrder = 7; G.scene.add(s); FX.sprites.push(s); } s.visible = true; s.position.copy(e.p); s.scale.setScalar((e.spr || .9) * 1.7); e.s = s; } };
FX.update = (dt, L) => {
  const mem = G.memP; // giọt nước
  L.drops.forEach((d, i) => { FX.next[i] = (FX.next[i] ?? Math.random() * 1.5) - dt; if (FX.next[i] < 0 && mem < .3) { FX.next[i] = (.7 + Math.random() * 1.6) / (1 + (G.S.h | 0) * .3); const p = FX.pool.find(p => !p.live); if (p) { p.live = true; p.v = 0; p.end = d[3]; p.m.position.set(d[0], d[1], d[2]); p.m.visible = true; } } });
  for (const p of FX.pool) if (p.live) { p.v += 9.8 * dt; p.m.position.y -= p.v * dt; if (p.m.position.y < p.end + .01) { p.live = false; p.m.visible = false; const r = FX.rings.reduce((a, b) => a.t > b.t ? a : b); r.t = 0; r.m.position.set(p.m.position.x, p.end + .012, p.m.position.z); r.m.visible = true; const dd = G.camera.position.distanceTo(p.m.position); if (dd < 9) AU.drip(1 / (1 + dd * dd * .25), p.end > 0); } }
  for (const r of FX.rings) if (r.m.visible) { r.t += dt; r.m.scale.setScalar(.01 + r.t * .22); r.m.material.opacity = .45 * Math.max(0, 1 - r.t * 1.8); if (r.t > .6) r.m.visible = false; }
  FX.steam.forEach((s, i) => { const tr = mem < .5 && L.steamA && L.steamOn; s.visible = (!!L.steam && mem > .5) || !!tr; if (s.visible) { const t = (G.time * .28 + i / 4) % 1; const q = tr ? L.steamA : L.steam; s.position.set(q[0] + Math.sin(t * 5 + i) * .03, q[1] + t * .3, q[2]); s.scale.setScalar(.05 + t * .16); s.material.opacity = Math.sin(t * PI) * (tr ? .16 : .13 * mem); } });
};

/* ---------- Âm thanh tổng hợp ---------- */
const AU = G.AU = { on: false, vol: .6 };
AU.start = () => { if (AU.on) { AU.c.resume(); return; } try { const c = AU.c = new (window.AudioContext || window.webkitAudioContext)(); AU.on = true; const g = AU.g = c.createGain(); g.gain.value = AU.vol; g.connect(c.destination);
  const nb = AU.nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .96 + w * .04; d[i] = w * .35 + b * 2.2; }
  const ns = (f, q, type, v) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const l = c.createBiquadFilter(); l.type = type; l.frequency.value = f; l.Q.value = q; const a = c.createGain(); a.gain.value = v; s.connect(l).connect(a).connect(g); s.start(0, Math.random() * 2); return { l, a }; };
  AU.rain = ns(1400, .4, 'lowpass', 0); AU.hiss = ns(5200, .5, 'highpass', 0); AU.low = ns(110, .7, 'lowpass', .16);
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 100; const of = c.createBiquadFilter(); of.type = 'bandpass'; of.frequency.value = 900; of.Q.value = 3; AU.hum = c.createGain(); AU.hum.gain.value = 0; o.connect(of).connect(AU.hum).connect(g); o.start();
  AU.pad = c.createGain(); AU.pad.gain.value = 0; const pf = c.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 900; AU.pad.connect(pf).connect(g); [146.83, 220, 277.18, 369.99, 440].forEach((f, i) => { const o = c.createOscillator(), a = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; a.gain.value = .05; l.frequency.value = .07 + i * .031; lg.gain.value = .035; l.connect(lg).connect(a.gain); o.connect(a).connect(AU.pad); o.start(); l.start(); });
} catch (e) { AU.on = false; } };
AU.set = (n, v, t = .4) => { if (AU.on) n.setTargetAtTime(v, AU.c.currentTime, t); };
AU.tick = (out, hum) => { if (!AU.on) return; const m = G.memP; const am = Math.sqrt(FX.amt.value); AU.set(AU.rain.a.gain, (1 - m) * (out ? .34 : .13) * am); AU.set(AU.rain.l.frequency, out ? 2600 : 620); AU.set(AU.hiss.a.gain, (1 - m) * (out ? .05 : .006) * am); AU.set(AU.hum.gain, hum * (1 - m) * .035); AU.set(AU.pad.gain, m * .42, .9); AU.set(AU.g.gain, AU.vol * (AU.duck ?? 1), .12); };
AU.blip = (f, t, v, type = 'sine', f2) => { if (!AU.on) return; const c = AU.c, o = c.createOscillator(), a = c.createGain(), n = c.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + t); a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(AU.g); o.start(); o.stop(n + t + .02); };
AU.puff = (f, t, v, q = 1) => { if (!AU.on) return; const c = AU.c, s = c.createBufferSource(), l = c.createBiquadFilter(), a = c.createGain(), n = c.currentTime; s.buffer = AU.nb; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(l).connect(a).connect(AU.g); s.start(n, Math.random() * 2, t + .05); };
AU.step = (wet, run) => { AU.puff(wet ? 1500 : 420, wet ? .16 : .1, (wet ? .2 : .26) * (run ? 1.4 : 1), .8); AU.puff(120, .09, .4, 1); };
AU.drip = (v, bucket) => AU.blip(bucket ? 1500 + Math.random() * 500 : 2300, .09, .10 * v, 'sine', bucket ? 700 : 1500);
AU.paper = () => { AU.puff(3600, .16, .14, .6); setTimeout(() => AU.puff(2700, .12, .1, .6), 80); }; AU.door = () => { AU.blip(210, .5, .035, 'sawtooth', 150); AU.puff(240, .5, .2, 2); }; AU.click = () => { AU.puff(2300, .04, .4, 2); AU.blip(170, .06, .2, 'square'); };
AU.thunder = () => { AU.puff(75, 3.2, 1.3, .5); setTimeout(() => AU.puff(55, 2.6, 1.1, .5), 350); }; AU.remember = on => { [440, 554.37, 739.99].forEach((f, i) => setTimeout(() => AU.blip(on ? f : f / 2, 1.6, .06), i * (on ? 110 : 70))); };
