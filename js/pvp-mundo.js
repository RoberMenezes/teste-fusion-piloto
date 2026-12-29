'use strict';
// ===== PvP: mapas. Tudo é montado duas vezes, girado meia volta, para nenhum time levar vantagem =====
const AZP = '#3d8bff', VRP = '#ff3b3b', NEUTRO = '#e9eef7', RAIOP = 6.5;
const MAPAS_PVP = [
  { id: 'times', nome: 'Times Square', tx: 'A rua mais iluminada de Nova York, à noite.', monta: () => cenaPvpTimes(), cor: ['#3a1a66', '#e02a6a'] },
  { id: 'dimensoes', nome: 'Entre dimensões', tx: 'Pedras flutuando no espaço entre os mundos.', cor: ['#2a0f55', '#ff9b2e'] },
  { id: 'gelo', nome: 'Templo gelado do Gelc', tx: 'Gelo antigo e colunas quebradas.', cor: ['#0f3a5a', '#9fe4ff'] },
  { id: 'lab', nome: 'Laboratório do Calypso', tx: 'Tanques e cristais azul arroxeado.', cor: ['#1a1450', '#7d6cff'] }
];
// ----- a área no chão: anel, preenchimento e a parte já conquistada -----
function areaPvp(c) {
  const U = { t: { value: 0 }, dono: { value: C(NEUTRO).clone() }, quem: { value: C(NEUTRO).clone() }, k: { value: 0 }, ab: { value: 0 }, disp: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(RAIOP * 2.2, RAIOP * 2.2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: U,
    vertexShader: 'varying vec2 u;void main(){u=(uv*2.-1.)*1.1;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u;uniform float t,k,ab,disp;uniform vec3 dono,quem;void main(){float r=length(u);if(r>1.06)discard;float g=fract(atan(u.x,-u.y)/6.28318+.5),px=fwidth(r)*1.5;float an=smoothstep(.955-px,.955,r)*(1.-smoothstep(1.,1.+px,r));float fio=smoothstep(.885-px,.885,r)*(1.-smoothstep(.9,.9+px,r));float traco=step(.35,fract(g*48.+t*.04))*fio;float pe=smoothstep(.91-px,.91,r)*(1.-smoothstep(.945,.945+px,r))*step(g,k);float hex=smoothstep(.92,1.,abs(sin(r*22.-t*.8)))*.10*(1.-r);float den=(.10+.05*sin(t*2.))*smoothstep(1.,.2,1.-r)+hex;vec3 c=mix(vec3(.55,.6,.7),dono,ab);float pu=disp*(.5+.5*sin(t*9.));vec3 cc=mix(c,vec3(1.,.85,.3),pu*.75);float a=an*.95+traco*.6+den*(.7+ab);vec3 q=cc*(an*1.7+traco+den*2.2);q=mix(q,quem*1.9,pe);a=max(a,pe);gl_FragColor=vec4(q,a*(1.-smoothstep(1.,1.06,r)));}', extensions: { derivatives: true } }));
  m.position.y = .05; m.renderOrder = 1; c.g.add(m);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(RAIOP, RAIOP, 1.5, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,ab;uniform vec3 dono;void main(){gl_FragColor=vec4(mix(vec3(.25,.28,.33),dono,ab)*pow(1.-u.y,2.2)*(.26+.06*sin(u.x*80.+t*2.)),1.);}' })); p.position.y = .8; c.g.add(p);
  c.area = { U, p: v3(0, 0, 0), r: RAIOP }; c.anim.push((dt, t) => { U.t.value = t; }); c.semFoto = [...(c.semFoto || []), m, p];
}
// ----- telões: placar ao vivo e cartazes dos heróis -----
function teloesPvp(c) {
  const faz = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return { cv, x: cv.getContext('2d'), t }; };
  const F = '"Barlow Condensed", "Arial Narrow", sans-serif', pl = faz(512, 512), L = [pl]; let ch = '';
  const placar = () => { const P = G.pvp, x = pl.x, a = P ? Math.floor(P.pct[0]) : 0, b = P ? Math.floor(P.pct[1]) : 0, d = P && P.venc !== undefined ? 'v' + P.venc : P ? P.dono : -1, k = `${a}|${b}|${d}|${P ? P.vit : ''}`; if (k === ch) return; ch = k; const cor = d === 0 || d === 'v0' ? AZP : d === 1 || d === 'v1' ? VRP : '#8d5cff';
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0a0c18'); g.addColorStop(1, cor); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `700 58px ${F}`;
    if (d === 'v0' || d === 'v1') { x.fillText('VENCEDOR', 256, 170); x.font = `800 128px ${F}`; x.fillText(d === 'v0' ? 'AZUL' : 'VERMELHO', 256, 300, 470); } else { x.fillText('DOMINAÇÃO', 256, 90); x.font = `800 170px ${F}`; x.fillStyle = '#9cc4ff'; x.fillText(a + '%', 140, 262, 220); x.fillStyle = '#ff9a9a'; x.fillText(b + '%', 372, 262, 220); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(40, 380, 432, 30); x.fillStyle = AZP; x.fillRect(40, 380, 214 * a / 100, 30); x.fillStyle = VRP; x.fillRect(472 - 214 * b / 100, 380, 214 * b / 100, 30); }
    pl.t.needsUpdate = true; };
  const ids = ORDEM.slice().sort(() => Math.random() - .5).slice(0, 5); for (const id of ids) { const q = faz(384, 384), x = q.x, cor = H[id].cor; const g = x.createLinearGradient(0, 0, 384, 384); g.addColorStop(0, cor); g.addColorStop(1, '#0b0c14'); x.fillStyle = g; x.fillRect(0, 0, 384, 384); x.globalAlpha = .25; x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) x.fillRect(i * 60 - 80, 0, 14, 384); x.globalAlpha = 1; const f = J.rostos[id]; if (f) { x.save(); x.beginPath(); x.arc(192, 168, 138, 0, TAU); x.clip(); x.drawImage(f, 54, 30, 276, 276); x.restore(); x.lineWidth = 10; x.strokeStyle = '#fff'; x.beginPath(); x.arc(192, 168, 138, 0, TAU); x.stroke(); } x.fillStyle = 'rgba(8,9,16,.82)'; x.fillRect(0, 306, 384, 78); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 58px ${F}`; x.fillText(H[id].nome.toUpperCase(), 192, 347, 360); L.push(q); }
  placar(); c.telas.forEach((o, i) => { const q = o.userData.placar ? pl : L[1 + i % (L.length - 1)]; o.material.map = q.t; o.material.color.setScalar(1.2); o.material.needsUpdate = true; }); c.placar = placar; let k = 0; c.anim.push(dt => { if ((k -= dt) < 0) { k = .5; placar(); } });
}
// ----- Times Square do PvP: base em z = +43 e z = -43, área no meio, rua central e dois caminhos laterais -----
function cenaPvpTimes() {
  const c = new Cena(0, 0), br = T('#b9b7b0', .8), am = T('#c89a18', .7), cal = T('#6a6864', .9), con = T('#8d8a84', .75), fe = T('#24272b', .45, .75), esc = T('#17191e', .5, .4), TX = '#d9a013'; c.telas = []; c.lim = [27.6, 47.4]; c.quentes = []; c.frias = [];
  c.chao(240, 320, T('#2c2d31', .85));
  const tela = (x, y, z, w, h, ry, pl) => { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); m.userData.tela = 1; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.userData.placar = pl; c.g.add(o); c.telas.push(o); c.S.add(caixa(), T('#0c0c0e', .4, .5), { p: [x - Math.sin(ry) * .35, y, z - Math.cos(ry) * .35], s: [w + .5, h + .5, .6], r: [0, ry, 0] }); };
  const vit = p => Math.abs((p.z + p.x + 90) % 3 - 1.5) < 1.2 ? T('#0a0c12', .1, .4) : T('#2b2b30', .6), NE = ['#e02a6a', '#2a9de0', '#e0a92a', '#9a45ee'];
  // faixas da rua
  for (let z = -34; z <= 34; z += 4) if (Math.abs(z) > 9) c.cx(0, .002, z, .16, .012, 2.2, br); for (const x of [-21.5, 21.5]) for (let z = -32; z <= 32; z += 4) c.cx(x, .002, z, .14, .012, 2, br);
  for (const s of [-1, 1]) {
    const q = (x, y, z, w, h, d, t, r = 0, col) => c.cx(s * x, y, s * z, w, h, d, t, r, col), giro = r => r + (s < 0 ? Math.PI : 0);
    for (let i = -7; i <= 7; i++) q(i * 1.1, .002, 12.2, .6, .012, 2.6, br); // faixa de pedestres
    // quarteirão que separa a rua central das laterais: loja iluminada com telão
    for (const l of [-1, 1]) { const x = l * 11, z = 24; c.predio(s * x, s * z, 9.6, 8.4, 13, l * s > 0 ? '#4a4850' : '#565158'); c.ob(s * x, s * z, 4.9, 6.6, 0, 9.5);
      for (const f of [-1, 1]) { c.cx(s * x + f * 4.86, .2, s * z, .22, 2.9, 11.6, vit); c.cx(s * x + f * 5.15, 3.3, s * z, .9, .26, 12, T(NE[(l + f + s + 6) % 4], .4, 0, 1.4)); }
      q(x, .2, z - 6.56, 8.2, 2.9, .22, vit); q(x, 3.3, z - 6.9, 8.6, .26, .9, T(NE[(l + s + 5) % 4], .4, 0, 1.4)); tela(s * x, 6.1, s * (z - 6.95), 6.4, 4.2, s > 0 ? Math.PI : 0, l * s > 0); c.quentes.push([s * x + 5.6, s * z, .3, 3.2], [s * x - 5.6, s * z, .3, 3.2], [s * x, s * (z - 7.4), .3, 3]); }
    // parede da base, com três saídas
    for (const [x0, x1] of [[-28.4, -23.4], [-17.4, -4.6], [4.6, 17.4], [23.4, 28.4]]) { const m = (x0 + x1) / 2, w = x1 - x0; q(m, 0, 36.6, w, 3.7, .8, esc, 0, true); q(m, 3.7, 36.6, w + .1, .16, 1, fe); q(m, 1.1, 36.16, w - .5, .14, .1, T(corBasePv(s), .4, 0, 2)); q(m, 1.1, 37.04, w - .5, .14, .1, T(corBasePv(s), .4, 0, 2)); }
    for (const x of [-20.4, 0, 20.4]) { q(x, .012, 36.6, x ? 5.8 : 9, .016, .5, T(corBasePv(s), .4, 0, 1.7)); } for (let i = -1; i <= 1; i++) c.S.add(new THREE.RingGeometry(1.1, 1.24, 40).rotateX(-Math.PI / 2), T(corBasePv(s), .4, 0, 1.6), { p: [i * 5, .02, s * 43] });
    // cobertura da rua central e em volta da área
    const carro = (x, z, r, cor, t) => c.carro(s * x, s * z, giro(r), cor, t); carro(2.7, 28.6, .25, TX, 0); carro(-2.9, 19.4, 2.9, '#30343c', 0); carro(9.4, 12.8, 1.9, TX, 0); carro(-20.6, 26.5, .3, '#c9ccd0', 0); carro(23.4, 18.5, -.2, TX, 0); carro(-23.8, 9.5, .12, '#6d1c1c', 0);
    for (const [x, z, r] of [[-7.6, 9.4, .5], [10.4, 3.4, 1.45], [18.6, 9.8, .1], [19.6, 29.8, 0], [-15.6, 13.2, 1.57]]) { q(x, 0, z, 3, 1.05, .62, con, r, true); q(x, 1.05, z, 3.1, .08, .72, fe, r); }
    for (const [x, z] of [[9.2, -5.2]]) { q(x, 0, z, 1.5, 2.5, 1.5, T('#1f4f86', .45, .3), .4, true); q(x, 2.5, z, 1.9, .16, 1.9, fe, .4); q(x, 1.7, z, 1.56, .34, 1.56, T('#ffb866', .5, 0, .45), .4); q(x, .5, z, 1.55, .9, 1.55, T('#143659', .5), .4); } // banca de jornal ao lado da área
    q(3.5, 0, 2.4, 2.6, .92, .6, con, .75, true); q(3.5, .92, 2.4, 2.7, .08, .7, T(corBasePv(s), .5, 0, .7), .75); // mureta baixa: protege sem tapar a visão
    { const m = new Molde(), x = 21.6, z = 0; if (s > 0) onibus(c, x, z + 1.5, .06, 0); else onibus(c, -x, -z - 1.5, .06 + Math.PI, 0); }
    for (const [x, z] of [[-6.4, 15.2], [6.6, 33.6], [-17, 33.6], [16.6, 15.4], [26.4, 27], [-26.4, 18], [26.4, 6], [-13.4, 6.6]]) c.poste(s * x, s * z, 0, true);
    for (const [x, z] of [[14.2, 7.4], [-25.8, 31]]) { for (let i = 0; i < 4; i++) q(x + (i % 2) * .9, i > 1 ? .82 : 0, z, .84, .8, .84, T('#6e5237', .9), i * .2); c.ob(s * (x + .45), s * z, .9, .45, 0, 1.6); }
    // calçada e fachadas em volta
    q(28.4, 0, 0, 1.6, .16, 110, cal); for (let i = 0; i < 6; i++) { const z = -50 + i * 20 + (s > 0 ? 0 : 0), h = 28 + (i * 37 + (s > 0 ? 13 : 0)) % 38; c.predio(s * 37.2, z, 16, h, 19.4, pick(['#4a4850', '#565158', '#3e4048', '#5c5650'])); c.cx(s * 29, .2, z, .5, 3.2, 16.5, vit); c.cx(s * 28.6, 3.5, z, 1.3, .3, 16.5, T(NE[i % 4], .4, 0, 1.3)); if (i > 0 && i < 5) tela(s * 28.8, 9 + i % 2 * 2.6, z, 11 - i % 3 * 1.5, 8, -s * Math.PI / 2, i % 2 === 0); c.quentes.push([s * 28, z, .3, 3.4]); }
    c.predio(0, s * 57.4, 26, s > 0 ? 40 : 74, 17, '#46444e'); for (const x of [-21, 21]) c.predio(x, s * 57.4, 17, 30 + x, 17, '#565158'); tela(0, 13.4, s * 48.55, 15, 11, s > 0 ? Math.PI : 0, true); c.cx(0, .2, s * 48.8, 40, 3.2, .3, vit); c.cx(0, 3.5, s * 48.5, 40, .3, 1.1, T(corBasePv(s), .4, 0, 1.4)); for (const x of [-17, 17]) tela(x, 10, s * 48.55, 9, 8, s > 0 ? Math.PI : 0, false); c.quentes.push([0, s * 47.6, 9, .4]);
    const pq = placa(s > 0 ? 'BROADWAY' : '7 AVENIDA', 8, 1.3, { cor: '#ffe9b0', fundo: '#14161c', luz: 1.3 }); pq.position.set(0, 5.6, s * 36.6); if (s > 0) pq.rotation.y = Math.PI; c.g.add(pq); c.cx(0, 4.9, s * 36.6 + s * .16, 9.4, 2, .2, fe); for (const x of [-4.8, 4.8]) c.cx(x, 0, s * 36.6, .3, 6.6, .3, fe);
  }
  c.cidade(50, 76, 50, 2, ['#4a4850', '#565158', '#3e4048', '#5c5650', '#50474a']);
  for (const [x, z] of [[-1.8, -16], [1.8, 16], [-20, -14], [20, 14], [5.2, 8], [-5.2, -8]]) { c.S.add(cil(28), fe, { p: [x, .008, z], s: [.46, .016, .46] }); c.S.add(toro(.08, 28), T('#4a4b4e', .4, .8), { p: [x, .012, z], s: [.42, .42, .1], r: [Math.PI / 2, 0, 0] }); }
  for (let i = 0; i < 60; i++) c.cx(rnd(-26, 26), .016 + i * .0003, rnd(-45, 45), .22, .004, .31, T(pick(['#b9b6aa', '#a09c90', '#c9c4b4']), .9), rnd(6));
  areaPvp(c); teloesPvp(c); c.luz(0, 7, 0, '#cfd8ff', 1.5, 26); c.luzArea = c.luz(0, 3, 0, '#ffffff', 0, 14); c.luz(0, 6, 42, corBasePv(1), 1.6, 22); c.luz(0, 6, -42, corBasePv(-1), 1.6, 22);
  c.base = [v3(0, 0, 43), v3(0, 0, -43)]; c.foto = { p: [0, 5, 8], a: [-28.6, 0, -48.4], b: [28.6, 60, 48.4] };
  return c.fim({ nome: 'Times Square PvP', ceu: ['#0a1230', '#3a3f7a', .9, 1, [0, .3, -1]], nevoa: ['#1a2142', 46, 280], sol: ['#ffe9da', 2.5, [-10, 20, -8]], amb: ['#a49ccc', '#33282f', .72], poeira: '#ffd9a0', env: .6, folga: [.9, .9] });
}
// ----- caminhos para os heróis do computador: de cada metro do mapa, para que lado fica o destino -----
function navPvp(c) {
  const X = Math.floor(c.lim[0]), Z = Math.floor(c.lim[1]), W = X * 2 + 1, Hh = Z * 2 + 1, liv = new Uint8Array(W * Hh), id = (x, z) => (z + Z) * W + x + X, cena0 = G.cena; G.cena = c; for (let z = -Z; z <= Z; z++) for (let x = -X; x <= X; x++) liv[id(x, z)] = noObst(x, .5, z, .62) || c.piso && !c.piso(x, z, .7) ? 0 : 1; G.cena = cena0;
  const V8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]], campo = (px, pz) => { const D = new Float32Array(W * Hh).fill(1e9), Q = [[clamp(Math.round(px), -X, X), clamp(Math.round(pz), -Z, Z)]]; let i = 0; D[id(...Q[0])] = 0; while (i < Q.length) { const [x, z] = Q[i++], d = D[id(x, z)]; for (const [a, b, k] of V8) { const nx = x + a, nz = z + b; if (Math.abs(nx) > X || Math.abs(nz) > Z) continue; const n = id(nx, nz); if (!liv[n] || a && b && (!liv[id(x + a, z)] || !liv[id(x, z + b)]) || D[n] <= d + k + 1e-4) continue; D[n] = d + k; Q.push([nx, nz]); } } return D; };
  const segue = (D, u, vies = 0) => { const x = clamp(Math.round(u.pos.x), -X, X), z = clamp(Math.round(u.pos.z), -Z, Z); let b = null, m = 1e8; for (let a = -2; a <= 2; a++) for (let e = -2; e <= 2; e++) { if (!a && !e) continue; const nx = x + a, nz = z + e; if (Math.abs(nx) > X || Math.abs(nz) > Z) continue; const n = id(nx, nz); if (!liv[n]) continue; const v = D[n] + Math.hypot(nx - u.pos.x, nz - u.pos.z); if (v < m && !noObst((nx + u.pos.x) / 2, .5, (nz + u.pos.z) / 2, .45)) { m = v; b = [nx, nz]; } } return b ? v3(b[0] - u.pos.x, 0, b[1] - u.pos.z).normalize() : v3(-u.pos.x, 0, -u.pos.z).normalize(); };
  const A0 = c.area.p, lon = campo(A0.x, A0.z); return { liv, id, campo, segue, X, Z, area: lon, lados: c.rota ? null : [-1, 0, 1].map(l => [campo(l * 20, 14), campo(l * 20, -14)]), dist: (D, p) => D[id(clamp(Math.round(p.x), -X, X), clamp(Math.round(p.z), -Z, Z))] };
}
