'use strict';
// ===== Utilidades, material dos personagens, moldes 3D, som e voz =====
const V3 = THREE.Vector3, TAU = Math.PI * 2;
const v3 = (x = 0, y = 0, z = 0) => new V3(x, y, z);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const suave = t => t * t * (3 - 2 * t);
const angDif = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const distXZ = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const corCache = {};
const C = h => corCache[h] || (corCache[h] = new THREE.Color(h).convertSRGBToLinear());

// tinta: cor, aspereza, metal, brilho
const tintas = {};
let TROCA_COR = null; // quando ligada, muda as cores de quem está sendo modelado (Reverso, golem azul, fera vermelha)
function T(c, r = .8, m = 0, e = 0) { if (TROCA_COR) c = TROCA_COR(c, e); const k = c + '|' + r + '|' + m + '|' + e; return tintas[k] || (tintas[k] = { c: C(c), r, m, e }); }

// ----- qualidade: 0 Baixa, 1 Média, 2 Alta -----
// px: pontos na tela; dpr: nitidez máxima; dq: detalhe dos corpos; som: sombra; luz: luzes dos golpes; lim: segundos por quadro que fazem baixar a nitidez
const QUALIS = [
  { n: 'Baixa', t: 'Leve, para celular. Meta de 30 FPS.', px: 5.2e5, dpr: 1.25, num: 1.25, dq: .42, fios: .5, som: 1024, luz: 1, amostras: 0, brilho: 0, lim: .036, qmin: .6 },
  { n: 'Média', t: 'Equilíbrio, para celular forte ou computador simples.', px: 1e6, dpr: 1.5, num: 1.5, dq: .65, fios: .75, som: 1024, luz: 2, amostras: 2, brilho: 4, lim: .029, qmin: .55 },
  { n: 'Alta', t: 'O melhor visual, para computador.', px: 1.7e6, dpr: 1.5, num: 2, dq: 1, fios: 1, som: 2048, luz: 3, amostras: 4, brilho: 2, lim: .029, qmin: .5 }];
const CELULAR = !!(window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
let QL = CELULAR ? 0 : 2, qualAuto = true;
try { const n = localStorage.getItem('tfpiloto_qualidade'); if (n !== null && QUALIS[+n]) { QL = +n; qualAuto = false; } } catch (e) { }
let QC = QUALIS[QL];
// ruído pronto em uma imagem de 256 x 256: consultar é muito mais leve que calcular em cada ponto da tela
// luz apagada, ou longe demais para chegar naquele ponto, não entra na conta: a imagem é a mesma e a placa trabalha menos
{ const pulaLuz = 'RE_Direct( directLight, geometry, material, reflectedLight );', c = THREE.ShaderChunk.lights_fragment_begin, i = c.indexOf(pulaLuz, c.indexOf('NUM_POINT_LIGHTS > 0')); if (i > 0 && !/[?&]lento/.test(location.search)) THREE.ShaderChunk.lights_fragment_begin = c.slice(0, i) + 'if ( directLight.visible ) ' + c.slice(i); }
// superfície de costas para o sol já fica escura: não precisa consultar a sombra ali. A imagem é a mesma
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/(directionalLightShadow = directionalLightShadows[\s\S]*?)all\( bvec2\( directLight\.visible, receiveShadow \) \)/, '$1( directLight.visible && receiveShadow && dot( geometry.normal, directLight.direction ) > 0. )');
const TEX_F = { value: null }; // manchas do cenário e do céu já somadas em uma imagem, de -32 a 32: uma consulta no lugar de quatro. As rachaduras seguem na conta, finas demais para a imagem
const TEX_R = { value: null }; // preenchida em jogo.js, pela placa de vídeo, com a mesma conta de sempre

// tecido solto: 'pano' diz a quantos metros o ponto está de onde a roupa prende. uPano: inclinação (x, z), abertura e tempo do vento
const PANO_V = `attribute float pano; uniform vec4 uPano; uniform float uVento;
void panoOnda(vec3 p,out vec2 d,out float w,out vec3 g){d=normalize(p.xz-vec2(0.,-.03)+vec2(1e-4));float a=atan(d.x,d.y),f1=a*4.+p.y*7.+uPano.w,f2=a*7.-p.y*4.+uPano.w*1.7;float A=uVento*pano;w=A*(sin(f1)+.5*sin(f2));float da=A*(4.*cos(f1)+3.5*cos(f2))*3.2,dy=A*(7.*cos(f1)-2.*cos(f2));g=vec3(d.y,0.,-d.x)*da+vec3(0.,dy,0.);}`;
const PANO_P = `if(pano>0.){vec2 dp;float wp;vec3 gp;panoOnda(position,dp,wp,gp);float cp=pano*.6+pano*pano*.4;vec2 op=uPano.xy*cp;float ip=dot(op,dp);if(ip<0.)op-=dp*ip*.85;op+=dp*(uPano.z*cp+max(wp,wp*.35));transformed.xz+=op;transformed.y+=min(.5*dot(op,op)/max(pano,.05),pano*.5);}`;
function matCorpo(o = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 1 }, o));
  m.defines.QL = QL; m.userData.flash = { value: new THREE.Vector4(0, 0, 0, 0) };
  m.onBeforeCompile = s => {
    s.uniforms.uFlash = m.userData.flash; s.uniforms.tR = TEX_R;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mat; varying vec3 vMt; varying vec3 vOp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMt=mat; vOp=position;');
    if (m.userData.pano) { Object.assign(s.uniforms, m.userData.pano); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef PANO\n' + PANO_V + '\n#endif').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifdef PANO\nif(pano>0.){vec2 dp;float wp;vec3 gp;panoOnda(position,dp,wp,gp);objectNormal=normalize(objectNormal-gp*sign(dot(objectNormal.xz,dp)+1e-4));}\n#endif').replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#ifdef PANO\n' + PANO_P + '\n#endif'); }
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vMt; varying vec3 vOp; uniform vec4 uFlash; uniform sampler2D tR;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 r=texture2D(tR,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).rg;return mix(r.x,r.y,f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
// grão do tecido e poros só entram na conta onde cabem em um ponto da tela; mais longe, vale a média
float pxT=max(length(dFdx(vOp)),length(dFdy(vOp))),finoT=1.-smoothstep(.004,.007,pxT),largoT=1.-smoothstep(.022,.036,pxT);
float nA=.5;if(largoT>0.)nA=mix(.5,ns(vOp*22.),largoT);
#if QL>0
float nB=.5;if(finoT>0.)nB=mix(.5,ns(vOp*vec3(190.,120.,190.)),finoT);
#else
float nB=.5;
#endif
diffuseColor.rgb=max(diffuseColor.rgb,vec3(0.));diffuseColor.rgb*=.84+.2*nA+.1*nB*vMt.x;
float pele=clamp(-vMt.y*50.,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,pow(diffuseColor.rgb,vec3(1.04,1.16,1.2))*.93,pele);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{vec3 Nn=geometry.normal;float fr=pow(1.-clamp(dot(Nn,geometry.viewDir),0.,1.),3.);
#if NUM_DIR_LIGHTS>0
float nl=dot(Nn,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.95,.22,.1)*smoothstep(-.4,.12,nl)*(1.-smoothstep(.1,.55,nl))*.2*pele;
#endif
#if NUM_HEMI_LIGHTS>0
reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.75+.02)*hemisphereLights[0].skyColor*fr*(.55+.45*Nn.y)*1.1;
#endif
}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMt.x+(nA-.5)*.18,.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(vMt.y,0.,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if QL>0
if(largoT>0.){float nC=.5;if(finoT>0.)nC=mix(.5,ns(vOp*170.+9.),finoT);normal=normalize(normal+(vec3(nB,nC,nA)-.5)*.2*vMt.x);}
float pn=largoT*smoothstep(.56,.72,vMt.x);if(pn>0.){vec3 q=vOp*vec3(17.,26.,17.)+vec3(vOp.y*9.,vOp.x*14.,0.);normal=normalize(normal+(vec3(ns(q),ns(q+7.3),ns(q+3.1))-.5)*.62*pn);}
#endif`)
      .replace('#include <emissivemap_fragment>', `#ifdef USE_MAP
totalEmissiveRadiance+=diffuseColor.rgb*vMt.z*smoothstep(.55,.9,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)))+uFlash.rgb*uFlash.a;
#else
totalEmissiveRadiance+=vColor*vMt.z+uFlash.rgb*uFlash.a;
#endif`);
  };
  return m;
}

// Molde: junta várias formas em uma malha só (com cor, aspereza, metal e brilho por vértice)
class Molde {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  add(geo, tinta, t = {}) {
    const M = new THREE.Matrix4().compose(
      new V3(...(t.p || [0, 0, 0])), t.q || new THREE.Quaternion().setFromEuler(new THREE.Euler(...(t.r || [0, 0, 0]))),
      typeof t.s === 'number' ? new V3(t.s, t.s, t.s) : new V3(...(t.s || [1, 1, 1])));
    const N = new THREE.Matrix3().getNormalMatrix(M), P = geo.attributes.position, Q = geo.attributes.normal, I = geo.index;
    const a = new V3(), b = new V3(), fn = typeof tinta === 'function';
    const n = P.count, b0 = this.p.length / 3; if (I) for (let k = 0; k < I.count; k++) this.i.push(b0 + I.getX(k)); else for (let k = 0; k < n; k++) this.i.push(b0 + k);
    for (let i = 0; i < n; i++) {
      a.fromBufferAttribute(P, i).applyMatrix4(M); b.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
      const tt = fn ? tinta(a) : tinta;
      this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.c.push(tt.c.r, tt.c.g, tt.c.b); this.m.push(tt.r, tt.m, tt.e);
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(); g.setIndex(this.i);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('mat', new THREE.Float32BufferAttribute(this.m, 3));
    return g;
  }
  malha(mat) { const x = new THREE.Mesh(this.geo(), mat); x.castShadow = x.receiveShadow = true; return x; }
}

// Superfície suave entre seções [y, largura, profundidade, z, x]
let DET = 1; // detalhe das malhas (soldados usam menos)
function loft(sec, o = {}) {
  const nu = Math.max(7, Math.round((o.nu || 26) * DET * QC.dq)), nv = Math.max(2, Math.round((o.nv || 20) * DET * QC.dq)), a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, e = 2 / (o.pow || 2.2);
  const S = sec.map(s => [s[0], s[1], s[2], s[3] || 0, s[4] || 0]), pos = [], idx = [], fechado = o.a1 === undefined;
  const linhas = [];
  const at = t => {
    const f = t * (S.length - 1), i = Math.min(S.length - 2, f | 0), u = f - i, A = S[Math.max(0, i - 1)], B = S[i], D = S[i + 1], E = S[Math.min(S.length - 1, i + 2)];
    return B.map((b, k) => { const p0 = A[k], p2 = D[k], p3 = E[k]; const r = .5 * (2 * b + (p2 - p0) * u + (2 * p0 - 5 * b + 4 * p2 - p3) * u * u + (3 * b - p0 - 3 * p2 + p3) * u * u * u); return k === 1 || k === 2 ? Math.max(.0005, r) : r; });
  };
  if (!o.aberto && o.tampa !== 'cima') linhas.push([S[0][0], .0005, .0005, S[0][3], S[0][4]]);
  for (let i = 0; i <= nv; i++) linhas.push(at(i / nv));
  const u = S[S.length - 1]; if (!o.aberto && o.tampa !== 'baixo') linhas.push([u[0], .0005, .0005, u[3], u[4]]);
  for (const l of linhas) for (let j = 0; j <= nu; j++) {
    const a = lerp(a0, a1, j / nu), c = Math.cos(a), s = Math.sin(a);
    pos.push(l[4] + Math.sign(c) * Math.pow(Math.abs(c), e) * l[1], l[0], l[3] + Math.sign(s) * Math.pow(Math.abs(s), e) * l[2]);
  }
  const w = nu + 1;
  for (let i = 0; i < linhas.length - 1; i++) for (let j = 0; j < nu; j++) { const k = i * w + j; idx.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (fechado) { const N = g.attributes.normal; for (let i = 0; i < linhas.length; i++) { const a = i * w, b = a + nu, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
const GEO = {};
const geo = (k, f) => GEO[k] || (GEO[k] = f());
const esfera = (d0 = 14, d = Math.max(7, Math.round(d0 * DET * QC.dq))) => geo('e' + d, () => new THREE.SphereGeometry(1, d, Math.max(6, d * .7 | 0)));
const caixa = () => geo('cx', () => new THREE.BoxGeometry(1, 1, 1));
const cone = (n = 10) => geo('co' + n, () => new THREE.ConeGeometry(1, 1, n));
const cil = (n = 14, k = 1) => geo('ci' + n + '_' + k, () => new THREE.CylinderGeometry(k, 1, 1, n));
const toro = (t = .2, n = 24, a = TAU) => geo('to' + t + n + a, () => new THREE.TorusGeometry(1, t, 8, n, a));
// Mecha: tufo curvo e afinado (cabelo, garras, chifres)
function mecha(raiz, dir, comp, larg, queda = 0, lado = null, n = 5) {
  const pts = [], P = raiz.clone(), D = dir.clone().normalize(), s = comp / n;
  for (let i = 0; i <= n; i++) { pts.push(P.clone()); P.addScaledVector(D, s); D.y -= queda / n; if (lado) D.addScaledVector(lado, 1 / n); D.normalize(); }
  const pos = [], idx = [], K = 5; const up = Math.abs(dir.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0);
  for (let i = 0; i <= n; i++) {
    const d = (pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)])).normalize(), a = up.clone().cross(d).normalize(), b = d.clone().cross(a), t = i / n, w = larg * (i === 0 ? .8 : Math.pow(1 - t, .7) + .02);
    for (let j = 0; j < K; j++) { const g = j / K * TAU; const q = pts[i].clone().addScaledVector(a, Math.cos(g) * w).addScaledVector(b, Math.sin(g) * w * .55); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ===== Som (sintetizado) =====
const Som = {
  ctx: null, vol: .5, mudo: false, voz: true,
  ligar() { if (!this.ctx) { try { const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A(); this.out = this.ctx.createGain(); this.out.gain.value = this.mudo ? 0 : this.vol; this.fd = this.ctx.createGain(); this.fd.gain.value = this.fdOn ? 1 : 0; this.fd.connect(this.out); const c = this.ctx.createDynamicsCompressor(); this.out.connect(c); c.connect(this.ctx.destination); const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruido = b; } catch (e) { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  alternar() { this.mudo = !this.mudo; if (this.out) this.out.gain.value = this.mudo ? 0 : this.vol; if (this.mudo) Voz.cala(); return this.mudo; },
  tom(f0, f1, d, v = .2, tipo = 'sine', at = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(this.canal || this.out); o.start(t); o.stop(t + d + .02); },
  chiado(f0, f1, d, v = .2, q = 1, tipo = 'lowpass', at = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); s.buffer = this.ruido; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(this.canal || this.out); s.start(t, Math.random()); s.stop(t + d + .02); },
  ult: {},
  mus: null,
  musica(tipo) { // laço simples de graves e percussão
    clearInterval(this.mus); this.mus = null; if (!tipo) return; let p = 0; const N = { menu: [55, 55, 65.4, 49], luta: [55, 55, 65.4, 73.4], final: [49, 58.3, 46.2, 55], festa: [65.4, 98, 110, 87.3] }[tipo] || [55], bpm = tipo === 'menu' ? 84 : tipo === 'final' ? 138 : tipo === 'festa' ? 120 : 126;
    this.mus = setInterval(() => {
      if (!this.ctx || this.mudo || !this.fdOn) return; this.canal = this.fd; const n = N[(p / 16 | 0) % N.length], b = p % 16;
      if (tipo === 'menu') { if (b === 0) { this.tom(n, n, 2.6, .09, 'triangle'); this.tom(n * 3, n * 3, 2.4, .025); } if (b === 8) this.tom(n * 4, n * 4, 1.4, .02); }
      else if (tipo === 'festa') { const k = (p / 16 | 0) % 4 === 2 ? 1.189 : 1.26; if (b % 4 === 0) this.tom(125, 42, .17, .22); if (b % 8 === 4) this.chiado(2600, 900, .13, .1); if (b % 4 === 2) this.chiado(9000, 7000, .05, .04, 1, 'highpass'), this.tom(n, n, .2, .1, 'sawtooth'); if (b % 8 === 0 || b % 8 === 3 || b % 8 === 6) for (const q of [4, 4 * k, 6]) this.tom(n * q, n * q, .16, .024, 'square'); const m = [8, 0, 12, 10.08, 8, 0, 12, 0, 16, 0, 12, 0, 8 * k, 12, 0, 0][b]; if (m) this.tom(n * m, n * m, .14, .03, 'triangle'); }
      else { if (b % 4 === 0) this.tom(120, 40, .16, .2); if (b % 8 === 4) this.chiado(2500, 900, .12, .09); if (b % 2 === 0) this.tom(n * (b % 8 === 6 ? 1.5 : 1), n, .17, .09, 'sawtooth'); if (b % 4 === 2) this.chiado(9000, 7000, .04, .035, 1, 'highpass'); if (b === 0) this.tom(n * 4, n * 4, 1.2, .025, 'triangle'); }
      this.canal = null; p++;
    }, 60000 / bpm / 4);
  }
};

// ===== Voz do computador (ou gravação, quando existir em GRAVACOES) =====
const Voz = {
  bufs: {}, at: null,
  carrega() { for (const k in GRAVACOES) Som.leArq(GRAVACOES[k]).then(b => { // iguala o volume das gravações: mede só os trechos com voz
    const d = b.getChannelData(0), n = b.sampleRate * .05 | 0, L = []; let m = 0; for (let i = 0; i + n < d.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) { s += d[j] * d[j]; m = Math.max(m, Math.abs(d[j])); } L.push(Math.sqrt(s / n)); }
    L.sort((x, y) => y - x); const r = L[L.length * .3 | 0] || .1; this.bufs[k] = { b, g: Math.min(.2 / Math.max(r, .01), .95 / Math.max(m, .05), 4) }; }).catch(() => { }); },
  grava(k) { const o = this.bufs[k]; if (!o || !Som.ctx || !Som.voz || Som.mudo) return false; this.cala(); const c = Som.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = o.b; g.gain.value = o.g * 1.6; s.connect(g); g.connect(Som.out); s.start(); this.at = s; return true; },
  cala() { if (this.at) { try { this.at.stop(); } catch (e) { } this.at = null; } if (window.speechSynthesis) speechSynthesis.cancel(); },
  lista: [], pronta() { try { const v = speechSynthesis.getVoices(); this.lista = v.filter(x => /^pt[-_]BR/i.test(x.lang)); if (!this.lista.length) this.lista = v.filter(x => /^pt/i.test(x.lang)); } catch (e) { } },
  escolhe(mulher, tom) { // muitos celulares só têm voz feminina em português: sem voz de homem, a mesma voz sai bem mais grave
    const f = this.lista.filter(v => /maria|francisca|luciana|female|feminin|thalita|let[ií]cia|raquel|joana|fernanda|google|flo\b|sandy|shelley|grandma|av[óo]\b/i.test(v.name)), h = this.lista.filter(v => !f.includes(v) && /daniel|ant[oô]nio|felipe|male|masculin|j[uú]lio|duarte|eddy|reed|rocko|grandpa|av[ôo]\b/i.test(v.name));
    if (mulher) return [f[0] || this.lista.find(v => !h.includes(v)) || this.lista[0], f.length || h.length < this.lista.length || !h.length ? tom : Math.min(2, tom * 1.45)];
    return h.length ? [h[0], tom] : [this.lista[0], clamp(tom * .55, .1, .75)];
  },
  fala(id, texto, chave) {
    if (!Som.voz || Som.mudo) return;
    if (this.grava(id + '-' + (chave || 'ultimate'))) return; // sem gravação, usa a voz do computador
    if (!window.speechSynthesis) return;
    if (!this.lista.length) this.pronta();
    let t = texto; for (const k in PRONUNCIA) t = t.split(k).join(PRONUNCIA[k]);
    try {
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), p = VOZES[id] || [1, 1.05, 0]; u.lang = 'pt-BR'; u.pitch = p[0]; u.rate = p[1]; u.volume = 1;
const [voz, tom] = this.escolhe(p[2], p[0]); if (voz) u.voice = voz; u.pitch = tom;
      speechSynthesis.speak(u);
    } catch (e) { }
  }
};
if (window.speechSynthesis) { Voz.pronta(); try { speechSynthesis.onvoiceschanged = () => Voz.pronta(); } catch (e) { } }
