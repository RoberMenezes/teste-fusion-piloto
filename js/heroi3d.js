'use strict';
// ===== Heróis com modelo 3D pronto (arquivo .glb) =====
// Os golpes, a mira e o dano continuam no motor. Aqui só muda o corpo e o jeito de mexer.
// O esqueleto antigo (r.J) continua existindo, invisível: ele diz a pose de cada golpe, e o corpo novo segue essa pose
// misturada com animações gravadas (andar, correr, socar...). Se o arquivo faltar, o jogo usa o modelo antigo.
const M3D = {};
const CLIPES = { // golpe: gravação, quadro em que a mão acerta, primeiro quadro usado, ritmo depois do golpe
  socoE: ['jab', 6, 3, 1.3], socoD: ['direto', 8, 4, 1.3], gancho: ['gancho', 8, 1, 1.25]
};
const INTEIRO = { // golpes de corpo inteiro (Mixamo): gravação e, em cada instante (s), o quadro que aparece
  voadora: ['voadora', [[0, 2], [.13, 9], [.4, 16], [.62, 26], [.8, 33]]],
  mergulho: ['queda', [[0, 3], [.3, 12], [.55, 20], [.75, 25], [2, 27]]],
  chao: ['queda', [[0, 28], [.12, 34], [.42, 44], [.72, 69], [.9, 76]]],
  ceu: ['poder', [[0, 2], [.3, 10], [.55, 19], [1.05, 24]]]
};
const noTempo = (L, t) => { let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const a = L[i - 1], b = L[i]; return lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); };
function leGlb(b) {
  const v = new DataView(b), n = v.getUint32(12, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n, T = { 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, K = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  return { d, a(i) { const q = d.accessors[i], w = d.bufferViews[q.bufferView]; return new T[q.componentType](b, o + w.byteOffset, q.count * K[q.type]); }, attr(i) { const q = d.accessors[i]; return new THREE.BufferAttribute(this.a(i), K[q.type], !!q.normalized); } };
}
function leImagem(url, cor) { return new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (cor) t.encoding = THREE.sRGBEncoding; t.anisotropy = QL > 1 ? 8 : 2; ok(t); }, undefined, no)); }
async function carregaFern3d(n = QL) { // a Baixa usa uma versão leve; Média e Alta usam a detalhada
  const P = 'modelos3d/', alta = n > 0, g = alta ? 'alta' : 'leve'; if (M3D[g]) { M3D.fern = M3D[g]; return; } const [b, cor, olho, rel] = await Promise.all([fetch(P + (alta ? 'fern-alta.glb' : 'fern-leve.glb')).then(r => { if (!r.ok) throw Error('sem modelo'); return r.arrayBuffer(); }), leImagem(P + (alta ? 'fern-cor.jpg' : 'fern-cor-leve.jpg'), 1), leImagem(P + 'fern-olho.png', 1), alta ? leImagem(P + 'fern-relevo.jpg') : null]);
  M3D.fern = M3D[g] = preparaCorpo(leGlb(b), { cor, olho, rel });
}
const Q4 = THREE.Quaternion, EY = v3(0, 1, 0), EX = v3(1, 0, 0);
function preparaCorpo(g, tex) {
  const d = g.d, x = d.extras, nos = d.nodes, sk = d.skins[0], N = sk.joints.length, nomes = nos.slice(0, N).map(n => n.name), id = {}; nomes.forEach((n, i) => { id[n] = i; });
  const pai = Array(N).fill(-1); nos.forEach((n, i) => (n.children || []).forEach(c => { pai[c] = i; }));
  const inv = [], I = g.a(sk.inverseBindMatrices), W = [], WP = []; for (let i = 0; i < N; i++) { const m = new THREE.Matrix4().fromArray(I, i * 16); inv.push(m); const w = m.clone().invert(), p = v3(), q = new Q4(), s = v3(); w.decompose(p, q, s); W.push(q); WP.push(p); }
  const geos = {}; for (const m of d.meshes) { const p = m.primitives[0], A = p.attributes, q = new THREE.BufferGeometry(); q.setIndex(g.attr(p.indices)); q.setAttribute('position', g.attr(A.POSITION)); q.setAttribute('normal', g.attr(A.NORMAL)); q.setAttribute('uv', g.attr(A.TEXCOORD_0)); q.setAttribute('skinIndex', g.attr(A.JOINTS_0)); q.setAttribute('skinWeight', g.attr(A.WEIGHTS_0)); q.boundingSphere = new THREE.Sphere(v3(0, .9, 0), 2.4); geos[m.name] = q; }
  const clip = {}; for (const k in x.clipes) { const c = x.clipes[k]; clip[k] = { n: c.n, r: g.a(c.r), p: g.a(c.p) }; }
  const m = { nomes, id, pai, inv, W, WP, geos, clip, corpo: x.corpo, dedos: x.dedos, maos: x.maos, fps: x.fps, tex, loc: nos.slice(0, N).map(n => [new V3(...n.translation), new Q4(...n.rotation)]), lugar: Object.fromEntries(x.corpo.map((b, i) => [nomes[b], i])) };
  // quando o pé esquerdo toca o chão em cada passada: assim andar, correr e o som dos passos ficam no mesmo compasso
  for (const k of ['anda', 'trote', 'pique']) if (clip[k]) { const c = clip[k], q = new Q4(); let mx = -9; for (let f = 0; f < c.n - 1; f++) { let z = 0; for (const [b, L] of [['thigh_l', .43], ['calf_l', .456]]) { q.fromArray(c.r, (f * x.corpo.length + m.lugar[b]) * 4); z += v3(0, -L, 0).applyQuaternion(q.normalize()).z; } if (z > mx) { mx = z; c.pe = f / (c.n - 1); } } }
  return m;
}
// de qual junta antiga cada osso novo copia a pose
const SEGUE = { pelvis: ['quadril'], spine_01: ['quadril', 'tronco', .35], spine_02: ['quadril', 'tronco', .7], spine_03: ['tronco'], neck_01: ['tronco', 'cabeca', .45], Head: ['cabeca'] };
const GIRO = { pelvis: .6, spine_01: .4, spine_02: .2, spine_03: 0, neck_01: 0, Head: 0 }, CIMA = { pelvis: 0, spine_01: .45, spine_02: .8 }; // GIRO: quanto cada osso vira para o lado em que anda; CIMA: quanto entra no golpe dado correndo
for (const [l, e] of [['l', 'E'], ['r', 'D']]) { Object.assign(SEGUE, { ['clavicle_' + l]: ['tronco'], ['upperarm_' + l]: ['a' + e], ['lowerarm_' + l]: ['b' + e], ['hand_' + l]: ['b' + e], ['thigh_' + l]: ['c' + e], ['calf_' + l]: ['p' + e], ['foot_' + l]: ['f' + e], ['ball_' + l]: ['f' + e] }); for (const k of ['thigh_', 'calf_', 'foot_', 'ball_']) { GIRO[k + l] = 1; CIMA[k + l] = 0; } }
const DESCE = { l: new Q4().setFromAxisAngle(v3(0, 0, 1), -Math.PI / 2), r: new Q4().setFromAxisAngle(v3(0, 0, 1), Math.PI / 2) }; // o corpo novo nasce de braços abertos
function corpo3d(M, o) {
  const mat = matCorpo(), g = new THREE.Group(), J = {}, L = o.larg || 1, O = o.ombro || 1; for (const k of ['quadril', 'tronco', 'cabeca', 'aE', 'aD', 'bE', 'bD', 'cE', 'cD', 'pE', 'pD', 'fE', 'fD']) J[k] = new THREE.Bone();
  const liga = (p, k, x, y, z = 0) => { J[k].position.set(x, y, z); p.add(J[k]); }; liga(g, 'quadril', 0, .95); liga(J.quadril, 'tronco', 0, .03); liga(J.tronco, 'cabeca', 0, .535, .008);
  for (const [s, l] of [[1, 'E'], [-1, 'D']]) { liga(J.tronco, 'a' + l, s * .178 * O * Math.sqrt(L), .4); liga(J['a' + l], 'b' + l, 0, -.285); liga(J.quadril, 'c' + l, s * .084 * Math.sqrt(L), -.03); liga(J['c' + l], 'p' + l, 0, -.42); liga(J['p' + l], 'f' + l, 0, -.42); }
  const B = M.loc.map(([p, q], i) => { const b = new THREE.Bone(); b.name = M.nomes[i]; b.position.copy(p); b.quaternion.copy(q); return b; }); B.forEach((b, i) => (M.pai[i] < 0 ? g : B[M.pai[i]]).add(b)); g.updateMatrixWorld(true);
  const esq = new THREE.Skeleton(B, M.inv.map(m => m.clone())), rig = { g, J, mat, prop: {}, tipo: 'h', pose: {}, esc: o.esc || 1, m3d: M, ossos: B };
  const veste = (q, op, sombra = true) => { const m = matCorpo(Object.assign({ skinning: true }, op)); m.userData.flash = mat.userData.flash; const s = new THREE.SkinnedMesh(q, m); s.castShadow = sombra; s.receiveShadow = true; g.add(s); s.bind(esq, new THREE.Matrix4()); return s; };
  if (!M.pronto) { M.pronto = 1; for (const k in M.geos) { const q = M.geos[k], n = q.attributes.position.count, P = q.attributes.position, c = new Float32Array(n * 3).fill(1), t = new Float32Array(n * 3); for (let i = 0; i < n; i++) t.set(o.tinta(k, P.getX(i), P.getY(i), P.getZ(i)), i * 3); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.setAttribute('mat', new THREE.BufferAttribute(t, 3)); } M.acess = acessorios(M, o.monta); }
  const rl = M.tex.rel ? { normalMap: M.tex.rel, normalScale: new THREE.Vector2(1, -1) } : {}; rig.pele = veste(M.geos.corpo, Object.assign({ map: M.tex.cor }, rl)); rig.olhos = veste(M.geos.olhos, { map: M.tex.olho }, false); rig.acess = veste(M.acess, {});
  rig.novoProp = (n, pai, fn, vis = true, op) => { const m = new Molde(); fn(m); const x = m.malha(op ? matCorpo(op) : mat); x.visible = vis; J[pai].add(x); return rig.prop[n] = x; };
  rig.mao3d = l => { const b = B[M.id['middle_01_' + (l === 'E' ? 'l' : 'r')]]; b.updateWorldMatrix(true, false); return v3().setFromMatrixPosition(b.matrixWorld); };
  rig.s3d = { D: M.corpo.map(() => new Q4()), novo: 1, wp: 0, wc: 0, y: M.WP[0].y, tc: 0, mao: 1 }; rig.segue = (u, dt) => corpoSegue(rig, u, dt); g.scale.setScalar(rig.esc); return rig;
}
// botas, punhos, cabelo e sobrancelha: formas do próprio jogo, presas aos ossos novos
function acessorios(M, monta) {
  const P = [], N = [], K = [], R = [], I = [], SI = [], SW = [];
  const prende = (m, osso) => { const b = P.length / 3; for (const i of m.i) I.push(b + i); for (let i = 0; i < m.p.length; i += 3) { const w = typeof osso === 'function' ? osso(m.p[i], m.p[i + 1], m.p[i + 2]) : [osso, osso, 1]; SI.push(M.id[w[0]], M.id[w[1]], 0, 0); SW.push(w[2], 1 - w[2], 0, 0); } for (const [a, q] of [[P, m.p], [N, m.n], [K, m.c], [R, m.m]]) for (const x of q) a.push(x); };
  monta(prende, M); const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setIndex(I); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('color', F(K, 3)); g.setAttribute('mat', F(R, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', F(SW, 4)); g.boundingSphere = new THREE.Sphere(v3(0, .9, 0), 2.4); return g;
}
function anel3d(M, eixo, y, s) { const P = M.geos.corpo.attributes.position; let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * s, z = P.getZ(i); if (Math.abs(P.getY(i) - y) > .022 || x < 0) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x: (x0 + x1) / 2 * s, z: (z0 + z1) / 2, a: (x1 - x0) / 2, b: (z1 - z0) / 2 }; } // medida da perna naquela altura
const _q = new Q4(), _q2 = new Q4(), _q3 = new Q4(), _v = v3(), _v2 = v3(), W3 = {};
function quadro3d(c, n, f, i, s) { f = clamp(f, 0, c.n - 1); const a = Math.min(c.n - 2, f | 0), k = f - a, A = (a * n + i) * 4, B = A + n * 4, r = c.r, e = r[A] * r[B] + r[A + 1] * r[B + 1] + r[A + 2] * r[B + 2] + r[A + 3] * r[B + 3] < 0 ? -k : k, j = 1 - k; return s.set(r[A] * j + r[B] * e, r[A + 1] * j + r[B + 1] * e, r[A + 2] * j + r[B + 2] * e, r[A + 3] * j + r[B + 3] * e).normalize(); }
function chao3d(M, D) { // altura do ponto mais baixo dos pés, contando a partir da bacia
  let m = 9; const Lg = M.lugar, W = M.WP, id = M.id; for (const l of ['l', 'r']) { const seg = (a, b, q) => _v2.copy(W[id[b]]).sub(W[id[a]]).applyQuaternion(D[Lg[q]]).y, h = seg('pelvis', 'thigh_' + l, 'pelvis') + seg('thigh_' + l, 'calf_' + l, 'thigh_' + l) + seg('calf_' + l, 'foot_' + l, 'calf_' + l), t = h + seg('foot_' + l, 'ball_' + l, 'foot_' + l); m = Math.min(m, h - .086, t - .015); } return m;
}
function corpoSegue(r, u, dt) {
  const M = r.m3d, S = r.s3d, J = r.J, C3 = M.clip, n = M.corpo.length, at = u.an, st = u.st || {}, noAr = u.pos.y > .25 && !u.apoiado, pa = u.poseArma, D = S.D;
  // pose de comando, no espaço do corpo
  const w = (k, p) => { const q = W3[k] || (W3[k] = new Q4()); q.copy(J[k].quaternion); if (p) q.premultiply(W3[p]); }; w('quadril'); w('tronco', 'quadril'); w('cabeca', 'tronco'); for (const l of ['E', 'D']) { w('a' + l, 'tronco'); w('b' + l, 'a' + l); w('c' + l, 'quadril'); w('p' + l, 'c' + l); w('f' + l, 'p' + l); }
  // o que está acontecendo
  if (at && at !== S.an) { const c = CLIPES[at.k]; const h = INTEIRO[at.k]; S.golpe = h && C3[h[0]] ? { h, t: 0, fim: h[1][h[1].length - 1][0] } : c && C3[c[0]] ? { c, t: 0, tp: at.d * .32, fim: C3[c[0]].n - 1 } : null; } S.an = at;
  const wl = clamp((u.sPa || 0) * 1.15 - .1) * (u.caido || noAr ? 0 : 1), livre = !at && !pa && !(st.stun > 0) && !u.dash, wlc = wl * (livre ? 1 : 0), quieto = !u.caido && !noAr && livre && !u.combate && u.sV < .45 && !(u.sAt > .05); S.wlc = damp(S.wlc || 0, wlc, 16, dt); S.wp = damp(S.wp, quieto ? 1 : 0, 7, dt); S.wc = damp(S.wc, u.caido ? 1 : 0, 14, dt); S.tc = u.caido ? S.tc + dt : S.wc < .05 ? 0 : S.tc;
  const V = u.sV / r.esc, kc = suave(clamp((V - 1.7) / 1.6)), re = (u.sRe || 1) < 0, ks = re ? 0 : suave(clamp((V - 4.4) / 2)), fE = ((u.fas / TAU) % 1 + 1) % 1, fz = re ? 1 - fE : fE, fr = c => (((fz + c.pe) % 1 + 1) % 1) * (c.n - 1);
  let gw = 0, gf = 0, gc = null, gi3 = 0; if (S.golpe && S.golpe.h) { const q = S.golpe; q.t += dt; gc = C3[q.h[0]]; gf = noTempo(q.h[1], q.t); gi3 = 1; gw = clamp(q.t / .07) * (1 - suave(clamp((q.t - q.fim + .18) / .18))) * (at ? 1 : 1 - wl); if (q.t >= q.fim) S.golpe = null; }
  else if (S.golpe) { const q = S.golpe; q.t += dt; gc = C3[q.c[0]]; gf = q.t < q.tp ? lerp(q.c[2], q.c[1], q.t / q.tp) : q.c[1] + Math.max(0, q.t - q.tp - .035) * M.fps * q.c[3]; gw = clamp(q.t / .045) * (1 - suave(clamp((gf - q.fim + 9) / 9))); if (gf >= q.fim) S.golpe = null; }
  S.tk = pa === 'carga' ? (S.tk || 0) + dt : 0; S.wk = C3.carga ? damp(S.wk || 0, pa === 'carga' ? 1 : 0, pa === 'carga' ? 16 : 30, dt) : 0; const fk = Math.min(12, 3 + S.tk * 26) + Math.sin(S.tk * 26) * .12;
  const pit = u.pitch || 0, tz = u.tz || 0, tx = u.tx || 0, K = 1 - Math.exp(-(at || gw ? 46 : 30) * dt), fp = ((u.fas / 1.6 * M.fps) % (C3.parado.n - 1) + C3.parado.n - 1) % (C3.parado.n - 1);
  for (let i = 0; i < n; i++) {
    const nome = M.nomes[M.corpo[i]], s = SEGUE[nome], q = _q.copy(W3[s[0]]), lado = nome.slice(-1), braco = nome[0] === 'u' || nome[0] === 'l' || nome[0] === 'h', cima = CIMA[nome] === undefined ? 1 : CIMA[nome], gi = GIRO[nome] || 0; if (s[1]) q.slerp(W3[s[1]], s[2]); if (braco) q.multiply(DESCE[lado]);
    const a = lerp(wl, S.wlc, cima); // correndo: as pernas seguem a gravação; de cima só quando não há golpe
    if (a > .001) { quadro3d(C3.anda, n, fr(C3.anda), i, _q2).slerp(quadro3d(C3.trote, n, fr(C3.trote), i, _q3), kc); if (ks > .001) _q2.slerp(quadro3d(C3.pique, n, fr(C3.pique), i, _q3), ks); if (gi) _q2.premultiply(_q3.setFromAxisAngle(EY, (u.sTh || 0) * gi)); q.slerp(_q2, a); }
    if (S.wp > .001) q.slerp(quadro3d(C3.parado, n, fp, i, _q2), S.wp);
    if (S.wk > .001) q.slerp(quadro3d(C3.carga, n, fk, i, _q2), S.wk * lerp(1, cima, wl) * (braco ? .2 : 1)); // o punho armado vem da pose do jogo; pernas e tronco, da gravação
    if (gw > .001) { quadro3d(gc, n, gf, i, _q2); if (!gi3 && cima === 1 && nome !== 'Head') _q2.premultiply(_q3.setFromAxisAngle(EX, -pit * .85)); q.slerp(_q2, gi3 ? gw : gw * lerp(1, cima, Math.max(wl, noAr ? 1 : 0))); }
    const lv = Math.max(S.wlc, S.wp, gw); if (cima && lv > .01 && (tz || tx)) q.premultiply(_q3.set(.17 * tz * lv * cima, 0, -.15 * tx * lv * cima, 1).normalize()); if (nome === 'Head' && lv > .01 && pit) q.premultiply(_q3.setFromAxisAngle(EX, -pit * .45 * lv));
    if (S.wc > .001) q.slerp(quadro3d(C3.cai, n, S.tc * M.fps * 1.25, i, _q2), S.wc);
    if (S.novo) D[i].copy(q); else D[i].slerp(q, K);
  }
  // altura: o pé mais baixo encosta no chão; na corrida, sobra o voo de cada passada
  const solto = noAr || ['sentado', 'joelho', 'agarra', 'puxa'].includes(pa) || u.voa || (at && at.k === 'voadora'); let y = solto ? J.quadril.position.y : -chao3d(M, D) + wl * kc * .03 * Math.max(0, Math.cos(TAU * 2 * (fE - .43)));
  if (S.wc > .001) { const c = C3.cai, f = clamp(Math.round(S.tc * M.fps * 1.25), 0, c.n - 1); y = lerp(y, c.p[f * 3 + 1], S.wc); } S.y = S.novo ? y : damp(S.y, y, 34, dt); S.novo = 0;
  const B = r.ossos, L = M.lugar; B[0].position.set(J.quadril.position.x * (1 - S.wp), S.y, J.quadril.position.z + M.WP[0].z);
  for (let i = 0; i < n; i++) { const b = M.corpo[i], p = M.pai[b]; _q.copy(D[i]).multiply(M.W[b]); if (p >= 0) _q.premultiply(_q2.copy(D[L[M.nomes[p]]]).multiply(M.W[p]).conjugate()); B[b].quaternion.copy(_q); }
  S.mao = damp(S.mao, S.wp > .5 ? .25 : 1, 9, dt); const A = M.maos.solta, F = M.maos.punho; M.dedos.forEach((b, i) => { B[b].quaternion.fromArray(A[i]).slerp(_q.fromArray(F[i]), S.mao); });
}
{ // o corpo novo se mexe logo depois do antigo
  const a0 = anima; anima = function (u, dt) { a0(u, dt); if (u.rig && u.rig.segue) u.rig.segue(u, dt); };
}
// ----- Fern -----
MODELO.fernAntigo = MODELO.fern; // reserva: usado se o arquivo faltar, e também pelo Fern Fire
MODELO.fern = muda => muda || !M3D.fern ? MODELO.fernAntigo(muda) : corpo3d(M3D.fern, {
  esc: 1.03, larg: 1.2, ombro: 1.08,
  tinta: (k, x, y, z) => k === 'olhos' ? [.2, 0, 0] : y > 1.53 && Math.abs(x) < .2 ? [.52, PELE_M, 0] : Math.abs(x) > .53 || y < .4 ? [.4, .04, 0] : [.62, .03, 0],
  monta: (prende, M) => {
    const ve = T('#b3161f', .4, .04), so = T('#15151a', .8), am = T('#f6c21c', .35, .3, .1), pr = T('#14110f', .72), p2 = T('#2a2523', .55);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) {
      const x = .114 * s, a = new Molde(); a.add(loft([[-.145, .02, .024, -.045], [-.125, .042, .05, -.056], [-.06, .05, .064, -.066], [0, .052, .062, -.064], [.05, .052, .05, -.052], [.1, .056, .04, -.042], [.15, .05, .034, -.036], [.185, .03, .024, -.028], [.2, .008, .01, -.02]], { nu: 30, nv: 28, pow: 2.3 }).rotateX(Math.PI / 2), ve, { p: [x, -.006, 0] });
      a.add(loft([[.05, .048, .06, .004], [.09, .045, .055, 0], [.13, .042, .048, 0], [.19, .03, .034, 0]], { nu: 26, nv: 10, aberto: 1 }), ve, { p: [x, 0, -.082] });
      a.add(loft([[-.15, .034, .011, -.004], [-.05, .054, .011, -.004], [.05, .058, .011, -.004], [.12, .06, .011, -.004], [.18, .038, .011, -.006], [.205, .012, .009, -.01]], { nu: 24, nv: 16, pow: 3 }).rotateX(Math.PI / 2), so, { p: [x, -.004, 0] });
      prende(a, (X, Y, Z) => Y > .07 && Z < -.02 ? ['calf_' + l, 'foot_' + l, clamp((Y - .07) / .06)] : ['ball_' + l, 'foot_' + l, clamp((Z - .02) / .06)]);
      const an = anel3d(M, 'y', .4, s), b = new Molde(); b.add(loft([[-.013, an.a, an.b], [-.006, an.a + .005, an.b + .005], [.006, an.a + .005, an.b + .005], [.013, an.a, an.b]], { nu: 30, nv: 6, aberto: 1, pow: 2 }), am, { p: [an.x, .4, an.z] }); prende(b, 'calf_' + l);
    }
    for (const [k, c] of [['cabelo', pr], ['sobrancelha', p2]]) { const m = new Molde(); m.add(M.geos[k], c); prende(m, 'Head'); }
    // mechas espetadas por cima do cabelo raspado
    const m = new Molde(), Gc = M.geos.raspado, I = Gc.index, Pc = Gc.attributes.position, A = v3(), B = v3(), D = v3(), ce = v3(0, 1.725, -.012), nM = Math.round(250 * Math.max(.5, QC.fios)); m.add(Gc, pr); let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, ar = []; let tot = 0;
    for (let i = 0; i < I.count; i += 3) { A.fromBufferAttribute(Pc, I.getX(i)); B.fromBufferAttribute(Pc, I.getX(i + 1)).sub(A); D.fromBufferAttribute(Pc, I.getX(i + 2)).sub(A); ar.push(tot += B.cross(D).length()); }
    for (let k = 0, i = 0; k < nM && i < 3000; i++) { const q = R() * tot; let t = ar.findIndex(a => a >= q) * 3; const a = R(), b = R() * (1 - a); A.fromBufferAttribute(Pc, I.getX(t)).multiplyScalar(1 - a - b); A.addScaledVector(B.fromBufferAttribute(Pc, I.getX(t + 1)), a).addScaledVector(D.fromBufferAttribute(Pc, I.getX(t + 2)), b); const n = A.clone().sub(ce).normalize(); if (A.y < 1.725) continue; k++; const al = suave(clamp((A.y - 1.725) / .07)), fr = clamp((A.z - .02) / .05), d = n.multiplyScalar(.8).add(v3((R() - .5) * .45 + .12, .35 + .3 * al, .3 * fr - .35 * (1 - fr) + (R() - .5) * .35)); m.add(mecha(A.clone().addScaledVector(n, -.006), d, (.026 + .034 * al) * (.8 + R() * .5), .0125 + R() * .006, .1 + R() * .5, null, 4), R() < .3 ? p2 : pr); }
    prende(m, 'Head');
  }
});
