'use strict';
// ===== Impacto dos golpes nos vilões =====
// Vale para todos: o tiranossauro em tamanho grande (escala 1) e os vilões de tamanho humano em escala menor (r.imp).
// Só imagem: o dano, a vida e os ataques não mudam. Cada golpe mostra uma onda de choque no ponto atingido, lascas
// que voam, um efeito do elemento e uma marca que fica presa na pele por alguns segundos. Sem golpe, o corpo é o mesmo de antes.
const IMP = { fogo: 1, raio: 2, gelo: 3, soco: 4, energia: 5 }, ELIMP = { fogo: 'fogo', solar: 'fogo', trovao: 'raio', gelo: 'gelo', terra: 'soco' };
const DURA = { fogo: 2.6, raio: 1, gelo: 2.2, soco: 1.6, energia: 1.5 };

// ---------- pele: até 6 marcas no tiranossauro e 3 nos vilões humanos (3 e 2 na Baixa) guardadas na posição de repouso, por isso acompanham o corpo ----------
function peleMarcada(m, E = 1, L0 = null) { // E: quanto o desenho da marca encolhe; L0: marcas de outra malha do mesmo corpo
  const n = E > 1 ? QL ? 3 : 2 : QL ? 6 : 3, L = L0 || Array.from({ length: n }, () => ({ t: 0 })), f = m.onBeforeCompile;
  if (!L0) { L.uP = { value: L.map(() => new THREE.Vector4(0, 0, 0, 1)) }; L.uC = { value: L.map(() => new THREE.Vector4()) }; L.uT = { value: 0 }; } const { uP, uC, uT } = L;
  const k0 = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : ''; // quem já tem pintura própria (o brilho do Calypso) não divide o material com os outros
  m.customProgramCacheKey = () => 'marcas' + n + '|' + E + k0;
  m.onBeforeCompile = s => {
    f(s); s.uniforms.uMp = uP; s.uniforms.uMc = uC; s.uniforms.uMt = uT;
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec4 uMp[${n}];uniform vec4 uMc[${n}];uniform float uMt;\nvoid main() {`)
      .replace('#include <lights_physical_fragment>', `vec3 mP=vOp*${E.toFixed(2)};for(int i=0;i<${n};i++){float w=uMc[i].w;if(w<=0.)continue;float r=length(vOp-uMp[i].xyz)/uMp[i].w;if(r>1.35)continue;
float tp=floor(w),v=fract(w),q=1.-v;vec3 c=uMc[i].rgb;float n=ns(mP*6.5+float(i)*3.)*.65+ns(mP*17.)*.35;float rr=r+(n-.5)*.75,some=smoothstep(0.,.3,v);
float onda=smoothstep(.16,0.,abs(r-q*7.))*smoothstep(1.35,.6,r);totalEmissiveRadiance+=(c*.7+.3)*onda*1.5;
if(tp<1.5){float R=.55+.45*smoothstep(0.,.5,q);float d=smoothstep(R,R-.3,rr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.014,.013),d*.9*some);
float lg=ns(vec3(mP.x*5.,mP.y*4.-uMt*4.5,mP.z*5.))*.6+ns(vec3(mP.x*12.,mP.y*9.-uMt*8.,mP.z*12.))*.4;float br=smoothstep(.13,0.,abs(rr-R))*some;float fg=smoothstep(.46,.72,lg)*smoothstep(1.05,.2,r)*smoothstep(.05,.45,v);float vz=smoothstep(.07,0.,abs(ns(mP*8.)-.5))*d*some;
totalEmissiveRadiance+=c*(br*2.2+fg*2.6+vz*1.1)+vec3(1.,.8,.45)*fg*fg*c.r*1.1;}
else if(tp<2.5){float a=abs(ns(mP*3.4+vec3(floor(uMt*16.)*1.7))-.5),b=abs(ns(mP*7.5-vec3(floor(uMt*16.)*2.3))-.5);float l=smoothstep(.045,0.,a)+smoothstep(.04,0.,b)*.6;totalEmissiveRadiance+=(c+.25)*l*smoothstep(1.5,.2,r)*some*2.4;}
else if(tp<3.5){float d=smoothstep(1.,.45,rr)*some;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.86,.94),d*.85);float cr=min(abs(ns(mP*6.)-.5),abs(ns(mP*13.)-.5)*1.2);totalEmissiveRadiance+=c*(smoothstep(.06,.01,cr)*d*1.7+smoothstep(.2,0.,abs(rr-.8))*some*.9);}
else{float k=min(abs(ns(mP*5.+2.)-.5),abs(ns(mP*10.)-.5)*1.3);float a=smoothstep(1.05,.25,rr)*some,l=smoothstep(.07,.015,k)*a;float e=tp<4.5?1.3:1.9;diffuseColor.rgb*=1.-a*(tp<4.5?.45:.25);diffuseColor.rgb*=1.-smoothstep(.09,.03,k)*a*.7;totalEmissiveRadiance+=c*l*e*(.35+v*1.3)+c*smoothstep(.75,0.,r)*smoothstep(.72,1.,v)*1.1;}}
#include <lights_physical_fragment>`);
  };
  return L;
}
function pontosPele(q, gr = .42) { // pontos espalhados pelo corpo, cada um preso à sua junta: é neles que o golpe aparece
  if (q.userData.pts) return q.userData.pts; const P = q.attributes.position, N = q.attributes.normal, I = q.attributes.skinIndex, W = q.attributes.skinWeight, L = [], g = new Set();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.round(x / gr) + '|' + Math.round(y / gr) + '|' + Math.round(z / gr); if (g.has(k)) continue; g.add(k); const w = [W.getX(i), W.getY(i), W.getZ(i), W.getW(i)], j = w.indexOf(Math.max(...w)); L.push({ p: v3(x, y, z), n: v3(N.getX(i), N.getY(i), N.getZ(i)), b: [I.getX(i), I.getY(i), I.getZ(i), I.getW(i)][j] }); }
  return q.userData.pts = L;
}

// ---------- lascas: uma malha só para todos os pedaços ----------
const lascas = { n: 96, i: 0, L: Array.from({ length: 96 }, () => ({ t: 0 })), m: null,
  poe(cena, frio) { if (this.m && this.m.parent === cena) return; if (this.m) { this.m.material.dispose(); this.m.dispose(); } for (const d of this.L) d.t = 0; const m = this.m = new THREE.InstancedMesh(geo('lasca', () => new THREE.TetrahedronGeometry(1, 0)), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: C(frio ? '#1d5f96' : '#2a2a30'), emissiveIntensity: .35, roughness: .15, metalness: .05, flatShading: true }), this.n); m.setColorAt(0, new THREE.Color(1, 1, 1)); m.count = 0; m.frustumCulled = false; cena.add(m); },
  solta(p, n, q, v, cor, tam) { if (!this.m) return; for (let i = 0; i < q; i++) { const d = this.L[this.i]; this.i = (this.i + 1) % this.n; Object.assign(d, { t: rnd(.8, 1.4), x: p.x, y: p.y, z: p.z, vx: (n.x + rnd(-.75, .75)) * v * rnd(.5, 1.2), vy: (n.y * .6 + rnd(.1, 1.1)) * v * rnd(.5, 1), vz: (n.z + rnd(-.75, .75)) * v * rnd(.5, 1.2), s: tam * rnd(.5, 1.3), a: rnd(TAU), g: rnd(-13, 13), c: C(pick(cor)) }); } },
  passo(dt) { const m = this.m; if (!m) return; const M = this.M || (this.M = new THREE.Matrix4()), Q = this.Q || (this.Q = new THREE.Quaternion()), E = this.E || (this.E = new THREE.Euler()), a = this.a || (this.a = v3()), b = this.b || (this.b = v3()); let n = 0;
    for (const d of this.L) { if (d.t <= 0) continue; d.t -= dt; d.vy -= 15 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < .05 && d.vy < 0) { d.y = .05; d.vy *= -.35; d.vx *= .5; d.vz *= .5; d.g *= .5; } d.a += d.g * dt; const s = d.s * Math.min(1, Math.max(0, d.t) * 4); m.setMatrixAt(n, M.compose(a.set(d.x, d.y, d.z), Q.setFromEuler(E.set(d.a, d.a * .7, d.a * .3)), b.set(s * .55, s * 1.5, s * .4))); m.setColorAt(n++, d.c); }
    if (n || m.count) { m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } }
};
const GELADO = { gelc: 1, gelcrex: 1 }, LASCA = { gelo: ['#d9f4ff', '#8fd6f7', '#4aa3dd'], pele: ['#2b6fae', '#1c4f86', '#9fdcf7'] };
const lascasDe = u => u.lascas || (u.lascas = GELADO[u.id] ? [...LASCA.gelo, ...LASCA.pele] : (c => [c, c.clone().lerp(C('#ffffff'), .6), c.clone().multiplyScalar(.28), C('#26262c'), C('#8d8f98')].map(x => '#' + x.getHexString()))(C(u.cor || '#a0a0a8').clone()));

// ---------- corpo: liga as marcas e faz o bicho ceder para o lado do golpe ----------
const LONGE = n => /hand|thumb|index|middle|ring|pinky|lowerarm/.test(n) ? .55 : /foot|ball|upperarm|clavicle/.test(n) ? .25 : /calf|thigh/.test(n) ? .1 : 0; // o golpe marca de preferência o tronco e a cabeça, não a mão que passa na frente
function sente(r) { // liga as marcas; chamada quando o vilão recebe o corpo
  if (!r.pele || r.marcas) return r; const gr = r.tipo === 'bicho', E = gr ? 1 : 4; r.imp = gr ? 1 : .24; r.marcas = peleMarcada(r.pele.material, E); if (!gr) for (const k of ['cara', 'extra', 'acess', 'mascara']) if (r[k] && r[k].isSkinnedMesh) peleMarcada(r[k].material, E, r.marcas);
  r.pts = pontosPele(r.pele.geometry, gr ? .42 : .13).map(a => Object.assign({ P: v3(), N: v3(), k: gr ? 0 : LONGE(r.pele.skeleton.bones[a.b].name) }, a)); if (!gr || !r.animaP) return r; /* os de tamanho humano já cedem ao golpe na animação do jogo */ const J = r.J, f = r.animaP, of = [0, 0, 0, 0]; let mola = [0, 0];
  r.animaP = (u, dt, ...a) => {
    J.corpo.rotation.x -= of[0]; J.corpo.rotation.z -= of[1]; J.pesc.rotation.x -= of[2]; J.pesc.rotation.z -= of[3]; f(u, dt, ...a);
    let d = Math.min(dt, .05); for (const [i, k] of [[0, 'tz'], [1, 'tx']]) { let x = u[k] || 0, v = u[k + 'V'] || 0; for (let n = Math.ceil(d / .01), h = d / (n || 1); n > 0; n--) { v += (-x * 130 - v * 13) * h; x += v * h; } u[k] = x; u[k + 'V'] = v; mola[i] = clamp(x, -1.3, 1.3); }
    of[0] = mola[0] * .07; of[1] = -mola[1] * .085; of[2] = mola[0] * -.13; of[3] = -mola[1] * .12; J.corpo.rotation.x += of[0]; J.corpo.rotation.z += of[1]; J.pesc.rotation.x += of[2]; J.pesc.rotation.z += of[3];
  };
  return r;
}
{ const f = poeRig; poeRig = function (u, r) { if (u.tipo === 'vilao' && r) sente(r); f(u, r); if (u.tipo === 'vilao' && FX.cena) { lascas.poe(FX.cena, GELADO[u.id]); ondas.poe(FX.cena); } }; }

// ---------- onde o golpe pegou ----------
const _mB = [], _fora = v3();
function leva(r, a) { const s = r.pele.skeleton, m = (_mB[0] || (_mB[0] = new THREE.Matrix4())).multiplyMatrices(s.bones[a.b].matrixWorld, s.boneInverses[a.b]); a.P.copy(a.p).applyMatrix4(m); a.N.copy(a.n).transformDirection(m); return a; }
function ondePegou(u, de, o) {
  const r = u.rig, c = centro(u), cx = CX || {}, b = cx.tiro; let p = null, d = null;
  if (o.eo) p = o.eo; else if (cx.raio) { p = cx.raio.a; d = cx.raio.d; } else if (b && b.de === de && !b.fim) { p = b.pos; d = b.vel.clone().normalize(); } else { p = o.o || (de && de.pos ? centro(de) : c); d = v3(c.x - p.x, 0, c.z - p.z).normalize(); }
  if (!r.pts) { const n = v3(p.x - c.x, .15, p.z - c.z).normalize(); return { P: c.clone().addScaledVector(n, u.r * .75), N: n }; }
  const E = r.imp; let best = null, m = 1e9; const s = r.pele.skeleton; if (r.ptT !== G.t) { r.ptT = G.t; const B = r.mb || (r.mb = s.bones.map(() => new THREE.Matrix4())); s.bones.forEach((x, i) => B[i].multiplyMatrices(x.matrixWorld, s.boneInverses[i])); for (const a of r.pts) { a.P.copy(a.p).applyMatrix4(B[a.b]); a.N.copy(a.n).transformDirection(B[a.b]); } }
  for (const a of r.pts) { let e; if (d) { _fora.copy(a.P).sub(p); const t = _fora.dot(d); e = Math.sqrt(Math.max(0, _fora.lengthSq() - t * t)) + Math.max(0, t) * .12 + (a.N.dot(d) > -.1 ? 1.4 * E : 0); } else e = a.P.distanceTo(p); e += Math.random() * .4 * E + a.k; if (e < m) { m = e; best = a; } }
  return best;
}
function tipoGolpe(de) { const h = de && de.dono || de, k = CX && CX.k; if (!h) return 'energia'; if (h.id === 'lightblade') return 'fogo'; if (h.el) return ELIMP[h.el] || 'energia'; if (h.id === 'shadow' && (h.forma || k === 'x')) return 'raio'; return CX && CX.p === 'fis' ? 'soco' : 'energia'; }
function corGolpe(de, tp) { const h = de && de.dono || de, c = CX && CX.cor; if (tp === 'raio' && h && h.id === 'shadow') return '#8fdcff'; if (tp === 'gelo') return '#35c4ff'; if (typeof c === 'string') return c; const E = h && h.el && def(h).el; return E && E[h.el] && E[h.el].cor || h && H[h.id] && H[h.id].cor || '#ffffff'; }

// ---------- o efeito ----------
// dez anéis prontos, reaproveitados: criar um a cada golpe custava tempo de quadro
const ondas = { L: [], i: 0,
  poe(cena) { if (this.L[0] && this.L[0].m.parent === cena) return; for (const o of this.L) { if (o.m.parent) o.m.parent.remove(o.m); o.m.material.dispose(); } this.L = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(geo('ondaP', () => new THREE.RingGeometry(.8, 1, 40)), FX.mat('#ffffff', 2)); m.visible = false; m.frustumCulled = false; cena.add(m); return { m, t: 1, d: 1, r: 1, z: 1 }; }); },
  passo(dt) { for (const o of this.L) { if (!o.m.visible) continue; o.t += dt / o.d; if (o.t >= 1) { o.m.visible = false; continue; } o.m.scale.setScalar(.12 * o.z + o.r * (1 - Math.pow(1 - o.t, 3))); o.m.material.opacity = (1 - o.t) * (1 - o.t) * (o.z < 1 ? .6 : .9); } }
};
const _olho = v3();
function ondaPele(p, n, cor, r, d = .34, z = 1) { if (!ondas.L.length) return; const o = ondas.L[ondas.i], m = o.m, c = C(cor); ondas.i = (ondas.i + 1) % ondas.L.length; m.geometry = z < 1 ? geo('ondaPf', () => new THREE.RingGeometry(.88, 1, 40)) : geo('ondaP', () => new THREE.RingGeometry(.8, 1, 40)); m.material.color.setRGB(c.r * 2, c.g * 2, c.b * 2); _olho.copy(cam.position).sub(p).normalize(); m.position.copy(p).addScaledVector(n, .15 * z).addScaledVector(_olho, .45 * z); m.lookAt(_olho.multiplyScalar(.75).addScaledVector(n, .5).add(m.position)); /* virada para quem olha, senão some dentro do corpo */ Object.assign(o, { t: 0, d, r, z }); m.visible = true; m.scale.setScalar(.12 * z); m.material.opacity = z < 1 ? .6 : .9; }
function labareda(p, n, cor, q, tam, forca = 1, z = 1) { const e = .22 * z; const c = C(cor), cl = c.clone().lerp(C('#fff0b8'), .45); for (let i = 0; i < q; i++) FX.emite(FX.brilho, { x: p.x + rnd(-e, e), y: p.y + rnd(-e * .7, e), z: p.z + rnd(-e, e) }, n.x * rnd(.2, 1.4) * forca + rnd(-.3, .3), rnd(1.2, 2.8) * (z < 1 ? .7 : 1), n.z * rnd(.2, 1.4) * forca + rnd(-.3, .3), i % 3 ? c : cl, tam * rnd(.6, 1.25), rnd(.28, .6), { ar: 1.2, a: .85 }); }
function impacto(u, v, de, o, k0 = 1) {
  const r = u.rig, a = ondePegou(u, de, o); if (!a) return; const tp = tipoGolpe(de), cor = corGolpe(de, tp), k = clamp(Math.sqrt(v / 55), .35, 2) * k0, p = a.P, n = a.N, E = r.imp || (u.r > 1.5 ? 1 : .32), z = E < 1 ? .55 : 1; // E: tamanho na pele; z: tamanho no ar
  if (r.marcas && a.p) { // marca na pele: golpes seguidos no mesmo lugar reforçam a mesma marca
    let m = r.marcas.find(x => x.t > 0 && x.tp === tp && x.a.p.distanceTo(a.p) < .75 * E); if (m) { m.r = Math.min(1.5 * E, m.r + .05 * k * E); if (m.t < m.d * .8) m.t = m.d * .8; } else { m = r.marcas.reduce((x, y) => y.t < x.t ? y : x); Object.assign(m, { a, tp, r: clamp(.6 + .42 * k, .7, 1.35) * E, d: DURA[tp] * clamp(.7 + k * .3, .8, 1.3) }); m.t = m.d; } m.c = C(cor); m.cor = cor; }
  const agora = G.t; r.orc = Math.min(5, (r.orc === undefined ? 5 : r.orc) + Math.max(0, agora - (r.orcT || 0)) * (E < 1 ? 7 : 11)); r.orcT = agora; if (v < 90 && r.orc < 1) return; r.orc -= 1; // muitos golpes juntos não enchem a tela
  ondaPele(p, n, cor, (.7 + k * 1.05) * (E < 1 ? .32 : 1), .34, z); if (v >= 45) ondaPele(p, n, '#ffffff', (.5 + k * .7) * (E < 1 ? .32 : 1), .22, z); FX.emite(FX.brilho, p, 0, 0, 0, C(cor).clone().lerp(C('#ffffff'), .5), (.9 + k * .9) * z, .1, { ar: 0 });
  lascas.solta(p, n, Math.round((4 + k * 8) * (tp === 'gelo' ? 1.7 : 1) * (E < 1 ? .75 : 1)), (3.2 + k * 2.4) * (E < 1 ? .8 : 1), tp === 'gelo' ? LASCA.gelo : lascasDe(u), (.1 + k * .075) * (E < 1 ? .34 : 1));
  if (tp === 'fogo') { labareda(p, n, cor, 5 + k * 6 | 0, (.5 + k * .22) * z, 1.6, z); FX.faiscas(p, cor, 5 + k * 6 | 0, 5, .6, .12 * (z < 1 ? .75 : 1), 6); FX.fumaca(p, GELADO[u.id] ? '#dcecf4' : '#3a3634', E < 1 ? 1 : 1 + k | 0, (.7 + k * .3) * z, .9, 1, .28); } // no gelo sai vapor; nos outros, fumaça
  else if (tp === 'raio') { for (let i = 0; i < (E < 1 ? 1 : 2); i++) { const b = r.pts ? pick(r.pts) : null; if (b && b.P.distanceTo(p) < 2.8 * (E < 1 ? .4 : 1)) FX.raio(p, b.P.clone().addScaledVector(b.N, .1), cor, .05 * z, .2, .4 * z); } FX.faiscas(p, cor, 12 + k * 7 | 0, 7, .35, .14 * (z < 1 ? .75 : 1), 3); }
  else if (tp === 'gelo') { FX.faiscas(p, '#e8fbff', 12 + k * 8 | 0, 5, .55, .17 * (z < 1 ? .75 : 1), 5); FX.fumaca(p, '#d4efff', 2, .7 * z, .8, 1, .3); }
  else { FX.faiscas(p, cor, 10 + k * 9 | 0, 6.5, .45, .16 * (z < 1 ? .75 : 1), 7); FX.fumaca(p, GELADO[u.id] ? '#a9c6d8' : '#8a8a92', E < 1 ? 1 : 1 + k | 0, (.5 + k * .2) * z, .6, 1.2, .26); }
  if (v >= 60 && !(r.luzT > agora)) { r.luzT = agora + .15; FX.luz(p, cor, 2 + k, .2); }
}
{ const f = dano; dano = function (a, v, de, o) { const tem = a && a.tipo === 'vilao' && a.rig && !a.morto && G.ativo && de && de.time === 'h', prot = tem && a.piso && a.vida <= a.piso && !(a.st.inv > 0), r = f(a, v, de, o); if (tem && (r > 0 || prot)) try { impacto(a, r > 0 ? r : v, de, o || {}, r > 0 ? 1 : .6); } catch (e) { console.error(e); } return r; }; } // protegido também mostra a pancada, mais fraca
// cor e direção de cada golpe
{ const f = tiro; tiro = function (u, o) { const b = f(u, o); if (b && b.cx) { b.cx.cor = o.cor; b.cx.tiro = b; b.cx.raio = null; } return b; }; }
{ const f = golpe; golpe = function (u, o) { return u.time !== 'h' ? f(u, o) : comCX(Object.assign({}, CX, { cor: o.cor, tiro: null, raio: null }), () => f(u, o)); }; }
{ const f = raioReto; raioReto = function (u, o) { if (u.time !== 'h') return f(u, o); const a = (o.de || mao(u, o.mao)).clone(); return comCX(Object.assign({}, CX, { cor: o.cor, tiro: null, raio: { a, d: dirMira(u, a) } }), () => f(u, o)); }; }

// ---------- a cada quadro ----------
{ const f = FX.passo; FX.passo = function (dt) {
  f.call(this, dt); lascas.passo(dt); ondas.passo(dt); if (G.us) for (const u of G.us) if (u.tipo === 'vilao' && u.rig && u.rig.marcas) passoMarcas(u.rig, dt); }; }
function passoMarcas(r, dt) {
  const L = r.marcas, E = r.imp, z = E < 1 ? .55 : 1; L.uT.value = (L.uT.value + dt) % 600;
  for (let i = 0; i < L.length; i++) { const m = L[i], c = L.uC.value[i]; if (!(m.t > 0) || (m.t -= dt) <= 0) { c.w = 0; continue; } L.uP.value[i].set(m.a.p.x, m.a.p.y, m.a.p.z, m.r); c.set(m.c.r, m.c.g, m.c.b, IMP[m.tp] + clamp(m.t / m.d, .001, .985));
    if (m.tp === 'fogo' && m.t > m.d * .25 && r.g.visible) { m.e = (m.e || 0) + dt * (QL ? E < 1 ? 9 : 14 : 6) * m.r / E; while (m.e > 1) { m.e--; leva(r, m.a); labareda(m.a.P, m.a.N, m.cor, 1, (.5 * m.r / E + .12) * z, .5, z); if (Math.random() < .07) FX.fumaca(m.a.P, '#cfe2ec', 1, .7 * z, 1, .7, .2); } } }
}
