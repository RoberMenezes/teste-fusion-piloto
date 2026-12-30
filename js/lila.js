'use strict';
// ===== Lila (Ice), a heroína da DLC "Apocalipse Mutante": corpo 3D e poderes =====
const LILA = {
  esc: .955, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 0] : y > 1.51 && Math.abs(x) < .2 ? [.52, PELE_M, 0] : Math.abs(x) > .606 ? [.42, .05, .2] : y < .405 ? [.40, .05, .2] : y < 1.0 ? [.64, 0, 0] : [.50, .04, .15],
  monta: (prende, M) => {
    const br = T('#f3f6fb', .5), so = T('#16254a', .7), pl = [T('#ffffff', .95), T('#e6eef8', .95), T('#d3e2f2', .95)], ge = T('#bfe9ff', .08, .25, .55), az = T('#2f7fd6', .45, .1), nv = T('#101c3c', .5), me = T('#dfe8f2', .25, .9), ro = T('#ff5fae', .4, 0, .45), c = [T('#f4e39c', .60), T('#fdf3c0', .54), T('#e0c878', .66)];
    let sd = 53; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, muito = QL > 0;
    pes3d(M, prende, br, ge);
    for (const [s, l] of LADOS) { // lâmina de patins em gelo, com a ponta curva
      const m = new Molde(), X = xPe(M) * s; m.add(caixa(), ge, { p: [X, .012, .010], s: [.016, .022, .300] }); for (const z of [-.070, .085]) m.add(caixa(), me, { p: [X, .030, z], s: [.030, .014, .040] }); prende(m, 'foot_' + l);
    }
    const pelo = (m, base, dir, n, L, e) => { for (let i = 0; i < n; i++) { const u = (i + R() * .7) / n, p = base(u), d = dir(u); d.x += (R() - .5) * .7; d.y += (R() - .5) * .8; d.z += (R() - .5) * .7; m.add(mecha(p, d.normalize(), L * (.75 + R() * .5), e, .35, null, 4), pl[i % 3]); } };
    for (const [s, l] of LADOS) { const an = anel3d(M, 'y', .402, s), m = new Molde(), n = muito ? 90 : 34; m.add(loft([[-.018, an.a, an.b], [-.010, an.a + .012, an.b + .012], [.010, an.a + .012, an.b + .012], [.018, an.a, an.b]], { nu: 26, nv: 6, aberto: 1 }), pl[1], { p: [an.x, .402, an.z] });
      pelo(m, u => { const g = u * TAU * 3, y = .390 + .024 * (u * 3 % 1); return v3(an.x + Math.sin(g) * (an.a + .008), y, an.z + Math.cos(g) * (an.b + .008)); }, u => { const g = u * TAU * 3; return v3(Math.sin(g), .15, Math.cos(g)); }, n, .026, muito ? .0085 : .014); prende(m, 'calf_' + l); }
    { // gola de pelo, aberta na frente
      const m = new Molde(), n = muito ? 420 : 130, A0 = .62, em = u => A0 + u * (TAU - 2 * A0); for (let v = 0; v < 3; v++) pelo(m, u => { const g = em(u); return v3(Math.sin(g) * (.112 - .010 * v), 1.482 + .022 * v - .030 * Math.max(0, Math.cos(g)), -.040 + Math.cos(g) * (Math.cos(g) < 0 ? .080 - .008 * v : .108 - .010 * v)).add(v3(0, .010 * Math.max(0, -Math.cos(g)), 0)); }, u => { const g = em(u); return v3(Math.sin(g), .55, Math.max(-.1, Math.cos(g))); }, n / 3 | 0, .036, muito ? .012 : .021);
      m.add(loft([[-.030, .118, .092], [-.012, .124, .094], [.030, .108, .086], [.040, .096, .080]], { nu: 40, nv: 8, a0: A0, a1: TAU - A0, aberto: 1 }), pl[1], { p: [0, 1.490, -.042] }); prende(m, () => ['neck_01', 'spine_03', .25]);
    }
    const k = cinta3d(M, 1.035), t = new Molde();
    { // a carta do Max, presa no cinto
      const g = .74, x = Math.sin(g) * (k.a + .006), z = k.z + Math.cos(g) * (k.b + .006), rt = [0, g, 0], cz = (dx, dy, dz) => [x + Math.cos(g) * dx + Math.sin(g) * dz, 1.035 + dy, z - Math.sin(g) * dx + Math.cos(g) * dz]; t.add(caixa(), T('#ffffff', .5), { p: cz(0, 0, 0), s: [.058, .084, .004], r: rt }); t.add(caixa(), ro, { p: cz(0, 0, .003), s: [.048, .073, .003], r: rt }); for (const s of [-1, 1]) t.add(esfera(8), T('#ffffff', .5), { p: cz(s * .0065, .016, .005), s: [.0092, .0092, .003] }); t.add(caixa(), T('#ffffff', .5), { p: cz(0, .0085, .005), s: [.0135, .0135, .003], r: [0, g, Math.PI / 4] }); t.add(caixa(), nv, { p: cz(0, -.030, .007), s: [.082, .042, .010], r: rt }); t.add(caixa(), T('#8fd0ff', .5), { p: cz(0, -.0095, .008), s: [.084, .004, .011], r: rt }); }
    prende(t, 'spine_01');
    { const m = new Molde(); m.add(M.geos.sobrancelha, p => p.y < 1.674 ? T('#2a2018', .8) : T('#a87f42', .8)); prende(m, 'Head'); }
    const h = new Molde(); liso3d(M, h, { c, fim: 1.12, franja: 1, franjaY: 1.700, sd: 41, n: 250 }); prende(h, pesoLiso);
  }
};
MODELO.lila = () => { if (!M3D.lila) return MODELO.mira(); const r = corpo3d(M3D.lila, LILA); r.mao3d = null; return r; }; // sem o arquivo dela, entra um corpo pronto para o jogo não parar

// ----- quem recebe a pista ou a armadura: o aliado na mira; senão o mais perto (ou o mais ferido); senão ela mesma -----
function amigoLila(u, ferido) {
  const L = vivos().filter(h => h !== u && distXZ(h.pos, u.pos) < 30); if (!L.length) return u; const pior = L.reduce((a, b) => b.vida / b.max < a.vida / a.max ? b : a);
  if (u !== G.ctrl) return ferido ? (u.vida / u.max < pior.vida / pior.max ? u : pior) : L.includes(G.ctrl) ? G.ctrl : pick(L);
  const o = centro(u), d = dirMira(u); let m = .93, a = null; for (const h of L) { const v = centro(h).sub(o), k = v.dot(d) / (v.length() || 1); if (k > m) { m = k; a = h; } } if (a) return a;
  if (ferido) return pior.vida / pior.max < Math.min(.9, u.vida / u.max) ? pior : u; const p = L.reduce((x, y) => distXZ(y.pos, u.pos) < distXZ(x.pos, u.pos) ? y : x); return distXZ(p.pos, u.pos) < 14 ? p : u;
}
// ----- névoa: um leque de frio que machuca sem parar, deixa os inimigos lentos e cura os aliados que ela toca -----
const frioDe = e => e.frioT > G.t - 1.2 ? e.frioL || 0 : 0;
function esfria(e, k) { e.frioL = Math.min(1, frioDe(e) + (e.tipo === 'vilao' ? k * .5 : k)); e.frioT = G.t; poe(e, 'slow', .6, e.tipo === 'vilao' ? .15 + .2 * e.frioL : .25 + .35 * e.frioL, 'lila'); }
const CURA_NEV = 3; // por toque; são uns 9 toques por segundo
function nevoa(u) {
  u.nevT = G.t + .28; u.poseArma = 'duas'; depois(.3, () => { if (G.t >= u.nevT && u.poseArma === 'duas') u.poseArma = null; }); const a = centro(u).add(v3(0, .28, 0)).addScaledVector(frente(u), .55), d = dirMira(u, a), n = QL > 1 ? 7 : QL ? 5 : 3, s = v3(d.z, 0, -d.x).normalize();
  for (let i = 0; i < n; i++) { const v = rnd(8, 19), l = rnd(-.46, .46), k = i % 3, p = a.clone().addScaledVector(d, rnd(0, 4.5) * (i % 2)); FX.emite(FX.fumo, p, (d.x + s.x * l) * v, d.y * v + rnd(-.5, 1.7), (d.z + s.z * l) * v, C(k ? pick(['#2b8cff', '#46a6ff', '#1f78ff']) : '#8fd4ff'), rnd(1, 1.7), rnd(.8, 1.25), { ar: 1.1, cresce: 2.4, a: k ? .9 : .7 }); }
  for (let i = 0; i < n; i++) { const v = rnd(10, 20), l = rnd(-.42, .42); FX.emite(FX.brilho, a, (d.x + s.x * l) * v, d.y * v + rnd(-1, 2), (d.z + s.z * l) * v, C(pick(['#3fa4ff', '#7fd0ff', '#1f7dff'])), rnd(.12, .34), rnd(.45, .8), { ar: 1, a: 1 }); }
  if (!(u.nevL > G.t)) { u.nevL = G.t + .3; FX.luz(a.clone().addScaledVector(d, 3), '#2f93ff', 5, .4); }
  if (!(u.nevS > G.t)) { u.nevS = G.t + .34; Som.toca('vento', .7); if (Math.random() < .4) Som.toca('gelo', .3); }
  const o = centro(u), h = v3(d.x, 0, d.z).normalize(), toca = e => { const v = e.pos.clone().sub(u.pos).setY(0), L = v.length(); return !(L - e.r > 9 || Math.abs(centro(e).y - o.y - d.y * L) > 2.4 + e.alt * .3 || L > e.r + 1 && v.dot(h) / L < .86); };
  for (const a of aliados(u)) if (a !== u && toca(a)) { a.nevC = (a.nevC || 0) + (cura(a, CURA_NEV, u) || 0); if (a.nevC > 12 && !(a.nevN > G.t)) { if (u === G.ctrl || a === G.ctrl) numero(centro(a), '+' + Math.round(a.nevC), '#6dffb0'); a.nevC = 0; a.nevN = G.t + .8; } } // cada toque cura pouco: o número aparece somado
  comCX(Object.assign({}, CX, { p: 'lon' }), () => { for (const e of inimigos(u)) { if (!toca(e)) continue; if (dano(e, 5, u, { o }) > 0 || e.reflete > 0) esfria(e, .04); } });
}
// ----- diamante: o corpo dela vira pedra lapidada e os golpes são de perto -----
let _dia = null; const matDiamante = () => { if (_dia) return _dia; _dia = new THREE.MeshStandardMaterial({ color: C('#4aa6ec'), emissive: C('#0c4a94'), emissiveIntensity: .22, roughness: .1, metalness: .45, skinning: true, envMapIntensity: 1.5 }); // as faces retas saem da própria luz, sem mudar o modelo
  _dia.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(floor(normal*3.2+.5)+normal*.12);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.55,.85,1.)*pow(1.-abs(normalize(normal).z),3.)*.7;'); }; return _dia; };
function vesteDiamante(r, sim) { r.g.traverse(o => { if (!o.isSkinnedMesh || o.userData.junto) return; if (sim) { if (!o._mat0) { o._mat0 = o.material; o.material = matDiamante(); } } else if (o._mat0) { o.material = o._mat0; o._mat0 = null; } }); }
const socoDia = (r, dmg, emp, giro) => u => { golpe(u, { r, dmg, emp, cor: '#cfefff', fa: 12, ang: giro ? -.4 : .3, fn: e => { if (e.st.slow > 0) dano(e, dmg * .25, u, {}); if (Math.random() < .5) estilhaca(centro(e), QL ? 4 : 2, .8); } }); FX.corte(u, '#bfeeff', r, 1.2, giro ? 0 : pick([.4, -.4])); };
// ----- pista: um rastro de gelo que cresce atrás do aliado -----
const PISTA = { n: 92, passo: .62, larg: 1.05, dura: 5 };
const matPista = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, uniforms: { t: { value: 0 }, d: { value: PISTA.dura } }, vertexShader: 'attribute vec2 lado;attribute float nasce;varying vec2 l;varying vec3 w;varying float n;void main(){l=lado;n=nasce;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 l;varying vec3 w;varying float n;uniform float t,d;vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5);}void main(){float i=t-n;if(i>d)discard;vec2 p=w.xz*1.5,g=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+h(g+o)-f;float q=dot(r,r);if(q<a){b=a;a=q;}else if(q<b)b=q;}float racha=1.-smoothstep(.0,.09,sqrt(b)-sqrt(a)),e=abs(l.x),bd=smoothstep(.72,.95,e),bri=.5+.5*sin(w.x*2.3+w.z*1.7+t*3.);vec3 c=mix(vec3(.10,.46,.92),vec3(.32,.78,1.),a*.9+bri*.18);c=mix(c,vec3(.95,1.05,1.15),max(racha*.8,bd));float k=min(1.,i*7.)*smoothstep(1.,.93,e);float r=d-i;if(r<1.1)k*=.35+.65*step(.5,fract(r*4.))*min(1.,r*3.);gl_FragColor=vec4(c*1.15,k*(.8+.2*bd));}' });
function pistaGelo(u, a) {
  const N = PISTA.n, g = new THREE.BufferGeometry(), P = new Float32Array(N * 6), LD = new Float32Array(N * 4), NA = new Float32Array(N * 2).fill(-99), I = []; for (let i = 0; i < N; i++) { LD[i * 4] = -1; LD[i * 4 + 2] = 1; if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } for (const [k, v, n] of [['position', P, 3], ['lado', LD, 2], ['nasce', NA, 1]]) g.setAttribute(k, new THREE.BufferAttribute(v, n)); g.setIndex(I); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, matPista()), cr = QL ? 2 : 1, X = new THREE.InstancedMesh(pontaG(), matGelo(), N * cr), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = v3(), V = v3(), zero = new THREE.Matrix4().makeScale(0, 0, 0), T = []; m.frustumCulled = X.frustumCulled = false; m.renderOrder = 1; for (let i = 0; i < N * cr; i++) X.setMatrixAt(i, zero); G.cenaR.add(m); G.cenaR.add(X);
  const grupo = m.material.uniforms, segue = 6; let ult = null, dir = frente(a), an = G.t;
  const ponto = p => { if (T.length >= N) return; const i = T.length, y = Math.max(0, chaoEm(a)) + .07, L = PISTA.larg, sx = dir.z * L, sz = -dir.x * L; P.set([p.x - sx, y, p.z - sz, p.x + sx, y, p.z + sz], i * 6); NA[i * 2] = NA[i * 2 + 1] = G.t; T.push({ x: p.x, y, z: p.z, n: G.t, sx, sz, h: [rnd(.25, .6), rnd(.25, .6)], g: [rnd(3), rnd(3)] }); ult = p.clone(); for (const k in g.attributes) g.attributes[k].needsUpdate = true; g.setDrawRange(0, i * 6); };
  { const p0 = a.pos.clone().addScaledVector(dir, -1.2); ponto(p0); ponto(a.pos.clone().addScaledVector(dir, .3)); }
  mod(a, 'pista', { spd: 1.3, dmg: 1.25 }, segue); numero(centro(a).add(v3(0, .9, 0)), 'PISTA DE GELO!', '#9fe4ff', 1); if (a === G.ctrl) G.aviso = { t: 2.2, x: 'Pista de gelo: mais velocidade e dano!' }; FX.anel(a.pos, '#bfeeff', 2.6, .45); Som.toca('gelo', 1.6); Som.toca('vento');
  zona({ pos: a.pos.clone(), d: segue + PISTA.dura, iv: .2, anda(z, dt) {
    grupo.t.value = G.t; if (z.t < segue && !a.caido && !a.fora) { const v = a.pos.clone().sub(ult).setY(0), L = v.length(); if (L > 6) dir = v.clone().normalize(); else if (L > PISTA.passo) { dir.lerp(v.normalize(), .6).normalize(); ponto(a.pos); } if (Math.random() < dt * 24) FX.aura(v3(a.pos.x, a.pos.y + .2, a.pos.z), '#bfeeff', .5, .2, 1.2, .5); }
    if (G.t - an > .04) { an = G.t; let mu = 0; T.forEach((q, i) => { const id = G.t - q.n, r = PISTA.dura - id; if (id > .4 && r > .5 || q.fim) return; mu = 1; if (r <= 0) q.fim = 1; const k = Math.max(0, Math.min(1, id * 4, r * 2)); for (let c = 0; c < cr; c++) { const s = cr > 1 ? (c ? 1 : -1) : (i % 2 ? 1 : -1); V.set(q.x + q.sx * s * .96, q.y - .08, q.z + q.sz * s * .96); Q.setFromEuler(E.set(s * q.sz * .3, q.g[c], -s * q.sx * .3)); S.set(.09, q.h[c] * k, .09); X.setMatrixAt(i * cr + c, k > 0 ? M.compose(V, Q, S) : zero); } }); if (mu) X.instanceMatrix.needsUpdate = true; }
  }, fn() { const A = T.filter(q => G.t - q.n < PISTA.dura); if (A.length) for (const e of inimigos(u)) if (e.pos.y < 1.6 + A[0].y && A.some(q => (q.x - e.pos.x) ** 2 + (q.z - e.pos.z) ** 2 < (1.25 + e.r) ** 2)) { poe(e, 'slow', .7, .5, 'lila'); if (Math.random() < .25) neve(v3(e.pos.x, .3, e.pos.z), .4, 2); } }, fim() { for (const o of [m, X]) if (o.parent) o.parent.remove(o); g.dispose(); m.material.dispose(); } });
}
// ----- armadura: placas de gelo presas no corpo do aliado -----
function placasGelo(r) {
  const J = r.J, L = []; if (!J || !J.tronco) return L; const oc = geo('plG', () => new THREE.OctahedronGeometry(1, 0)), poe1 = (j, g, p, s, rt) => { if (!J[j]) return; const m = new THREE.Mesh(g, matGelo()); m.position.set(...p); m.scale.set(...s); m.rotation.set(...rt); J[j].add(m); L.push(m); };
  poe1('tronco', oc, [0, .27, .12], [.17, .2, .06], [-.12, 0, 0]); poe1('tronco', oc, [0, .27, -.13], [.18, .22, .06], [.1, 0, 0]);
  for (const s of [-1, 1]) { const l = s > 0 ? 'E' : 'D'; poe1('tronco', oc, [s * .23, .44, 0], [.12, .08, .12], [0, 0, -s * .5]); for (let i = 0; i < 3; i++) poe1('tronco', pontaG(), [s * (.2 + i * .045), .46 - i * .02, -.03 + i * .02], [.035, .2 - i * .03, .035], [-.25, 0, -s * (.35 + i * .4)]); poe1('b' + l, oc, [0, -.17, .02], [.075, .15, .075], [0, .5, 0]); poe1('p' + l, oc, [0, -.17, .05], [.075, .17, .05], [0, 0, 0]); }
  return L;
}
function armaduraGelo(u, a) {
  if (a.armG) a.armG.v = 0; const A = a.armG = { v: 250 + temArv(u, 'c', 'escudo'), max: 250 + temArv(u, 'c', 'escudo'), de: u, t: G.t + 6 }; let r = a.rig, L = placasGelo(r), rac = 0; const tira = () => { for (const m of L) if (m.parent) m.parent.remove(m); L = []; };
  neve(centro(a), .6, 24, 2.4); FX.esferaLuz(centro(a), '#bfeeff', 1.7, .4); FX.anel(a.pos, '#bfeeff', 2.2, .4); Som.toca('gelo', 1.8); Som.toca('escudo', .8); numero(centro(a).add(v3(0, .9, 0)), 'ARMADURA!', '#9fe4ff', 1); if (a === G.ctrl) G.aviso = { t: 2.2, x: 'Armadura de gelo: 70% do dano volta para o inimigo!' };
  zona({ pos: a.pos.clone(), segue: a, d: 6, iv: .1, fn(z) { if (a.armG !== A || a.caido || a.fora) { z.d = 0; return; } if (a.rig !== r) { tira(); r = a.rig; L = placasGelo(r); } const k = A.v / A.max; if (k < .6 && rac < 1 || k < .3 && rac < 2) { rac++; estilhaca(centro(a), QL ? 6 : 3, .8); Som.toca('gelo', .7); } L.forEach((m, i) => { m.visible = !(rac > 0 && i % 5 === 2 || rac > 1 && i % 3 === 1); }); if (Math.random() < .3) FX.aura(centro(a), '#bfeeff', .5, .16, .6, .5); if (A.v <= 0) z.d = 0; },
    fim() { tira(); if (a.armG === A) a.armG = null; if (!G.ativo) return; const c = centro(a); estilhaca(c, QL ? 16 : 7, 1.2); neve(c, .7, 14, 3); Som.toca('gelo', 1.4); if (A.v <= 0) { FX.anel(a.pos, '#bfeeff', 5, .5); area(a.pos, 5, 20, u, { semBarr: 1, emp: 5, fn: e => { poe(e, 'slow', 2.5, .5, 'lila'); esfria(e, .4); } }); } } });
}
function seguraArmG(alvo, v, de) { // chamada dentro de dano(): desconta da armadura e devolve 70% para quem bateu
  const A = alvo.armG; if (!A || G.t > A.t || A.v <= 0) return v; const c = centro(alvo); FX.faiscas(c, '#cfefff', 6, 4, .3, .13); Som.toca('gelo', .35);
  if (de && de.time === 'e' && !de.morto && G.ativo) { const V2 = v * .7; FX.raio(c, centro(de), '#9fe4ff', .035, .16, .25); depois(.02, () => { if (!de.morto) comCX({ k: 'c', u: A.de, p: 'lon' }, () => dano(de, V2, A.de, { fura: 1, bruto: 1, espinho: 1 })); }); }
  const q = Math.min(A.v, v); A.v -= q; return v - q;
}
// ----- auréola: 50 estacas que procuram inimigos sorteados -----
const alvoEst = u => { const L = inimigos(u).filter(e => !(e.reflete > 0)), v = L.find(e => e.tipo === 'vilao'), S = L.filter(e => e !== v); return v && (!S.length || Math.random() < .3) ? v : S.length ? pick(S) : null; };
function aureola(u) {
  const g = new THREE.Group(), m0 = matGelo(); g.add(new THREE.Mesh(geo('aurT', () => new THREE.TorusGeometry(1, .055, 6, 40)), m0), new THREE.Mesh(geo('aurT2', () => new THREE.TorusGeometry(.8, .016, 5, 40)), matP('#bfeeff', 2.6)));
  const N = 24, cr = new THREE.InstancedMesh(pontaG(), m0, N * 2), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); for (let i = 0; i < N; i++) { const a = i / N * TAU, h = i % 3 ? .24 : .46; for (const s of [0, 1]) cr.setMatrixAt(i * 2 + s, M.compose(v3(Math.cos(a) * (s ? .97 : 1.03), Math.sin(a) * (s ? .97 : 1.03), 0), Q.setFromEuler(E.set(0, 0, a - Math.PI / 2 + (s ? Math.PI : 0))), v3(.05, s ? h * .4 : h, .05))); } g.add(cr); cr.frustumCulled = false; return g;
}
H.lila = {
  nome: 'Lila', papel: 'Suporte', cor: '#6fd0ff', desc: 'Mutante do gelo e namorada do Max. Calma, provoca todo mundo e congela qualquer discussão.', alc: 3.9, mun: { max: 60, rec: 1.5, reg: 4, n: 'Frio' },
  atk: { n: 'Névoa congelante', custo: 1, d: 'Segure para soltar uma névoa grande que fere os inimigos e cura os aliados sem parar. Quanto mais tempo dentro dela, mais lento o inimigo fica.', cd: .11, usa(u) {
    if (!(u.diam > G.t)) return nevoa(u); u.cd.a = .34; combo(u, [{ a: 'socoD', fn: socoDia(3, 27, 2) }, { a: 'socoE', fn: socoDia(3, 27, 2) }, { a: 'giro', d: .42, at: .14, fn: v => { socoDia(3.6, 46, 9, 1)(v); estilhaca(centro(v).add(frente(v, 1.3)), QL ? 7 : 3); Som.toca('gelo', .7); } }]); } },
  e: { n: 'Pista de gelo', d: 'O aliado na mira ganha uma pista de gelo por 6 s: 30% mais rápido e 25% mais dano. Inimigos que pisam no rastro ficam lentos.', cd: 14, usa(u) { anda(u, 'lancaD', .4); pistaGelo(u, amigoLila(u)); } },
  q: { n: 'Forma de diamante', d: 'Vira diamante por 8 s: luta com socos e chutes, causa 50% mais dano e recebe 25% menos.', cd: 24, usa(u) {
    const r = u.rig, d = 8; u.diam = G.t + d; u.nevT = 0; u.poseArma = null; u.recT = 0; vesteDiamante(r, true); mod(u, 'diamante', { dmg: 1.5, def: .75 }, d); anda(u, 'troca', .5); const c = centro(u); FX.esferaLuz(c, '#cfefff', 2.4, .45); FX.faiscas(c, '#e8fbff', 40, 8, .6, .2); FX.anel(u.pos, '#bfeeff', 3, .45); Som.toca('gelo', 2); Som.toca('escudo'); if (u === G.ctrl) G.aviso = { t: 2, x: 'Diamante: ataque de perto!' };
    zona({ pos: u.pos.clone(), segue: u, d, iv: .08, fn(z) { if (u.rig !== r || u.caido) { z.d = 0; return; } if (Math.random() < .5) FX.emite(FX.brilho, v3(u.pos.x + rnd(-.35, .35), u.pos.y + rnd(.3, 1.8), u.pos.z + rnd(-.35, .35)), 0, .2, 0, C('#f4fdff'), rnd(.12, .3), .22, { ar: 0 }); },
      fim() { u.diam = 0; u.mods = u.mods.filter(m => m.n !== 'diamante'); vesteDiamante(r, false); if (!G.ativo) return; estilhaca(centro(u), QL ? 20 : 8, 1.3); neve(centro(u), .7, 16, 3); Som.toca('gelo', 1.6); } }); } },
  c: { n: 'Armadura de gelo', d: 'Joga uma armadura no aliado da mira ou no mais ferido. Ela segura 250 de dano por 6 s e devolve 70% do dano para quem bateu.', cd: 14, usa(u) {
    anda(u, 'lancaE', .4); const a = amigoLila(u, true); if (a === u) return armaduraGelo(u, a); const m = new THREE.Mesh(geo('plG', () => new THREE.OctahedronGeometry(1, 0)), matGelo()), p0 = mao(u, 'E'); m.scale.setScalar(.26); Som.toca('gelo', .7); FX.item(m, .32, t => { m.position.lerpVectors(p0, centro(a), t); m.position.y += Math.sin(t * Math.PI) * 1.1; m.rotation.set(t * 9, t * 7, 0); neve(m.position, .1, 1, .4); }, () => { if (!a.caido && !a.fora && G.ativo) armaduraGelo(u, a); }); } },
  x: { n: 'Era do gelo', d: 'Uma auréola gigante de gelo dispara 50 estacas que perseguem inimigos sorteados.', fala: 'Fica frio aí!', usa(u) {
    const N = 50 + maisArv(u, 'x'), h = aureola(u), R1 = 2.3, cor = '#bfeeff', c = CX, tam = () => Math.min(u.pos.y + 3.5, (G.cena.teto || 99) - 1.4); let n = 0; u.trava = 5.3; u.voa = true; u.altV = 1.5; poe(u, 'inv', 5.5); u.poseArma = null; anda(u, 'ceu', 1.2); G.clarao = { c: '#dff6ff', t: .4 }; Som.toca('gelo', 2.4); Som.toca('trovao', .7); treme(.4); neve(centro(u), 1.4, 50, 5); FX.anel(u.pos, cor, 7, .7);
    const solta1 = i => { const e = alvoEst(u), a = G.t * 5 + i * 2.4, f = frente(u), p = v3(u.pos.x - f.x * .9 + f.z * Math.cos(a) * R1, tam() + Math.sin(a) * R1 * .9, u.pos.z - f.z * .9 - f.x * Math.cos(a) * R1), forte = i >= N - 10 ? 1.6 : 1, dir = f.clone().multiplyScalar(.6).add(v3(f.z * Math.cos(a), Math.sin(a) * .8 + .5, -f.x * Math.cos(a)));
      const b = tiro(u, { de: p, dir, forma: 'estaca', cor, k: 1.6, tam: forte > 1 ? .56 : .44, v: 27, r: .5, vida: 3.4, dmg: 44 * forte, emp: 4, alvo: e, busca: 4.5, fantasma: 1, semCoice: 1, som: 'gelo', rastro: QL ? .03 : .09, passo(q, dt) { q.busca += dt * 9; if (!q.alvo || q.alvo.morto || q.alvo.some) q.alvo = alvoEst(u); }, fn: e2 => { poe(e2, 'slow', 1.6, .45); esfria(e2, .2); }, aoFim(q, al) { if (QL || i % 2) estilhaca(q.clone(), 3, 1.1); if (al || q.y > .3) return; const s = new THREE.Mesh(FORMA.estaca(), matGelo()); s.scale.setScalar(.4); s.position.set(q.x, .5, q.z); s.rotation.set(Math.PI / 2 + rnd(-.4, .4), 0, rnd(-.4, .4)); FX.item(s, 3, t => { if (t > .7) s.scale.setScalar(.4 * (1 - (t - .7) / .3) + .001); }); } }); if (QL) b.m.material = matGelo();
      FX.faiscas(p, cor, 4, 4, .25, .16); if (i % 3 === 0) Som.toca('gelo', .5); if (i % 5 === 0 && u === G.ctrl) treme(.12); };
    FX.item(h, 5.4, t => { const f = frente(u), k = suave(Math.min(1, t * 9)) * (t > .94 ? Math.max(.01, 1 - (t - .94) / .06) : 1); h.position.set(u.pos.x - f.x * .9, tam(), u.pos.z - f.z * .9); h.rotation.set(0, u.yaw, t * 16); h.scale.setScalar(R1 * k + .001); if (Math.random() < .5) neve(v3(h.position.x, h.position.y - 1, h.position.z), 2.2, 1, 1.4); });
    zona({ pos: u.pos.clone(), segue: u, d: 5.4, iv: 0, fn(z) { if (!G.ativo) return; u.altV = 1.5; while (n < N && z.t > .7 + n * 4 / N) { if (n % 8 === 0) anda(u, 'ceu', .7); solta1(n++); } }, fim() { u.voa = false; u.altV = undefined; u.trava = 0; if (!G.ativo) return; estilhaca(h.position.clone(), QL ? 26 : 10, 2); neve(h.position, 2.6, 30, 5); Som.toca('gelo', 2); } }); } }
};
Object.assign(NOMES, { lila: 'Lila' }); Object.assign(PRONUNCIA, { Lila: 'Lila' }); Object.assign(VOZES, { lila: [1.12, 1, 1] });
const querLila = (u, k, L) => k === 'q' ? L < 5 : k === 'c' ? vivos().some(h => h.vida / h.max < .75) || L < 6 : L < 18;
{ const f = visual; visual = function (u, dt) { f(u, dt); if (u.frioT > G.t - 1.2 && u.rig && u.rig.mat && !u.rig.leve) { const w = u.rig.mat.userData.flash.value; if (w.w < .05) w.set(.5, .82, 1, .12 + .34 * u.frioL); } }; } // o inimigo vai ficando azul
{ const f = dano; dano = function (alvo, v, de, o) { const r = f(alvo, v, de, o); // carta do Max em quem está bem congelado: o gelo explode em rosa e azul
  if (r > 0 && de && de.id === 'max' && !(alvo.cbML > G.t) && frioDe(alvo) > .7) { alvo.cbML = G.t + 1.5; const c = centro(alvo); depois(.08, () => { FX.explosao(c, '#ff5fae', 2.2); FX.anel(c, '#7fdcff', 3.4, .4, c.y); estilhaca(c, QL ? 12 : 5, 1.2); Som.toca('expl', .6); area(v3(c.x, 0, c.z), 3.2, 60, de, { semBarr: 1, emp: 5 }); }); } return r; }; }
// ----- os materiais dela e da DLC 3 são preparados atrás da tela de carga, para nenhum poder travar a luta na primeira vez -----
function ensaiaLila(g) { // devolve os materiais de uso único, para soltar depois
  const li = G.her && G.her.find(u => u.id === 'lila' && u.rig && u.rig.pele), solto = [], bx = geo('aq', () => new THREE.BoxGeometry(.1, .1, .1)); const poe1 = (m, inst) => { g.add(new THREE.Mesh(bx, m)); if (inst) { const x = new THREE.InstancedMesh(bx, m, 1); x.setMatrixAt(0, new THREE.Matrix4()); g.add(x); } return m; };
  if (li) { poe1(matGelo(), 1); solto.push(poe1(matPista())); const s = new THREE.SkinnedMesh(li.rig.pele.geometry, matDiamante()); s.castShadow = s.receiveShadow = true; s.bind(li.rig.pele.skeleton, new THREE.Matrix4()); g.add(s); }
  if (J.dlc === 3) { poe1(matLima(), 1); const l = new THREE.LineBasicMaterial({ transparent: true, opacity: .55 }); solto.push(poe1(matCasca('#ffffff')), l); g.add(new THREE.LineSegments(geo('aqL', () => new THREE.EdgesGeometry(bx)), l)); }
  return solto;
}
