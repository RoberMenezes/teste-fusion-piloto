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
// golpes próprios de cada herói; com * no nome, vale quando o golpe é dado em investida
const GOLPES = {
  glilda: { chute: ['chute', [[0, 11], [.07, 17], [.16, 19], [.3, 26], [.42, 30]]], 'chute*': ['voadora', [[0, 2], [.1, 9], [.24, 16], [.46, 26], [.62, 33]]], giro: ['chutegiro', [[0, 6], [.12, 16], [.22, 21], [.34, 29], [.46, 34]]] },
  shurick: { corteD: ['garras', 15, 9, 1.2, 21], corteE: ['garras', 6, 1, 1.2, 12], 'corteD*': ['salto', [[0, 5], [.14, 15], [.32, 31], [.4, 38], [.56, 42], [.85, 48]]] },
  garraveloz: { corteD: ['garras', 15, 10, 1.4, 21], corteE: ['garras', 6, 1, 1.4, 12] },
  shadow: { ceu: ['magiaf', [[0, 2], [.25, 11], [.5, 15], [.9, 17]]], chao: ['magiaf', [[0, 18], [.08, 23], [.16, 27], [.4, 34], [.62, 44]]], magia: ['magiaf', [[0, 3], [.28, 15], [.42, 24], [.5, 27], [.85, 34], [1.1, 44]]] },
  peter: { magia: ['magiaf', [[0, 15], [.10, 24], [.18, 27], [.42, 34], [.66, 44]]] },
  slicer: { corteE: ['garras', 6, 1, 1.2, 12], corteD: ['garras', 15, 9, 1.2, 21] },
  mira: { magia: ['magiaf', [[0, 3], [.22, 15], [.34, 24], [.42, 27], [.72, 34], [.95, 44]]] },
  max: { giro: ['pesado', [[0, 11], [.12, 16], [.24, 20], [.38, 25], [.52, 28]]] }
};
const noTempo = (L, t) => { let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const a = L[i - 1], b = L[i]; return lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); };
function leGlb(b) {
  const v = new DataView(b), n = v.getUint32(12, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n, T = { 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, K = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  return { d, a(i) { const q = d.accessors[i], w = d.bufferViews[q.bufferView]; return new T[q.componentType](b, o + w.byteOffset, q.count * K[q.type]); }, attr(i) { const q = d.accessors[i]; return new THREE.BufferAttribute(this.a(i), K[q.type], !!q.normalized); } };
}
// cada personagem é um arquivo só, em corpos/ (feito por guardado/corpos-soltos/junta-corpos.py): a forma e, no fim, as imagens
const PACS = {}, fimNome = /-(cor-leve|cor|relevo|olho|rosto|cabelo|mascara|pena-leve|pena)\.(jpg|png)$/;
let pacVez = 0; const pacFila = []; // o que não é da vez (vilões e DLCs, com o menu aberto) vem de quatro em quatro, sem atrapalhar o resto
const vezPac = async (f, u) => { if (pacVez >= 4) await new Promise(r => { r.u = u; pacFila.push(r); }); pacVez++; try { return await f(); } finally { pacVez--; const n = pacFila.shift(); if (n) n(); } };
function lePac(b) { const v = new DataView(b), n = v.getUint32(12, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n, im = {}; for (const [k, a, t] of d.imagens || []) im[k] = new Blob([new Uint8Array(b, o + a, t)], { type: /png$/.test(k) ? 'image/png' : 'image/jpeg' }); return { im, g: d.nodes ? leGlb(b.slice(0, o + d.fimForma)) : null }; }
const pegaPac = u => fetch('corpos/' + u + '.glb').then(r => { if (!r.ok) throw Error('sem modelo'); return r.arrayBuffer(); }), pac3d = (u, tarde) => PACS[u] || (PACS[u] = (tarde ? vezPac(() => pegaPac(u), u) : pegaPac(u)).catch(() => new Promise(r => setTimeout(r, 1200)).then(() => pegaPac(u))).then(lePac).catch(e => { delete PACS[u]; throw e; }));
async function leImagem(url, cor, alta = QL > 0, tarde) { const n = url.split('/').pop(), b = (await pac3d(n.replace(fimNome, '') + (alta ? '-alta' : '-leve'), tarde)).im[n]; if (!b) throw Error('sem imagem ' + n); const e = URL.createObjectURL(b); try { const t = await carregaImg(e, cor).catch(() => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }).then(d => carregaImg(d, cor))); /* onde a página não aceita o primeiro jeito, vai pelo segundo */ t.arq = b; return t; } finally { URL.revokeObjectURL(e); } }
function carregaImg(url, cor) { return new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (cor) t.encoding = THREE.sRGBEncoding; t.anisotropy = QL > 1 ? 8 : 2; ok(t); }, undefined, no)); }
const HEROIS3D = { fern: {}, glilda: { cabelo: 1 }, shurick: { rosto: 1 }, garraveloz: { rosto: 1 }, shadow: { rosto: 1, mascara: 1 }, fraslayer: { rosto: 1 }, max: { rosto: 1 }, peter: { rosto: 1 }, slicer: {}, mira: {} }; // quem já tem corpo novo; cabelo, rosto e máscara: texturas próprias
const GLB3D = {}, baixa3d = (u, tarde) => GLB3D[u] || (GLB3D[u] = pac3d(u, tarde).then(p => p.g || Promise.reject(Error('sem forma'))).catch(e => { delete GLB3D[u]; throw e; }));
// as animações gravadas ficam no arquivo do Fern e servem para todos
async function carrega3d(id, n) { // a Baixa usa uma versão leve; Média e Alta usam a detalhada
  const H3 = HEROIS3D[id], P = 'modelos3d/' + id, B = 'modelos3d/' + (H3.corpo || id), alta = n > 0, sf = alta ? '-alta' : '-leve', k = id + sf, td = H3.tarde; if (H3.bicho) return carregaBicho(id, alta); if (H3.soCorpo) return; // corpo que só empresta a forma
  if (!M3D[k]) { const [b, mv, cor, olho, rel, cabelo, rosto, mascara] = await Promise.all([baixa3d((H3.corpo || id) + (H3.grupo && alta ? '-malha' : sf), td), baixa3d(alta && !H3.grupo ? 'fern-alta' : alta ? 'fern-malha' : 'fern-leve', td), leImagem(P + (alta ? '-cor.jpg' : '-cor-leve.jpg'), 1, alta, td), H3.semOlho ? null : leImagem((H3.olho ? 'modelos3d/reverso' : B) + '-olho.png', 1, alta, td), alta ? leImagem((H3.relevo || P) + '-relevo.jpg', 0, alta, td) : null, H3.cabelo ? leImagem(P + '-cabelo.jpg', 1, alta, td) : null, H3.rosto ? leImagem((H3.rosto === 2 ? P : B) + '-rosto.jpg', 1, alta, td) : null, H3.mascara ? leImagem(P + '-mascara.jpg', 1, alta, td) : null]); M3D[k] = preparaCorpo(b, { cor, olho, rel, cabelo, rosto, mascara }, mv); }
  M3D[id] = M3D[k];
}
{ const f = carrega3d, L = {}; carrega3d = (id, n) => { const k = id + (n > 0); return L[k] || (L[k] = f(id, n).finally(() => { delete L[k]; })); }; } // dois pedidos ao mesmo tempo montam o corpo uma vez só
const lista3d = tarde => Object.keys(HEROIS3D).filter(id => !HEROIS3D[id].tarde === !tarde), carregaLista3d = (L, n) => Promise.all(L.map(id => carrega3d(id, n).catch(() => { }))); // se faltar arquivo, fica o modelo antigo
const carregaHerois3d = (n = QL) => carregaLista3d(lista3d(0), n);
// vilões, chefes e formas do Reverso: baixados com o menu já aberto, para a abertura não demorar
const TARDE3D = { n: -1, p: Promise.resolve() }, carregaTarde3d = (n = QL) => TARDE3D.n === n ? TARDE3D.p : (TARDE3D.n = n, TARDE3D.p = carregaLista3d(lista3d(1), n));
// a campanha só espera pelos vilões dela e pelas transformações da equipe; DLCs e PvP esperam por todos, como sempre
const FORMAS3D = { megafire: () => ELS3D.map(e => 'megafire-' + e), reverso: () => ELS3D.map(e => 'reverso-' + e), cientista: () => ['fera'], shadow: () => ['drake'], lightblade: () => ['fenix'], lila: () => ['lila'] };
const carregaCampanha3d = () => { carregaTarde3d(); const L = ['neal', 'zuckie', 'arauto', 'espectro', ...J.eq.flatMap(id => FORMAS3D[id] ? FORMAS3D[id]() : [])]; pacFila.sort((a, b) => L.some(id => b.u.startsWith(id)) - L.some(id => a.u.startsWith(id))); return carregaLista3d(L, TARDE3D.n); };
const aliviaTex3d = () => { for (const k in M3D) for (const t in M3D[k].tex) if (M3D[k].tex[t]) M3D[k].tex[t].dispose(); }; // tira da placa de vídeo as texturas de quem não está em cena; voltam sozinhas quando precisar
const Q4 = THREE.Quaternion, EY = v3(0, 1, 0), EX = v3(1, 0, 0);
function preparaCorpo(g, tex, mv) {
  const d = g.d, x = d.extras, nos = d.nodes, sk = d.skins[0], N = sk.joints.length, nomes = nos.slice(0, N).map(n => n.name), id = {}; nomes.forEach((n, i) => { id[n] = i; });
  const pai = Array(N).fill(-1); nos.forEach((n, i) => (n.children || []).forEach(c => { pai[c] = i; }));
  const inv = [], I = g.a(sk.inverseBindMatrices), W = [], WP = []; for (let i = 0; i < N; i++) { const m = new THREE.Matrix4().fromArray(I, i * 16); inv.push(m); const w = m.clone().invert(), p = v3(), q = new Q4(), s = v3(); w.decompose(p, q, s); W.push(q); WP.push(p); }
  const geos = {}; for (const m of d.meshes) { const p = m.primitives[0], A = p.attributes, q = new THREE.BufferGeometry(); q.setIndex(g.attr(p.indices)); q.setAttribute('position', g.attr(A.POSITION)); q.setAttribute('normal', g.attr(A.NORMAL)); q.setAttribute('uv', g.attr(A.TEXCOORD_0)); q.setAttribute('skinIndex', g.attr(A.JOINTS_0)); q.setAttribute('skinWeight', g.attr(A.WEIGHTS_0)); q.boundingSphere = new THREE.Sphere(v3(0, .9, 0), 2.4); geos[m.name] = q; }
  const clip = {}, xm = mv.d.extras, bacia = WP[0].y / .949; for (const k in xm.clipes) { const c = xm.clipes[k]; clip[k] = { n: c.n, r: mv.a(c.r), p: mv.a(c.p).map(v => v * bacia) }; }
  const m = { nomes, id, pai, inv, W, WP, geos, clip, corpo: x.corpo, dedos: x.dedos, maos: x.maos, fps: xm.fps, tex, loc: nos.slice(0, N).map(n => [new V3(...n.translation), new Q4(...n.rotation)]), lugar: Object.fromEntries(x.corpo.map((b, i) => [nomes[b], i])) };
  // quando o pé esquerdo toca o chão em cada passada: assim andar, correr e o som dos passos ficam no mesmo compasso
  for (const k of ['anda', 'trote', 'pique']) if (clip[k]) { const c = clip[k], q = new Q4(); let mx = -9; for (let f = 0; f < c.n - 1; f++) { let z = 0; for (const [b, L] of [['thigh_l', .43], ['calf_l', .456]]) { q.fromArray(c.r, (f * x.corpo.length + m.lugar[b]) * 4); z += v3(0, -L, 0).applyQuaternion(q.normalize()).z; } if (z > mx) { mx = z; c.pe = f / (c.n - 1); } } }
  return m;
}
// de qual junta antiga cada osso novo copia a pose
const SEGUE = { pelvis: ['quadril'], spine_01: ['quadril', 'tronco', .35], spine_02: ['quadril', 'tronco', .7], spine_03: ['tronco'], neck_01: ['tronco', 'cabeca', .45], Head: ['cabeca'] };
const GIRO = { pelvis: .6, spine_01: .4, spine_02: .2, spine_03: 0, neck_01: 0, Head: 0 }, CIMA = { pelvis: 0, spine_01: .45, spine_02: .8 }; // GIRO: quanto cada osso vira para o lado em que anda; CIMA: quanto entra no golpe dado correndo
for (const [l, e] of [['l', 'E'], ['r', 'D']]) { Object.assign(SEGUE, { ['clavicle_' + l]: ['tronco'], ['upperarm_' + l]: ['a' + e], ['lowerarm_' + l]: ['b' + e], ['hand_' + l]: ['b' + e], ['thigh_' + l]: ['c' + e], ['calf_' + l]: ['p' + e], ['foot_' + l]: ['f' + e], ['ball_' + l]: ['f' + e] }); for (const k of ['thigh_', 'calf_', 'foot_', 'ball_']) { GIRO[k + l] = 1; CIMA[k + l] = 0; } }
const DESCE = { l: new Q4().setFromAxisAngle(v3(0, 0, 1), -Math.PI / 2), r: new Q4().setFromAxisAngle(v3(0, 0, 1), Math.PI / 2) }; // o corpo novo nasce de braços abertos
function juntaPecas(a, b) { const na = a.attributes.position.count, nb = b.attributes.position ? b.attributes.position.count : 0; if (!nb) return a; if (!na) return b; const g = new THREE.BufferGeometry(); for (const k in a.attributes) { const p = a.attributes[k], q = b.attributes[k], v = new p.array.constructor(p.array.length + q.array.length); v.set(p.array); v.set(q.array, p.array.length); g.setAttribute(k, new THREE.BufferAttribute(v, p.itemSize, p.normalized)); } const I = [...a.index.array]; for (const i of b.index.array) I.push(i + na); g.setIndex(I); g.boundingSphere = a.boundingSphere; g.userData.pano = a.userData.pano || b.userData.pano; return g; }
function corpo3d(M, o, cara) { // cara: qual cabeça usar, quando o herói tem mais de uma
  const mat = matCorpo(), g = new THREE.Group(), J = {}, L = o.larg || 1, O = o.ombro || 1; for (const k of ['quadril', 'tronco', 'cabeca', 'aE', 'aD', 'bE', 'bD', 'cE', 'cD', 'pE', 'pD', 'fE', 'fD']) J[k] = new THREE.Bone();
  const liga = (p, k, x, y, z = 0) => { J[k].position.set(x, y, z); p.add(J[k]); }; liga(g, 'quadril', 0, .95); liga(J.quadril, 'tronco', 0, .03); liga(J.tronco, 'cabeca', 0, .535, .008);
  for (const [s, l] of [[1, 'E'], [-1, 'D']]) { liga(J.tronco, 'a' + l, s * .178 * O * Math.sqrt(L), .4); liga(J['a' + l], 'b' + l, 0, -.285); liga(J.quadril, 'c' + l, s * .084 * Math.sqrt(L), -.03); liga(J['c' + l], 'p' + l, 0, -.42); liga(J['p' + l], 'f' + l, 0, -.42); }
  const B = M.loc.map(([p, q], i) => { const b = new THREE.Bone(); b.name = M.nomes[i]; b.position.copy(p); b.quaternion.copy(q); return b; }); B.forEach((b, i) => (M.pai[i] < 0 ? g : B[M.pai[i]]).add(b)); g.updateMatrixWorld(true);
  const esq = new THREE.Skeleton(B, M.inv.map(m => m.clone())), rig = { g, J, mat, prop: {}, tipo: 'h', pose: {}, esc: o.esc || 1, m3d: M, ossos: B, golpes: o.golpes, fecha: o.fecha || 1 };
  const veste = (q, op, sombra = true) => { const m = matCorpo(Object.assign({ skinning: true }, op)); m.userData.flash = mat.userData.flash; const s = new THREE.SkinnedMesh(q, m); s.castShadow = sombra; s.receiveShadow = true; g.add(s); s.bind(esq, new THREE.Matrix4()); return s; };
  if (!M.pronto) { M.pronto = 1; for (const k in M.geos) { const q = M.geos[k], n = q.attributes.position.count, P = q.attributes.position, c = new Float32Array(n * 3).fill(1), t = new Float32Array(n * 3); for (let i = 0; i < n; i++) t.set(o.tinta(k, P.getX(i), P.getY(i), P.getZ(i)), i * 3); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.setAttribute('mat', new THREE.BufferAttribute(t, 3)); } M.acess = acessorios(M, o.monta); M.extra = {}; for (const k in o.caras || {}) M.extra[k] = acessorios(M, o.caras[k]); }
  const rl = M.tex.rel ? { normalMap: M.tex.rel, normalScale: new THREE.Vector2(1, -1) } : {}; rig.pele = veste(M.geos.corpo, Object.assign({ map: M.tex.cor }, rl)); if (cara !== 'mascara') rig.olhos = veste(M.geos.olhos, { map: M.tex.olho }, false); if (cara) { rig.cara = veste(M.geos[cara], cara === 'rosto' ? { map: M.tex.rosto } : Object.assign({ map: M.tex.cor }, rl)); } rig.acess = veste(cara && M.extra[cara] ? M.juntos && M.juntos[cara] || ((M.juntos = M.juntos || {})[cara] = juntaPecas(M.acess, M.extra[cara])) : M.acess, {}); /* acessórios e detalhes do rosto numa peça só: menos desenhos por quadro */ if (M.tex.mascara) rig.mascara = veste(M.geos.mascara, { map: M.tex.mascara }); if (M.tex.cabelo) rig.cabelo = veste(M.geos.cabelo, { map: M.tex.cabelo });
  rig.novoProp = (n, pai, fn, vis = true, op) => { const m = new Molde(); fn(m); const x = m.malha(op ? matCorpo(op) : mat); x.visible = vis; J[pai].add(x); return rig.prop[n] = x; };
  rig.prop3d = (n, osso, fn, vis, X) => { const m = new Molde(); fn(m); const x = m.malha(mat), i = M.id[osso]; x.visible = vis; x.matrixAutoUpdate = false; x.matrix.copy(M.inv[i]); if (X) x.matrix.multiply(X); /* X: onde a peça fica, com o corpo de braços abertos */ B[i].add(x); return rig.prop[n] = x; }; // peça que aparece e some, desenhada na pose de braços abertos
  rig.mao3d = l => { const b = B[M.id['middle_01_' + (l === 'E' ? 'l' : 'r')]]; b.updateWorldMatrix(true, false); return v3().setFromMatrixPosition(b.matrixWorld); };
  rig.s3d = { D: M.corpo.map(() => new Q4()), novo: 1, wp: 0, wc: 0, y: M.WP[0].y, tc: 0, mao: 1 }; rig.segue = (u, dt) => corpoSegue(rig, u, dt); g.scale.setScalar(rig.esc); return rig;
}
// botas, punhos, cabelo e sobrancelha: formas do próprio jogo, presas aos ossos novos
function acessorios(M, monta) {
  const P = [], N = [], K = [], R = [], I = [], SI = [], SW = [], PN = []; let temPano = false;
  const prende = (m, osso) => { const b = P.length / 3; for (const i of m.i) I.push(b + i); for (let i = 0; i < m.p.length; i += 3) { const w = typeof osso === 'function' ? osso(m.p[i], m.p[i + 1], m.p[i + 2]) : [osso, osso, 1]; let pn = 0; if (w[0].map) { let cx = 0, co = 0; for (const [n, v] of w) if (n.startsWith('thigh')) cx = 1; else if (n === 'spine_03') co = 1; if (cx) pn = Math.max(0, (co ? 1.32 : .93) - m.p[i + 1]); if (pn > .02) temPano = true; } PN.push(pn); if (w[0].map) for (let k = 0; k < 4; k++) { SI.push(w[k] ? M.id[w[k][0]] : 0); SW.push(w[k] ? w[k][1] : 0); } else { SI.push(M.id[w[0]], M.id[w[1]], 0, 0); SW.push(w[2], 1 - w[2], 0, 0); } } for (const [a, q] of [[P, m.p], [N, m.n], [K, m.c], [R, m.m]]) for (const x of q) a.push(x); };
  monta(prende, M); const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setIndex(I); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('color', F(K, 3)); g.setAttribute('mat', F(R, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', F(SW, 4)); g.setAttribute('pano', F(PN, 1)); g.userData.pano = temPano; g.boundingSphere = new THREE.Sphere(v3(0, .9, 0), 2.4); return g;
}
function anel3d(M, eixo, y, s) { const P = M.geos.corpo.attributes.position; let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * s, z = P.getZ(i); if (Math.abs(P.getY(i) - y) > .022 || x < 0) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x: (x0 + x1) / 2 * s, z: (z0 + z1) / 2, a: (x1 - x0) / 2, b: (z1 - z0) / 2 }; } // medida da perna naquela altura
const _q = new Q4(), _q2 = new Q4(), _q3 = new Q4(), _v = v3(), _v2 = v3(), W3 = {};
function quadro3d(c, n, f, i, s) { f = clamp(f, 0, c.n - 1); const a = Math.min(c.n - 2, f | 0), k = f - a, A = (a * n + i) * 4, B = A + n * 4, r = c.r, e = r[A] * r[B] + r[A + 1] * r[B + 1] + r[A + 2] * r[B + 2] + r[A + 3] * r[B + 3] < 0 ? -k : k, j = 1 - k; return s.set(r[A] * j + r[B] * e, r[A + 1] * j + r[B + 1] * e, r[A + 2] * j + r[B + 2] * e, r[A + 3] * j + r[B + 3] * e).normalize(); }
function chao3d(M, D) { // altura do ponto mais baixo dos pés, contando a partir da bacia
  let m = 9; const Lg = M.lugar, W = M.WP, id = M.id; for (const l of ['l', 'r']) { const seg = (a, b, q) => _v2.copy(W[id[b]]).sub(W[id[a]]).applyQuaternion(D[Lg[q]]).y, h = seg('pelvis', 'thigh_' + l, 'pelvis') + seg('thigh_' + l, 'calf_' + l, 'thigh_' + l) + seg('calf_' + l, 'foot_' + l, 'calf_' + l), t = h + seg('foot_' + l, 'ball_' + l, 'foot_' + l); m = Math.min(m, h - .086, t - .015); } return m;
}
function corpoSegue(r, u, dt) {
  const M = r.m3d, S = r.s3d, J = r.J, C3 = M.clip, n = M.corpo.length, at = u.an, st = u.st || {}, noAr = u.pos.y > .25 && !u.apoiado, pa = u.poseArma, D = S.D, o3 = r.golpes;
  // pose de comando, no espaço do corpo
  const w = (k, p) => { const q = W3[k] || (W3[k] = new Q4()); q.copy(J[k].quaternion); if (p) q.premultiply(W3[p]); }; w('quadril'); w('tronco', 'quadril'); w('cabeca', 'tronco'); for (const l of ['E', 'D']) { w('a' + l, 'tronco'); w('b' + l, 'a' + l); w('c' + l, 'quadril'); w('p' + l, 'c' + l); w('f' + l, 'p' + l); }
  // o que está acontecendo
  if (at && at !== S.an) { const g = o3 && (u.dash && o3[at.k + '*'] || o3[at.k]), c = g && !g[1][0] ? g : CLIPES[at.k], h = g ? g[1][0] && g : INTEIRO[at.k]; S.golpe = h && C3[h[0]] ? { h, t: 0, fim: h[1][h[1].length - 1][0] } : c && C3[c[0]] ? { c, t: 0, tp: at.d * .32, fim: c[4] || C3[c[0]].n - 1 } : null; } S.an = at;
  const wl = clamp((u.sPa || 0) * 1.15 - .1) * (u.caido || noAr ? 0 : 1), livre = !at && !pa && !(st.stun > 0) && !u.dash, wlc = wl * (livre ? 1 : 0), quieto = !u.caido && !noAr && livre && !u.combate && !r.moto && u.sV < .45 && !(u.sAt > .05); S.wlc = damp(S.wlc || 0, wlc, 16, dt); S.wp = damp(S.wp, quieto ? 1 : 0, 7, dt); S.wc = damp(S.wc, u.caido ? 1 : 0, 14, dt); S.tc = u.caido ? S.tc + dt : S.wc < .05 ? 0 : S.tc;
  const V = u.sV / r.esc, kc = suave(clamp((V - 1.7) / 1.6)), re = (u.sRe || 1) < 0, ks = re ? 0 : suave(clamp((V - 4.4) / 2)), fE = ((u.fas / TAU) % 1 + 1) % 1, fz = re ? 1 - fE : fE, fr = c => (((fz + c.pe) % 1 + 1) % 1) * (c.n - 1);
  let gw = 0, gf = 0, gc = null, gi3 = 0; if (S.golpe && S.golpe.h) { const q = S.golpe; q.t += dt; gc = C3[q.h[0]]; gf = noTempo(q.h[1], q.t); gi3 = 1; gw = clamp(q.t / .07) * (1 - suave(clamp((q.t - q.fim + .18) / .18))) * (at ? 1 : 1 - wl); if (q.t >= q.fim) S.golpe = null; }
  else if (S.golpe) { const q = S.golpe; q.t += dt; gc = C3[q.c[0]]; gf = q.t < q.tp ? lerp(q.c[2], q.c[1], q.t / q.tp) : q.c[1] + Math.max(0, q.t - q.tp - .035) * M.fps * q.c[3]; gw = clamp(q.t / .045) * (1 - suave(clamp((gf - q.fim + 9) / 9))); if (gf >= q.fim) S.golpe = null; }
  S.tk = pa === 'carga' ? (S.tk || 0) + dt : 0; S.wk = C3.carga ? damp(S.wk || 0, pa === 'carga' ? 1 : 0, pa === 'carga' ? 16 : 30, dt) : 0; const fk = Math.min(12, 3 + S.tk * 26) + Math.sin(S.tk * 26) * .12;
  S.wr = C3.mira ? damp(S.wr || 0, pa === 'rifle' ? 1 : 0, 14, dt) : 0; const coice = at && at.k === 'rifle' ? .16 * clamp(at.t / .03) * Math.exp(-at.t * 11) : 0;
  const pit = u.pitch || 0, tz = u.tz || 0, tx = u.tx || 0, K = 1 - Math.exp(-(at || gw ? 46 : 30) * dt), fp = ((u.fas / 1.6 * M.fps) % (C3.parado.n - 1) + C3.parado.n - 1) % (C3.parado.n - 1);
  for (let i = 0; i < n; i++) {
    const nome = M.nomes[M.corpo[i]], s = SEGUE[nome], q = _q.copy(W3[s[0]]), lado = nome.slice(-1), braco = nome[0] === 'u' || nome[0] === 'l' || nome[0] === 'h', cima = CIMA[nome] === undefined ? 1 : CIMA[nome], gi = GIRO[nome] || 0; if (s[1]) q.slerp(W3[s[1]], s[2]); if (braco) q.multiply(DESCE[lado]);
    const a = lerp(wl, S.wlc, cima); // correndo: as pernas seguem a gravação; de cima só quando não há golpe
    if (a > .001) { quadro3d(C3.anda, n, fr(C3.anda), i, _q2).slerp(quadro3d(C3.trote, n, fr(C3.trote), i, _q3), kc); if (ks > .001) _q2.slerp(quadro3d(C3.pique, n, fr(C3.pique), i, _q3), ks); if (gi) _q2.premultiply(_q3.setFromAxisAngle(EY, (u.sTh || 0) * gi)); q.slerp(_q2, a); }
    if (S.wp > .001) q.slerp(quadro3d(C3.parado, n, fp, i, _q2), S.wp);
    if (S.wk > .001) q.slerp(quadro3d(C3.carga, n, fk, i, _q2), S.wk * lerp(1, cima, wl) * (braco ? .2 : 1)); // o punho armado vem da pose do jogo; pernas e tronco, da gravação
    if (S.wr > .001) { quadro3d(C3.mira, n, (u.fas || 0) % 1, i, _q2); if (cima === 1 && nome !== 'Head') _q2.premultiply(_q3.setFromAxisAngle(EX, -pit * .85 - coice)); q.slerp(_q2, S.wr * lerp(1, cima, wl)); } // rifle nas duas mãos
    if (gw > .001) { quadro3d(gc, n, gf, i, _q2); if (!gi3 && cima === 1 && nome !== 'Head') _q2.premultiply(_q3.setFromAxisAngle(EX, -pit * .85)); q.slerp(_q2, gi3 ? gw : gw * lerp(1, cima, Math.max(wl, noAr ? 1 : 0))); }
    const lv = Math.max(S.wlc, S.wp, gw); if (cima && lv > .01 && (tz || tx)) q.premultiply(_q3.set(.17 * tz * lv * cima, 0, -.15 * tx * lv * cima, 1).normalize()); if (nome === 'Head' && lv > .01 && pit) q.premultiply(_q3.setFromAxisAngle(EX, -pit * .45 * lv));
    if (S.wc > .001) q.slerp(quadro3d(C3.cai, n, S.tc * M.fps * 1.25, i, _q2), S.wc);
    if (S.novo) D[i].copy(q); else D[i].slerp(q, K);
  }
  // altura: o pé mais baixo encosta no chão; na corrida, sobra o voo de cada passada
  const solto = noAr || ['sentado', 'joelho', 'agarra', 'puxa'].includes(pa) || u.voa || r.moto || (at && at.k === 'voadora'); let y = solto ? J.quadril.position.y : -chao3d(M, D) + wl * kc * .03 * Math.max(0, Math.cos(TAU * 2 * (fE - .43)));
  if (S.wc > .001) { const c = C3.cai, f = clamp(Math.round(S.tc * M.fps * 1.25), 0, c.n - 1); y = lerp(y, c.p[f * 3 + 1], S.wc); } S.y = S.novo ? y : damp(S.y, y, 34, dt); S.novo = 0;
  const B = r.ossos, L = M.lugar; B[0].position.set(J.quadril.position.x * (1 - S.wp), S.y, J.quadril.position.z + M.WP[0].z);
  for (let i = 0; i < n; i++) { const b = M.corpo[i], p = M.pai[b]; _q.copy(D[i]).multiply(M.W[b]); if (p >= 0) _q.premultiply(_q2.copy(D[L[M.nomes[p]]]).multiply(M.W[p]).conjugate()); B[b].quaternion.copy(_q); }
  S.mao = damp(S.mao, S.wp > .5 ? .25 : 1, 9, dt); if (Math.abs(S.mao - (S.maoV === undefined ? 9 : S.maoV)) < .004) return; S.maoV = S.mao; /* dedos parados não precisam ser refeitos a cada quadro */ const A = M.maos.solta, F = M.maos.punho; M.dedos.forEach((b, i) => { (r.fecha < 1 ? B[b].quaternion.copy(M.loc[b][1]) : B[b].quaternion.fromArray(A[i])).slerp(_q.fromArray(F[i]), S.mao * r.fecha); B[b].matrixAutoUpdate = false; B[b].updateMatrix(); B[b].matrixWorldNeedsUpdate = true; });
}
{ // o corpo novo se mexe logo depois do antigo
  const a0 = anima; anima = function (u, dt) { a0(u, dt); if (u.rig && u.rig.segue) u.rig.segue(u, dt); };
}
// ----- Fern -----
MODELO.fernAntigo = MODELO.fern; // reserva: usado se o arquivo faltar, e também pelo Fern Fire
const corpoFern = (cBo, cSo, cFr, cabelo) => ({ // o Fern Fire usa o mesmo corpo, com outras cores e outro cabelo
  esc: 1.03, larg: 1.2, ombro: 1.08,
  tinta: (k, x, y, z) => k === 'olhos' ? [.2, 0, 0] : y > 1.53 && Math.abs(x) < .2 ? [.52, PELE_M, 0] : Math.abs(x) > .53 || y < .4 ? [.4, .04, 0] : [.62, .03, 0],
  monta: (prende, M) => {
    const ve = T(cBo, .4, .04), so = T(cSo, .8), am = T(cFr, .35, .3, .1), pr = T('#14110f', .72), p2 = T('#2a2523', .55);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) {
      const x = .114 * s, a = new Molde(); a.add(loft([[-.145, .02, .024, -.045], [-.125, .042, .05, -.056], [-.06, .05, .064, -.066], [0, .052, .062, -.064], [.05, .052, .05, -.052], [.1, .056, .04, -.042], [.15, .05, .034, -.036], [.185, .03, .024, -.028], [.2, .008, .01, -.02]], { nu: 30, nv: 28, pow: 2.3 }).rotateX(Math.PI / 2), ve, { p: [x, -.006, 0] });
      a.add(loft([[.05, .048, .06, .004], [.09, .045, .055, 0], [.13, .042, .048, 0], [.19, .03, .034, 0]], { nu: 26, nv: 10, aberto: 1 }), ve, { p: [x, 0, -.082] });
      a.add(loft([[-.15, .034, .011, -.004], [-.05, .054, .011, -.004], [.05, .058, .011, -.004], [.12, .06, .011, -.004], [.18, .038, .011, -.006], [.205, .012, .009, -.01]], { nu: 24, nv: 16, pow: 3 }).rotateX(Math.PI / 2), so, { p: [x, -.004, 0] });
      prende(a, (X, Y, Z) => Y > .07 && Z < -.02 ? ['calf_' + l, 'foot_' + l, clamp((Y - .07) / .06)] : ['ball_' + l, 'foot_' + l, clamp((Z - .02) / .06)]);
      const an = anel3d(M, 'y', .4, s), b = new Molde(); b.add(loft([[-.013, an.a, an.b], [-.006, an.a + .005, an.b + .005], [.006, an.a + .005, an.b + .005], [.013, an.a, an.b]], { nu: 30, nv: 6, aberto: 1, pow: 2 }), am, { p: [an.x, .4, an.z] }); prende(b, 'calf_' + l);
    }
    if (cabelo) { cabelo(prende, M); return; }
    for (const [k, c] of [['cabelo', pr], ['sobrancelha', p2]]) { const m = new Molde(); m.add(M.geos[k], c); prende(m, 'Head'); }
    // mechas espetadas por cima do cabelo raspado
    const m = new Molde(), Gc = M.geos.raspado, I = Gc.index, Pc = Gc.attributes.position, A = v3(), B = v3(), D = v3(), ce = v3(0, 1.725, -.012), nM = Math.round(250 * Math.max(.5, QC.fios)); m.add(Gc, pr); let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, ar = []; let tot = 0;
    for (let i = 0; i < I.count; i += 3) { A.fromBufferAttribute(Pc, I.getX(i)); B.fromBufferAttribute(Pc, I.getX(i + 1)).sub(A); D.fromBufferAttribute(Pc, I.getX(i + 2)).sub(A); ar.push(tot += B.cross(D).length()); }
    for (let k = 0, i = 0; k < nM && i < 3000; i++) { const q = R() * tot; let t = ar.findIndex(a => a >= q) * 3; const a = R(), b = R() * (1 - a); A.fromBufferAttribute(Pc, I.getX(t)).multiplyScalar(1 - a - b); A.addScaledVector(B.fromBufferAttribute(Pc, I.getX(t + 1)), a).addScaledVector(D.fromBufferAttribute(Pc, I.getX(t + 2)), b); const n = A.clone().sub(ce).normalize(); if (A.y < 1.725) continue; k++; const al = suave(clamp((A.y - 1.725) / .07)), fr = clamp((A.z - .02) / .05), d = n.multiplyScalar(.8).add(v3((R() - .5) * .45 + .12, .35 + .3 * al, .3 * fr - .35 * (1 - fr) + (R() - .5) * .35)); m.add(mecha(A.clone().addScaledVector(n, -.006), d, (.026 + .034 * al) * (.8 + R() * .5), .0125 + R() * .006, .1 + R() * .5, null, 4), R() < .3 ? p2 : pr); }
    prende(m, 'Head');
  }
}), FERN3D = corpoFern('#b3161f', '#15151a', '#f6c21c');
MODELO.fern = muda => muda || !M3D.fern ? MODELO.fernAntigo(muda) : corpo3d(M3D.fern, FERN3D);
// par de botas sobre a forma do pé do corpo feminino
function botas3d(a, x, bo, so) {
  a.add(loft([[-.125, .02, .024, -.04], [-.105, .036, .046, -.05], [-.05, .043, .06, -.06], [0, .046, .058, -.058], [.05, .046, .047, -.047], [.1, .05, .038, -.038], [.14, .045, .033, -.033], [.17, .028, .024, -.026], [.185, .008, .01, -.02]], { nu: 30, nv: 28, pow: 2.3 }).rotateX(Math.PI / 2), bo, { p: [x, -.004, -.002] });
  a.add(loft([[.045, .043, .056, .004], [.075, .041, .05, 0], [.1, .043, .047, 0], [.13, .044, .047, 0]], { nu: 26, nv: 10, aberto: 1 }), bo, { p: [x, 0, -.08] });
  a.add(loft([[-.132, .03, .013, -.004], [-.05, .048, .013, -.004], [.05, .051, .013, -.004], [.11, .053, .013, -.004], [.165, .034, .012, -.006], [.19, .011, .009, -.01]], { nu: 24, nv: 16, pow: 3 }).rotateX(Math.PI / 2), so, { p: [x, -.002, -.002] });
}
// ----- Glilda -----
MODELO.glildaAntiga = MODELO.glilda; // reserva: usada se o arquivo faltar
MODELO.glilda = muda => muda || !M3D.glilda ? MODELO.glildaAntiga(muda) : corpo3d(M3D.glilda, {
  esc: .965, larg: 1.02, golpes: GOLPES.glilda,
  tinta: (k, x, y, z) => k === 'olhos' ? [.2, 0, 0] : k === 'cabelo' ? [.5, 0, 0] : y > 1.51 && Math.abs(x) < .2 || Math.abs(x) > .612 ? [.52, PELE_M, 0] : y < .4 ? [.5, 0, 0] : [.9, 0, 0],
  monta: (prende, M) => {
    const bo = T('#5a2f1b', .5), so = T('#17120f', .85), cad = T('#d9c7a5', .8), pe = T('#f1e8da', 1), pe2 = T('#d8c9b4', 1), lo = T('#b98a3c', .7), li = T('#9c78c4', .92); let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, muito = QL > 0;
    const pelucia = (m, c, ex, a, b, e, n) => { // rolo de pelinhos em volta do punho e do cano da bota
      const u = Math.abs(ex.y) > .5 ? v3(1, 0, 0) : v3(0, 1, 0), w = v3(0, 0, 1); for (let i = 0; i < n; i++) { const g = R() * TAU, h = R() * TAU, d = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(w, Math.sin(g)), q = d.clone().multiplyScalar(Math.cos(h)).addScaledVector(ex, Math.sin(h)), p = c.clone().addScaledVector(u, Math.cos(g) * a).addScaledVector(w, Math.sin(g) * b).addScaledVector(q, e * .55); if (Math.cos(h) < -.3) continue; m.add(mecha(p, q.add(v3((R() - .5) * .8, (R() - .5) * .8 - .15, (R() - .5) * .8)).normalize(), e * (.8 + R() * .5), e * .6, .2 + R() * .5, null, 3), R() < .3 ? pe2 : pe); }
    };
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) {
      const x = .111 * s, a = new Molde(); botas3d(a, x, bo, so);
      prende(a, (X, Y, Z) => Y > .07 && Z < -.02 ? ['calf_' + l, 'foot_' + l, clamp((Y - .07) / .06)] : ['ball_' + l, 'foot_' + l, clamp((Z - .02) / .06)]);
      const c = new Molde(), P = M.geos.corpo.attributes.position, frenteDe = y => { let z = -9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < .012 && Math.abs(P.getX(i) - x) < .02) z = Math.max(z, P.getZ(i)); return z; }; for (let i = 0; i < 6; i++) { const y = .135 + i * .037, z = frenteDe(y) + .004; for (const k of [-1, 1]) c.add(caixa(), cad, { p: [x, y, z], s: [.048, .0055, .006], r: [0, 0, k * .5] }); } prende(c, 'calf_' + l);
      const an = anel3d(M, 'y', .392, s), f = new Molde(); pelucia(f, v3(an.x, .398, an.z), v3(0, 1, 0), an.a, an.b, .017, muito ? 460 : 150); prende(f, 'calf_' + l);
      const g = new Molde(); pelucia(g, v3(.612 * s, 1.418, -.054), v3(1, 0, 0), .029, .035, .015, muito ? 340 : 110); prende(g, 'lowerarm_' + l);
    }
    { const m = new Molde(); m.add(M.geos.sobrancelha, lo); prende(m, 'Head'); }
    // capuz caído nas costas, cordões
    const h = new Molde(); h.add(loft([[-.1, .012, .008, -.012], [-.07, .05, .022, -.016], [-.035, .085, .036, -.024], [.01, .108, .046, -.02], [.05, .112, .05, -.008], [.085, .1, .04, .006], [.1, .085, .026, .012]], { nu: 36, nv: 18, pow: 2.2 }), li, { p: [0, 1.42, -.108], r: [-.2, 0, 0] }); prende(h, 'spine_03');
    const co = new Molde(), Pc = M.geos.corpo.attributes.position, peito = (x, y) => { let z = 0; for (let i = 0; i < Pc.count; i++) if (Math.abs(Pc.getY(i) - y) < .012 && Math.abs(Pc.getX(i) - x) < .012) z = Math.max(z, Pc.getZ(i)); return v3(x, y, z + .005); }; for (const s of [1, -1]) { co.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([1.345, 1.32, 1.295, 1.27, 1.25, 1.235].map((y, i) => peito((.043 + i * .002) * s, y))), 14, .0042, 7), pe); co.add(loft([[-.012, .0055, .0055], [.012, .0055, .0055]], { nu: 10, nv: 3 }), T('#e8b81f', .35, .2, .6), { p: peito(.053 * s, 1.228).toArray() }); } prende(co, 'spine_03');
  }
});
// ----- Shurick: com o capacete ou, na cena com o irmão, de rosto descoberto -----
const SHURICK = {
  esc: .975, larg: 1.04, golpes: GOLPES.shurick, fecha: .38, // mãos meio abertas, por causa das garras
  tinta: (k, x, y, z) => k === 'olhos' ? [.2, 0, 0] : k === 'rosto' ? [.5, PELE_M, 0] : [.54, .2, .9], // o brilho segue a pintura: só as linhas roxas aparecem
  monta: (prende, M) => {
    const pr = T('#141318', .4, .3), so = T('#08080a', .7), ga = T('#c9cdd8', .15, 1), pt = T('#b9bdc9', .2, 1), ro = T('#8a4dff', .3, .1, 1.5);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) {
      const a = new Molde(); botas3d(a, .111 * s, pr, so); prende(a, (X, Y, Z) => Y > .07 && Z < -.02 ? ['calf_' + l, 'foot_' + l, clamp((Y - .07) / .06)] : ['ball_' + l, 'foot_' + l, clamp((Z - .02) / .06)]);
      const an = anel3d(M, 'y', .13, s), b = new Molde(); b.add(loft([[-.007, an.a + .004, an.b + .004], [-.003, an.a + .008, an.b + .008], [.003, an.a + .008, an.b + .008], [.007, an.a + .004, an.b + .004]], { nu: 28, nv: 5, aberto: 1, pow: 2 }), ro, { p: [an.x, .13, an.z] }); prende(b, 'calf_' + l);
      for (const d of ['index', 'middle', 'ring', 'pinky']) { const A = M.WP[M.id[d + '_02_' + l]], B = M.WP[M.id[d + '_03_' + l]], e = B.clone().sub(A).normalize(), g = new Molde(); g.add(mecha(B.clone().addScaledVector(e, .008).add(v3(0, .004, 0)), e.clone().add(v3(0, .12, 0)), d === 'pinky' ? .044 : .056, .0065, .75, null, 6), ga); prende(g, d + '_03_' + l); }
    }
    { const g = new Molde(); g.add(loft([[-.012, .066, .066], [-.008, .071, .071], [.010, .068, .068], [.014, .063, .063]], { nu: 40, nv: 6, aberto: 1 }), pr, { p: [0, 1.497, -.040], r: [.22, 0, 0] }); prende(g, 'neck_01'); }
    // colar de garras
    const Pc = M.geos.corpo.attributes.position, c = new Molde(), nC = 15; for (let i = 0; i < nC; i++) { const g = lerp(-1.25, 1.25, i / (nC - 1)), d = v3(Math.sin(g), 0, Math.cos(g)); let m = 0; const y = 1.425 - .035 * Math.cos(g) + .02 * Math.abs(Math.sin(g)); for (let k = 0; k < Pc.count; k++) { if (Math.abs(Pc.getY(k) - y) > .012) continue; const x = Pc.getX(k), z = Pc.getZ(k) + .045, q = Math.hypot(x, z); if (q < .17 && (x * d.x + z * d.z) / q > .985) m = Math.max(m, q); } if (!m) continue; c.add(mecha(v3(d.x * (m + .002), y + .008, d.z * (m + .002) - .045), v3(d.x * .5, -1, d.z * .7), .042, .009, 0, null, 5), pt); }
    prende(c, 'spine_03');
  },
  caras: {
    mascara: prende => { const m = new Molde(), pr = T('#17161c', .4, .3), de = T('#0a090c', .6); for (const s of [-1, 1]) { m.add(mecha(v3(s * .056, 1.742, -.022), v3(s * .34, 1, -.05), .082, .05, 0, null, 6), pr); m.add(mecha(v3(s * .058, 1.752, .002), v3(s * .34, 1, -.10), .056, .03, 0, null, 5), de); } prende(m, 'Head'); },
    rosto: (prende, M) => { // cabelo crespo, cheio
      const m = new Molde(), ca = T('#120d0c', .9), c2 = T('#241a17', .9); m.add(M.geos.raspado, ca); m.add(M.geos.sobrancelha, ca); let sd = 9; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, n = QL > 0 ? 620 : 260;
      for (let i = 0; i < n; i++) { const y = 1 - 1.75 * (i + .5) / n, f = i * 2.39996, r = Math.sqrt(1 - y * y), d = v3(Math.cos(f) * r, y, Math.sin(f) * r); if (d.z > .28 && d.y < .30 + .5 * (d.z - .3) || d.y < -.35 && d.z > -.2) continue; const k = .95 + R() * .1; m.add(esfera(QL > 0 ? 7 : 5), R() < .25 ? c2 : ca, { p: [d.x * .128 * k, 1.705 + d.y * .13 * k, -.02 + d.z * .135 * k], s: (QL > 0 ? .017 : .024) * (.8 + R() * .5), r: [R() * 6, R() * 6, 0] }); }
      prende(m, 'Head');
    }
  }
};
MODELO.shurickAntiga = MODELO.shurick; // reserva: usada se o arquivo faltar
MODELO.shurick = (mascara = true) => M3D.shurick ? corpo3d(M3D.shurick, SHURICK, mascara ? 'mascara' : 'rosto') : MODELO.shurickAntiga(mascara);
// ----- Garotos: Garraveloz e Shadow Blade -----
function cabelo3d(M, m, o) { // mechas espetadas sobre o cabelo raspado
  const G = M.geos.raspado, I = G.index, P = G.attributes.position, A = v3(), B = v3(), C = v3(), ce = v3(0, 1.72, -.02), ar = []; let tot = 0, sd = o.sd || 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, n = QL > 0 ? o.n : Math.round(o.n * .45), gr = QL > 0 ? 1 : 1.4;
  m.add(G, o.c1); for (let i = 0; i < I.count; i += 3) { A.fromBufferAttribute(P, I.getX(i)); B.fromBufferAttribute(P, I.getX(i + 1)).sub(A); C.fromBufferAttribute(P, I.getX(i + 2)).sub(A); ar.push(tot += B.cross(C).length()); }
  for (let k = 0; k < n; k++) { const q = R() * tot, t = Math.max(0, ar.findIndex(a => a >= q)) * 3, a = R(), b = R() * (1 - a); A.fromBufferAttribute(P, I.getX(t)).multiplyScalar(1 - a - b).addScaledVector(B.fromBufferAttribute(P, I.getX(t + 1)), a).addScaledVector(C.fromBufferAttribute(P, I.getX(t + 2)), b); const N = A.clone().sub(ce).normalize(); if (o.cacho) { const e = (.35 + .65 * suave(clamp((A.y - 1.66) / .1))) * o.fofo * R(), r = o.cacho * gr * (.75 + R() * .6), p = A.clone().addScaledVector(N, .004 + e); m.add(geo('cacho' + (QL > 0), () => QL > 0 ? new THREE.TorusGeometry(1, .35, 4, 8, 5.4) : new THREE.TorusGeometry(1, .45, 4, 5, 5.4)), R() < .32 ? o.c2 : o.c1, { p: [p.x, p.y, p.z], s: r, r: [R() * 6, R() * 6, R() * 6] }); continue; }
    const alto = suave(clamp((A.y - 1.70) / .10)), fr = suave(clamp((A.z - .02) / .06)) * alto, F = v3(o.dir[0] + (o.abre || 0) * fr * Math.sign(A.x - .02), o.dir[1] - (1 - alto) * .9, lerp(o.dir[2], o.frente, fr)); F.addScaledVector(N, -F.dot(N)).normalize().addScaledVector(N, o.esp * lerp(.45, 1, alto)).add(v3(R() - .5, R() - .5, R() - .5).multiplyScalar(o.var)); m.add(mecha(A.clone().addScaledVector(N, -.006), F, lerp(o.lado, o.topo, alto) * (.75 + R() * .5), o.larg * gr * (.8 + R() * .5), o.queda + R() * .35, null, 4), R() < .3 ? o.c2 : o.c1); }
}
function cinta3d(M, y) { const P = M.geos.corpo.attributes.position; let a = 0, z0 = 9, z1 = -9; for (let i = 0; i < P.count; i++) { if (Math.abs(P.getY(i) - y) > .012 || Math.abs(P.getX(i)) > .2) continue; a = Math.max(a, Math.abs(P.getX(i))); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); } return { a, b: (z1 - z0) / 2, z: (z0 + z1) / 2 }; } // medida do tronco naquela altura
const peGaroto = (prende, a, l) => prende(a, (X, Y, Z) => Y > .07 && Z < -.02 ? ['calf_' + l, 'foot_' + l, clamp((Y - .07) / .06)] : ['ball_' + l, 'foot_' + l, clamp((Z - .02) / .06)]);
const PELE_R = [.5, PELE_M, 0];
MODELO.garravelozAntigo = MODELO.garraveloz; // reserva: usado se o arquivo faltar
const GARRAVELOZ = {
  esc: .90, larg: .9, golpes: GOLPES.garraveloz,
  tinta: k => k === 'olhos' ? [.2, 0, 0] : k === 'rosto' ? PELE_R : [.55, .03, .9],
  monta: (prende, M) => {
    const pr = T('#15161b', .5), so = T('#0a0b0e', .8), li = T('#2a6cff', .3, 0, 1.6), sb = T('#1c5f9c', .7);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) { const x = .098 * s, a = new Molde(); botas3d(a, x, pr, so); a.add(loft([[-.128, .036, .003], [.05, .054, .003], [.165, .036, .003]], { nu: 20, nv: 8, pow: 3 }).rotateX(Math.PI / 2), li, { p: [x, .004, -.002] }); peGaroto(prende, a, l); const an = anel3d(M, 'y', .40, s), b = new Molde(); b.add(loft([[-.02, an.a + .002, an.b + .002], [-.014, an.a + .008, an.b + .008], [.014, an.a + .008, an.b + .008], [.02, an.a + .002, an.b + .002]], { nu: 28, nv: 6, aberto: 1, pow: 2 }), pr, { p: [an.x, .385, an.z] }); prende(b, 'calf_' + l); }
    const g = new Molde(); g.add(loft([[-.03, .078, .078], [.0, .070, .072], [.045, .078, .082, -.004], [.05, .073, .077, -.004]], { nu: 40, nv: 10, aberto: 1 }), pr, { p: [0, 1.535, -.043], r: [.16, 0, 0] }); g.add(loft([[-.002, .0785, .0825], [.002, .0785, .0825]], { nu: 40, nv: 2, aberto: 1 }), li, { p: [0, 1.578, -.040], r: [.16, 0, 0] }); prende(g, 'neck_01');
    const m = new Molde(); m.add(M.geos.sobrancelha, sb); cabelo3d(M, m, { c1: T('#1f7fcb', .5), c2: T('#4aa6ea', .42), n: 420, topo: .105, lado: .045, larg: .0115, esp: .7, dir: [-.15, .55, -.5], frente: -.1, var: .5, queda: .05, sd: 13 }); prende(m, 'Head');
  }, caras: { rosto: (prende, M) => { const m = new Molde(); m.add(caixa(), T('#111111', .9), { p: [0, 1.66, -.04], s: [.001, .001, .001] }); prende(m, 'Head'); } }
};
MODELO.garraveloz = () => { if (!M3D.garraveloz) return MODELO.garravelozAntigo(); const r = corpo3d(M3D.garraveloz, GARRAVELOZ, 'rosto'); for (const [s, l, L] of [[1, 'l', 'E'], [-1, 'r', 'D']]) r.prop3d('garra' + L, 'hand_' + l, m => { for (let i = 0; i < 4; i++) m.add(mecha(v3(.735 * s, 1.462, -.010 - i * .025), v3(s, .05, (1.5 - i) * .10), .27, .012, .35), T('#2f6bff', .2, 0, 3)); }, false); return r; };
MODELO.shadowAntigo = MODELO.shadow; // reserva: usado se o arquivo faltar
const SHADOW = {
  esc: .925, larg: .94, golpes: GOLPES.shadow, fecha: .3,
  tinta: k => k === 'olhos' ? [.2, 0, 0] : k === 'rosto' ? PELE_R : k === 'mascara' ? [.5, 0, 0] : [.78, 0, .9],
  monta: (prende, M) => {
    const pr = T('#0f0f14', .8), bo = T('#0b0b0f', .5), so = T('#060608', .8), me = T('#6d7382', .3, .9), ci = T('#1d1f27', .5), az = T('#5fd0ff', .3, 0, 2);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) { const a = new Molde(); botas3d(a, .098 * s, bo, so); peGaroto(prende, a, l); const an = anel3d(M, 'y', .36, s), b = new Molde(); b.add(loft([[-.035, an.a, an.b], [-.028, an.a + .009, an.b + .009], [.028, an.a + .011, an.b + .011], [.035, an.a + .003, an.b + .003]], { nu: 28, nv: 6, aberto: 1, pow: 2 }), bo, { p: [an.x, .36, an.z] }); prende(b, 'calf_' + l); }
    // manto aberto na frente, preso na cintura; acompanha as pernas
    const c = cinta3d(M, .97), m = new Molde(); m.add(loft([[-.52, .255, .232, -.078], [-.30, .238, .190, -.036], [-.17, .226, .172, -.032], [-.09, c.a + .052, c.b + .046, c.z - .006], [.0, c.a + .010, c.b + .010, c.z], [.02, c.a + .008, c.b + .008, c.z]], { nu: 56, nv: 18, a0: 2.3, a1: 7.12, aberto: 1 }), pr, { p: [0, .97, 0] }); prende(m, (X, Y) => { const k = Math.max(suave(clamp((.93 - Y) / .42)) * .78, suave(clamp((.95 - Y) / .16)) * .78 * clamp((Math.abs(X) - .05) / .12)), s = suave(clamp((X + .13) / .26)); return [['pelvis', 1 - k], ['thigh_l', k * s], ['thigh_r', k * (1 - s)]]; });
    const t = new Molde(); t.add(loft([[-.022, c.a + .010, c.b + .010], [-.018, c.a + .017, c.b + .017], [.018, c.a + .017, c.b + .017], [.022, c.a + .010, c.b + .010]], { nu: 44, nv: 6, aberto: 1 }), ci, { p: [0, .975, c.z] }); t.add(caixa(), me, { p: [0, .975, c.z + c.b + .018], s: [.05, .036, .01] }); t.add(caixa(), az, { p: [0, .975, c.z + c.b + .024], s: [.018, .006, .004] }); prende(t, 'pelvis');
    const g = new Molde(); g.add(loft([[-.03, .082, .080], [.0, .073, .074], [.03, .076, .078], [.036, .070, .072]], { nu: 40, nv: 8, aberto: 1 }), ci, { p: [0, 1.532, -.043], r: [.16, 0, 0] }); prende(g, 'neck_01');
    const h = new Molde(), P = M.geos.mascara.attributes.position, fr = (x, y) => { let z = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < .008 && Math.abs(P.getY(i) - y) < .008) z = Math.max(z, P.getZ(i)); return z; }, os = T('#e4e0d6', .5), o2 = T('#b9b2a2', .6);
    cabelo3d(M, h, { c1: T('#131316', .55), c2: T('#2a2b33', .45), n: 340, topo: .10, lado: .06, larg: .0145, esp: .55, dir: [-.2, .4, -.5], frente: .1, var: .7, queda: .35, sd: 21 });
    for (const s of [-1, 1]) { h.add(mecha(v3(s * .056, 1.790, fr(s * .056, 1.785) - .012), v3(s * .55, 1, .2), .20, .030, 0, v3(-s * .9, .1, -.5), 9), os); h.add(toro(.22, 12, 6), o2, { p: [s * .058, 1.797, fr(s * .056, 1.785) - .008], s: .021, r: [Math.PI / 2, s * .4, 0] }); h.add(mecha(v3(s * .050, 1.622, fr(s * .05, 1.622) - .004), v3(s * .15, -1, .35), .075, .013, 0, v3(0, 0, -.5), 6), os); h.add(esfera(10), T('#9fe9ff', .2, 0, 3), { p: [s * .041, 1.7135, fr(s * .041, 1.7135) + .0015], s: [.0062, .0066, .003] }); }
    prende(h, 'Head');
  }, caras: GARRAVELOZ.caras
};
MODELO.shadow = () => { if (!M3D.shadow) return MODELO.shadowAntigo(); const r = corpo3d(M3D.shadow, SHADOW, 'rosto'); r.prop3d('garra', 'hand_r', m => { for (let i = 0; i < 5; i++) m.add(mecha(v3(-.72, 1.46, .02 - i * .026), v3(-1, .05, (2 - i) * .28), .36, .032, .3, v3(0, 0, (2 - i) * -.25)), T('#0a0a10', .5, 0, .1)); }, false); return r; };
// ----- Fraslayer e Max -----
const naMao = new THREE.Matrix4().makeTranslation(-.775, 1.452, -.048).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, .33, 0)); // peça desenhada para a mão do modelo antigo
const nasCostas = (x, y, z, r) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, r[0], r[1])));
function noClipe(M, c, f, p, G) { // peça que tem de ficar na direção G quando a mão direita está no quadro f da gravação
  const i = M.id.hand_r, q = quadro3d(M.clip[c], M.corpo.length, f, M.lugar.hand_r, new Q4()).invert(); return new THREE.Matrix4().makeTranslation(M.WP[i].x, M.WP[i].y, M.WP[i].z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(...p)).multiply(G);
}
const peAdulto = (prende, a, l) => prende(a, (X, Y, Z) => Y > .07 && Z < -.02 ? ['calf_' + l, 'foot_' + l, clamp((Y - .07) / .06)] : ['ball_' + l, 'foot_' + l, clamp((Z - .02) / .06)]);
function cano3d(M, prende, s, l, y, h, c, f = .010) { const an = anel3d(M, 'y', y, s), b = new Molde(); b.add(loft([[-h, an.a, an.b], [-h * .8, an.a + f, an.b + f], [h * .8, an.a + f + .002, an.b + f + .002], [h, an.a + .002, an.b + .002]], { nu: 30, nv: 6, aberto: 1, pow: 2 }), c, { p: [an.x, y, an.z] }); prende(b, 'calf_' + l); }
function cinto3d(M, prende, y, c, m, h = .022) { const k = cinta3d(M, y), t = new Molde(); t.add(loft([[-h, k.a + .003, k.b + .003], [-h * .8, k.a + .010, k.b + .010], [h * .8, k.a + .010, k.b + .010], [h, k.a + .003, k.b + .003]], { nu: 48, nv: 6, aberto: 1 }), c, { p: [0, y, k.z] }); t.add(caixa(), m, { p: [0, y, k.z + k.b + .011], s: [.05, .038, .009] }); t.add(caixa(), c, { p: [0, y, k.z + k.b + .014], s: [.030, .020, .008] }); prende(t, 'pelvis'); return k; }
const TINTA_AD = k => k === 'olhos' ? [.2, 0, 0] : k === 'rosto' ? PELE_R : null, SO_CARA = { rosto: (prende, M) => { const m = new Molde(); m.add(caixa(), T('#111111', .9), { p: [0, 1.66, -.04], s: [.001, .001, .001] }); prende(m, 'Head'); } };
MODELO.fraslayerAntigo = MODELO.fraslayer; // reserva: usado se o arquivo faltar
const FRASLAYER = {
  esc: .985, larg: 1.02, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .516 && Math.abs(x) < .634 ? PELE_R : Math.abs(x) >= .634 || y < .4 ? [.5, .03, 0] : [.82, 0, 0]),
  monta: (prende, M) => {
    const bo = T('#3a2114', .5), so = T('#17120f', .85), mr = T('#5e361c', .55), me = T('#b9a06a', .3, .9), az = T('#234c8c', .85), sb = T('#a8501a', .8), ci = T('#8f949c', .3, .8), la = T('#ff7a1a', .35, .4, .15), pr = T('#1c1b1d', .5);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) {
      const a = new Molde(); botas3d(a, .104 * s, bo, so); peAdulto(prende, a, l); cano3d(M, prende, s, l, .385, .018, mr);
      const p = M.geos.corpo.attributes.position; let y0 = 9, y1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) * s - .500) < .012) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); z0 = Math.min(z0, p.getZ(i)); z1 = Math.max(z1, p.getZ(i)); }
      const m = new Molde(), A = (y1 - y0) / 2, B = (z1 - z0) / 2; m.add(loft([[-.018, A + .001, B + .001], [-.014, A + .007, B + .007], [.014, A + .007, B + .007], [.018, A - .006, B - .006]], { nu: 28, nv: 6, aberto: 1 }).rotateZ(-s * Math.PI / 2), az, { p: [.506 * s, (y0 + y1) / 2, (z0 + z1) / 2] }); prende(m, 'lowerarm_' + l); // manga dobrada
    }
    const k = cinto3d(M, prende, .968, mr, me), t = new Molde(), borda = x => k.z + k.b * Math.sqrt(Math.max(.05, 1 - (x / k.a) ** 2)); for (const [x, c] of [[.075, ci], [-.075, la], [.122, ci], [-.122, la]]) { const z = borda(x) + .026; t.add(cil(14), c, { p: [x, .955, z], s: [.018, .058, .018] }); t.add(cil(10), pr, { p: [x, .990, z], s: [.010, .016, .010] }); t.add(caixa(), pr, { p: [x + .010, .986, z + .008], s: [.005, .034, .004], r: [0, 0, .12] }); } prende(t, 'pelvis');
    { const an = anel3d(M, 'y', .80, -1), tc = anel3d(M, 'y', .765, -1), h = new Molde(); h.add(loft([[-.095, .016, .030], [-.05, .019, .034], [.055, .021, .044], [.06, .015, .038]], { nu: 18, nv: 8, pow: 3 }), pr, { p: [an.x - an.a - .016, .80, an.z] }); h.add(loft([[-.012, tc.a + .003, tc.b + .003], [-.010, tc.a + .008, tc.b + .008], [.010, tc.a + .008, tc.b + .008], [.012, tc.a + .003, tc.b + .003]], { nu: 36, nv: 4, aberto: 1, pow: 2.3 }), pr, { p: [tc.x, .765, tc.z] }); prende(h, 'thigh_r'); } // coldre
    const g = new Molde(); g.add(loft([[-.03, .088, .088], [.0, .078, .080], [.034, .083, .086, -.003], [.039, .077, .080, -.003]], { nu: 40, nv: 8, aberto: 1 }), az, { p: [0, 1.532, -.045], r: [.2, 0, 0] }); prende(g, 'neck_01');
    const m = new Molde(); m.add(M.geos.sobrancelha, sb); cabelo3d(M, m, { c1: T('#c85a17', .55), c2: T('#ee8a35', .48), n: 560, cacho: .0195, fofo: .046, dir: [0, 0, 0], sd: 17 }); prende(m, 'Head');
  }, caras: SO_CARA
};
MODELO.fraslayer = () => {
  if (!M3D.fraslayer) return MODELO.fraslayerAntigo(); const M = M3D.fraslayer, r = corpo3d(M, FRASLAYER, 'rosto'), pr = T('#141417', .35, .5), ac = T('#c5c9cf', .2, 1), md = T('#4a2d1c', .6), cz = T('#77747c', .5, .3), az = T('#1573b8', .3, .4, .2);
  r.prop3d('pistola', 'hand_r', m => { m.add(caixa(), pr, { p: [0, -.44, .046], s: [.026, .19, .034] }); m.add(caixa(), ac, { p: [0, -.445, .066], s: [.023, .19, .014] }); m.add(cil(10), pr, { p: [0, -.545, .062], s: [.008, .02, .008] }); m.add(caixa(), md, { p: [0, -.355, .002], s: [.024, .038, .088], r: [.2, 0, 0] }); m.add(toro(.16, 12, 6), pr, { p: [0, -.405, .012], s: .022, r: [0, Math.PI / 2, 0] }); m.add(caixa(), pr, { p: [0, -.535, .078], s: [.005, .008, .012] }); }, true, naMao);
  const sn = m => {
    m.add(loft([[-.5, .020, .066], [-.47, .024, .068], [-.30, .024, .050, .008], [-.16, .022, .034, .012]], { nu: 18, nv: 14, pow: 4 }), p => p.y < -.485 ? pr : Math.sin(p.y * 90) > .6 ? T('#4d4a52', .6) : cz); m.add(loft([[-.19, .024, .034, .012], [-.12, .028, .046, .006], [.12, .029, .044, .004], [.18, .026, .036, .004]], { nu: 18, nv: 12, pow: 4 }), pr); m.add(loft([[.16, .025, .034, .004], [.22, .028, .036], [.50, .026, .032], [.58, .018, .022]], { nu: 18, nv: 12, pow: 4 }), az);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) m.add(caixa(), pr, { p: [s * .027, .27 + i * .055, .004], s: [.004, .034, .016] }); m.add(caixa(), pr, { p: [0, -.10, -.075], s: [.024, .036, .10], r: [-.3, 0, 0] }); m.add(caixa(), pr, { p: [0, .06, -.072], s: [.024, .075, .085], r: [.1, 0, 0] });
    m.add(cil(14), ac, { p: [0, .84, .004], s: [.012, .56, .012] }); m.add(cil(14), pr, { p: [0, 1.13, .004], s: [.021, .085, .021] }); for (const y of [-.02, .13]) m.add(caixa(), pr, { p: [0, y, .056], s: [.014, .022, .04] }); m.add(cil(16), pr, { p: [0, .055, .092], s: [.020, .28, .020] }); m.add(cil(16), pr, { p: [0, .185, .092], s: [.028, .07, .028] }); m.add(cil(16), pr, { p: [0, -.08, .092], s: [.025, .05, .025] }); m.add(cil(14), T('#5fc0ff', .05, .2, .8), { p: [0, .221, .092], s: [.023, .006, .023] });
    for (const s of [-1, 1]) m.add(cil(8), ac, { p: [s * .016, .40, -.045], s: [.006, .26, .006], r: [.12, 0, 0] });
  };
  r.prop3d('sniperCostas', 'spine_03', sn, true, nasCostas(.04, 1.17, -.235, [Math.PI, .7])); r.prop3d('sniper', 'hand_r', sn, false, noClipe(M, 'mira', 0, [.022, .055, .165], new THREE.Matrix4().makeRotationX(Math.PI / 2).multiply(new THREE.Matrix4().makeRotationY(Math.PI)))); return r;
};
MODELO.maxAntigo = MODELO.max; // reserva: usado se o arquivo faltar
const MAX3D = {
  esc: .99, larg: 1.02, golpes: GOLPES.max, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .624 || y < .4 ? [.42, .04, .9] : [.84, 0, .9]),
  monta: (prende, M) => {
    const bo = T('#121214', .42), so = T('#08080a', .85), mr = T('#3a2a22', .5), me = T('#b9bcc6', .25, .95), ci = T('#4a4d56', .85), c2 = T('#3b3e46', .85), ro = T('#e23b8c', .5, 0, .25), sb = T('#141112', .8);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) { const a = new Molde(); botas3d(a, .104 * s, bo, so); peAdulto(prende, a, l); cano3d(M, prende, s, l, .395, .014, bo, .008); }
    cinto3d(M, prende, .968, mr, me);
    // casaco comprido: aberto na frente, preso na cintura, acompanha as pernas
    const c = cinta3d(M, 1.02), A0 = 2.28, A1 = 7.14, cor = p => { const a = Math.atan2(p.x, p.z + .03); return Math.abs(a) < .86 && p.z > 0 ? ro : ci; }, m = new Molde(); m.add(loft([[-.76, .315, .315, -.125], [-.62, .295, .290, -.100], [-.46, .270, .250, -.062], [-.30, .248, .202, -.036], [-.20, .232, .180, -.030], [-.11, c.a + .058, c.b + .050, c.z - .006], [-.04, c.a + .026, c.b + .026, c.z], [.02, c.a + .006, c.b + .008, c.z], [.05, c.a - .004, c.b - .002, c.z]], { nu: 72, nv: 26, a0: A0, a1: A1, aberto: 1 }), cor, { p: [0, 1.02, 0] });
    prende(m, (X, Y) => { const k = Math.max(suave(clamp((.95 - Y) / .5)) * .72, suave(clamp((.95 - Y) / .16)) * .76 * clamp((Math.abs(X) - .05) / .12)), s = suave(clamp((X + .14) / .28)); return [['pelvis', 1 - k], ['thigh_l', k * s], ['thigh_r', k * (1 - s)]]; });
    const g = new Molde(); g.add(loft([[-.035, .120, .104, .006], [.015, .100, .094], [.075, .112, .108, -.012], [.081, .106, .102, -.012]], { nu: 44, nv: 10, a0: 2.28, a1: 7.14, aberto: 1 }), p => Math.abs(Math.atan2(p.x, p.z)) < 1.02 ? ro : c2, { p: [0, 1.515, -.045], r: [.16, 0, 0] }); prende(g, 'neck_01'); // gola levantada
    const h = new Molde(); h.add(M.geos.sobrancelha, sb); cabelo3d(M, h, { c1: T('#151314', .5), c2: T('#2c282b', .42), n: 400, topo: .085, lado: .035, larg: .0135, esp: .42, dir: [.25, .35, -.55], frente: .35, abre: .5, var: .45, queda: .25, sd: 29 }); prende(h, 'Head');
  }, caras: SO_CARA
};
MODELO.max = () => {
  if (!M3D.max) return MODELO.maxAntigo(); const r = corpo3d(M3D.max, MAX3D, 'rosto'), bs = m => { m.add(cil(14), T('#c3c7d0', .2, 1), { s: [.013, 1.5, .013] }); for (const s of [-1, 1]) { m.add(cil(14), T('#ff4fa3', .3, .2, 1.8), { p: [0, s * .66, 0], s: [.0175, .16, .0175] }); for (const k of [.565, .755]) m.add(cil(14), T('#6d7382', .3, .9), { p: [0, s * k, 0], s: [.021, .022, .021] }); } m.add(cil(14), T('#1c1b1d', .7), { s: [.0155, .34, .0155] }); };
  r.prop3d('bastao', 'spine_03', bs, true, nasCostas(0, 1.20, -.225, [0, .7])); r.prop3d('bastaoMao', 'hand_r', bs, false, naMao.clone().multiply(new THREE.Matrix4().makeTranslation(0, -.33, .22)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)));
  r.prop3d('carta', 'hand_r', m => { for (let i = 0; i < 3; i++) { m.add(caixa(), T('#ff8cc6', .4, 0, 1.6), { p: [.012 * i, -.41, .03 + i * .012], s: [.003, .092, .062], r: [.25 * i, 0, 0] }); m.add(caixa(), T('#ffffff', .4, 0, .6), { p: [.012 * i, -.41, .03 + i * .012], s: [.0036, .05, .026], r: [.25 * i, 0, 0] }); } }, true, naMao); r.mao3d = null; return r; // as cartas saem do mesmo ponto de antes: assim a explosão dá o mesmo dano
};
// ----- Peter, a forma Slicer e Mira -----
const SLICER_T = Array.from({ length: 7 }, (_, i) => { const k = i / 6, c = C('#1d1e23').clone().lerp(C('#ffcf1f'), k); return { c, r: lerp(.2, .3, k), m: .2 * (1 - k), e: 1.6 * k }; }); // da pele escura ao veio amarelo
const veios = p => { const v = Math.sin(p.x * 19 + Math.sin(p.y * 17) * 1.7) + Math.sin(p.y * 23 + p.z * 21); return SLICER_T[Math.round(6 * clamp((.17 - Math.abs(v)) / .1))]; };
MODELO.peterAntigo = MODELO.peter; // reserva: usado se o arquivo faltar
const PETER = {
  esc: .985, larg: 1.0, golpes: GOLPES.peter, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .36 || y > .31 && y < .68 ? PELE_R : [.8, 0, 0]),
  monta: (prende, M) => {
    const bo = T('#16161a', .45), so = T('#e9e7e1', .8), ca = T('#4f93c4', .85), sb = T('#1a1615', .8), ge = T('#bfe9ff', .15, 0, .5);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) { const a = new Molde(); botas3d(a, .104 * s, bo, so); peAdulto(prende, a, l); }
    const g = new Molde(); g.add(loft([[-.052, .134, .108], [-.034, .124, .101], [-.008, .109, .092], [.010, .099, .087], [.017, .092, .081]], { nu: 44, nv: 12, aberto: 1 }), ca, { p: [0, 1.534, -.045], r: [.22, 0, 0] }); prende(g, () => ['neck_01', 'spine_03', .35]);
    { const m = new Molde(), P = M.geos.corpo.attributes.position; let z = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - 1.36) < .015 && Math.abs(P.getX(i) - .07) < .015) z = Math.max(z, P.getZ(i)); for (let i = 0; i < 3; i++) m.add(cone(6), ge, { p: [.07, 1.36, z + .003], s: [.0055, .052, .004], r: [0, 0, i * Math.PI / 3] }), m.add(cone(6), ge, { p: [.07, 1.36, z + .003], s: [.0055, .052, .004], r: [0, 0, i * Math.PI / 3 + Math.PI] }); prende(m, 'spine_03'); } // floco de gelo no peito
    const h = new Molde(); h.add(M.geos.sobrancelha, sb); cabelo3d(M, h, { c1: T('#1a1716', .5), c2: T('#332c2a', .42), n: 440, topo: .088, lado: .034, larg: .0125, esp: .55, dir: [.3, .45, -.45], frente: .30, var: .6, queda: .3, sd: 43 }); prende(h, 'Head');
  }, caras: SO_CARA
};
const SLICER = {
  esc: 1.75, larg: 1.45, ombro: 1.2, golpes: GOLPES.slicer, tinta: () => [.24, .2, 1.25], fecha: .5,
  monta: (prende, M) => {
    const un = T('#0e0f12', .15, .5);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) { const a = new Molde(); botas3d(a, 0, veios, un); const b = new Molde(); b.p = a.p.map((v, i) => i % 3 === 0 ? v * 1.32 + .125 * s : i % 3 === 1 ? v * 1.12 : v * 1.12); b.n = a.n; b.c = a.c; b.m = a.m; b.i = a.i; peAdulto(prende, b, l); for (let i = -1; i < 2; i++) { const g = new Molde(); g.add(mecha(v3(.125 * s + i * .036, .035, .16), v3(i * .15, .25, 1), .085, .017, 1.1), un); prende(g, 'ball_' + l); } }
    for (const d of ['thumb', 'index', 'middle', 'ring', 'pinky']) { const A = M.WP[M.id[d + '_02_l']], B = M.WP[M.id[d + '_03_l']], e = B.clone().sub(A).normalize(), g = new Molde(); g.add(mecha(B.clone().addScaledVector(e, .004), e, d === 'thumb' ? .10 : .20, .015, .55, null, 7), un); prende(g, d + '_03_l'); } // garras na mão esquerda
    const c = new Molde(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) c.add(mecha(v3(s * (.13 + i * .045), 1.505 - i * .014, -.085), v3(s * (.35 + i * .2), 1, -.55), .13 - i * .022, .026, -.15, null, 6), veios); prende(c, 'spine_03'); // pontas nos ombros
  },
  caras: {
    mascara: (prende, M) => {
      const P = M.geos.mascara.attributes.position, fr = (x, y) => { let z = -9, d = 9; for (let i = 0; i < P.count; i++) { if (P.getZ(i) < 0) continue; const q = Math.hypot(P.getX(i) - x, P.getY(i) - y); if (q < d) { d = q; z = P.getZ(i); } } return z; }, m = new Molde(), am = T('#ffd21f', .3, 0, 3), de = T('#f4efdd', .25), bo = T('#070608', .6), pr = SLICER_T[0];
      const faixa = (L, cor, e) => { const p = [], I = []; L.forEach(([x, y0, y1]) => { for (const y of [y0, (y0 + y1) / 2, y1]) p.push(x, y, fr(x, y) + e); }); for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); m.add(g, cor); };
      for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(.012, .068, k), c = lerp(1.668, 1.708, k), h = .017 * Math.pow(Math.sin(Math.PI * Math.min(1, k * .93 + .05)), .7); L.push([x * s, c - h * .75, c + h]); } if (s < 0) L.reverse(); faixa(L, am, .004); } // olhos amarelos, puxados
      const N = 24, bc = k => { const x = lerp(-.060, .060, k), a = Math.abs(x) / .060; return [x, 1.596 + .026 * a * a - .021 * Math.sqrt(1 - Math.min(1, a) ** 2), 1.603 + .026 * a * a + .010 * Math.sqrt(1 - Math.min(1, a) ** 2)]; }; faixa(Array.from({ length: N + 1 }, (_, i) => bc(i / N)), bo, .003);
      for (let i = 0; i < 11; i++) { const [x, a, b] = bc((i + .8) / 11.6), g = .4 + .6 * Math.abs(i - 5) / 5; m.add(mecha(v3(x, b + .002, fr(x, b) + .002), v3(0, -1, .12), .021 * g + .008, .0065, 0, null, 4), de); if (i < 10) { const [x2, a2] = bc((i + 1.3) / 11.6); m.add(mecha(v3(x2, a2 - .002, fr(x2, a2) + .002), v3(0, 1, .12), .017 * g + .006, .006, 0, null, 4), de); } }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.add(mecha(v3(s * (.030 + i * .024), 1.80 - i * .022, -.01 - i * .035), v3(s * (.25 + i * .22), .55, -1), .13 - i * .02, .021, -.1, null, 6), pr);
      prende(m, 'Head');
    }
  }
};
MODELO.peter = slicer => {
  if (slicer) return M3D.slicer ? corpo3d(M3D.slicer, SLICER, 'mascara') : MODELO.peterAntigo(true);
  if (!M3D.peter) return MODELO.peterAntigo(); const M = M3D.peter, r = corpo3d(M, PETER, 'rosto'), e = M.WP[M.id.lowerarm_r];
  r.prop3d('punho', 'lowerarm_r', m => { // braço do Slicer: sai do cotovelo e termina num punho enorme
    m.add(loft([[-.30, .070, .078], [-.20, .082, .088], [-.09, .074, .078], [.0, .058, .060], [.05, .050, .052]], { nu: 60, nv: 44, aberto: 1 }), veios); m.add(loft([[-.50, .070, .085], [-.46, .108, .125], [-.38, .118, .138], [-.31, .096, .110], [-.27, .070, .078]], { nu: 60, nv: 40, pow: 2.8 }), veios);
    for (let i = 0; i < 4; i++) { const z = .098 - i * .065; m.add(esfera(20), veios, { p: [-.012, -.500, z], s: [.082, .044, .035] }); m.add(esfera(20), veios, { p: [.082, -.455, z], s: [.044, .066, .034] }); m.add(mecha(v3(-.05, -.515, z), v3(-.35, -1, 0), .07, .017), SLICER_T[0]); } m.add(esfera(20), veios, { p: [.088, -.375, .098], s: [.042, .070, .040], r: [.5, 0, 0] });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.add(mecha(v3(Math.cos(a) * .052, .03, Math.sin(a) * .054), v3(Math.cos(a + .5) * .25, 1, Math.sin(a + .5) * .25), .13, .017, 0, null, 6), veios); }
  }, false, new THREE.Matrix4().makeTranslation(e.x, e.y, e.z).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2))); return r;
};
MODELO.miraAntiga = MODELO.mira; // reserva: usada se o arquivo faltar
const MIRA = {
  esc: .955, larg: 1.0, golpes: GOLPES.mira, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 0] : y > 1.51 && Math.abs(x) < .2 || Math.abs(x) > .612 ? [.52, PELE_M, 0] : y < .16 ? [.55, 0, 0] : y < .94 ? [.68, 0, 0] : [.92, 0, 0],
  monta: (prende, M) => {
    const te = T('#efece6', .5), so = T('#d8d4cb', .8), vd = T('#1f5a36', .95), v2 = T('#2f7a48', .95), co = T('#ece8dc', .8), sb = T('#7c1a16', .8);
    for (const [s, l] of [[1, 'l'], [-1, 'r']]) { const a = new Molde(); botas3d(a, .111 * s, te, so); for (let i = 0; i < 4; i++) a.add(caixa(), vd, { p: [.111 * s, .088 - i * .012, .010 + i * .024], s: [.040, .005, .007], r: [.45, 0, 0] }); peAdulto(prende, a, l); }
    const h = new Molde(); h.add(loft([[-.1, .012, .008, -.012], [-.07, .05, .022, -.016], [-.035, .085, .036, -.024], [.01, .108, .046, -.02], [.05, .112, .05, -.008], [.085, .1, .04, .006], [.1, .085, .026, .012]], { nu: 36, nv: 18, pow: 2.2 }), v2, { p: [0, 1.42, -.108], r: [-.2, 0, 0] }); prende(h, 'spine_03');
    const c = new Molde(), Pc = M.geos.corpo.attributes.position, peito = (x, y) => { let z = 0; for (let i = 0; i < Pc.count; i++) if (Math.abs(Pc.getY(i) - y) < .012 && Math.abs(Pc.getX(i) - x) < .012) z = Math.max(z, Pc.getZ(i)); return v3(x, y, z + .005); }; for (const s of [1, -1]) c.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([1.392, 1.36, 1.325, 1.29, 1.265, 1.24].map((y, i) => peito((.043 + i * .002) * s, y))), 14, .0040, 7), co); prende(c, 'spine_03');
    const m = new Molde(); m.add(M.geos.sobrancelha, p => p.y < 1.674 ? T('#2a1210', .8) : sb); chanel3d(M, m, { c: [T('#a3100f', .70), T('#ae1512', .66), T('#930d0d', .74)], sd: 41 }); prende(m, 'Head');
  }
};
// cabelo liso na altura do queixo, com franja: camadas de mechas que descem em volta da cabeça
function chanel3d(M, m, o) {
  const P = M.geos.raspado.attributes.position, ce = v3(0, 1.72, -.018); let sd = o.sd, a = 0, b = 0, t = 0; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, muito = QL > 0; m.add(M.geos.raspado, o.c[2]); for (let i = 0; i < P.count; i++) { a = Math.max(a, Math.abs(P.getX(i))); b = Math.max(b, Math.abs(P.getZ(i) - ce.z)); t = Math.max(t, P.getY(i)); }
  const n = muito ? 210 : 96, N = muito ? 9 : 6;
  for (let k = 0; k < n; k++) {
    const g = (k + R() * .8) / n * TAU, sx = Math.sin(g), cz = Math.cos(g), fr = cz > .52, cam = k % 3, e = .012 + cam * .006 + R() * .003, rep = .012; // g = 0 é a frente
    const x1 = fr ? sx * 1.0 : sx, fim = fr ? 1.708 + .010 * R() - .016 * Math.abs(sx) : lerp(1.545, 1.530, clamp(-cz)) + R() * .014, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, y = lerp(t + e * .8, fim, Math.pow(u, 1.25)) - .007 * Math.pow(1 - u, 6), q = clamp((y - 1.70) / (t + .001 - 1.70)), r = Math.sqrt(Math.max(0, 1 - q * q)), inc = clamp((1.62 - y) / .09), f = 1 + .05 * clamp((1.70 - y) / .1) - .13 * inc * inc; pts.push(v3(rep * (1 - u) + x1 * r * (a + e) * f, y, ce.z + cz * r * (b + e) * f - (fr ? 0 : .004 * inc))); }
    const L = (muito ? .0135 : .025) * (.85 + R() * .4), pos = [], I = [], cor = o.c[R() < .22 ? 1 : R() < .3 ? 2 : 0];
    for (let i = 0; i <= N; i++) { const d = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), nn = v3(pts[i].x, (pts[i].y - 1.66) * .8, pts[i].z - ce.z).normalize(), l = d.clone().cross(nn).normalize(), w = L * (i === N ? .25 : i === N - 1 ? .8 : .45 + .55 * Math.min(1, i / N * 2.2)); for (const [j, h] of [[-1, 0], [0, .0055], [1, 0]]) { const q = pts[i].clone().addScaledVector(l, j * w).addScaledVector(nn, h); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const p = i * 3 + j; I.push(p, p + 1, p + 3, p + 1, p + 4, p + 3, p, p + 3, p + 1, p + 1, p + 3, p + 4); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(I); { const nn = []; for (let i = 0; i <= N; i++) { const p = pts[i], c = v3(p.x, (p.y - 1.66) * .8, p.z - ce.z).normalize(), d = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), l = d.clone().cross(c).normalize(); for (const j of [-1, 0, 1]) { const v = c.clone().addScaledVector(l, j * .55).normalize(); nn.push(v.x, v.y, v.z); } } q.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); } m.add(q, cor);
  }
}
MODELO.mira = () => M3D.mira ? corpo3d(M3D.mira, MIRA) : MODELO.miraAntiga();
