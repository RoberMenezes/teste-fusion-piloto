'use strict';
// ===== Corpos 3D dos demais heróis e dos vilões =====
// Mesmo jeito do heroi3d.js: aqui ficam só a roupa, o cabelo e as armas de cada um. Golpes e dano continuam no motor.
// tarde: carregado depois que o menu abre (vilões, chefes das DLCs e formas do Reverso). corpo: usa o corpo e o rosto de outro.
const ELS3D = ['fogo', 'trovao', 'solar', 'planta', 'gelo', 'vento', 'terra'];
for (const id of ['cientista', 'lang', 'viraka', 'felix']) HEROIS3D[id] = { rosto: 1 };
Object.assign(HEROIS3D, { lix: {}, hyneon: {}, clock: { semOlho: 1 }, megafire: { rosto: 1, soCorpo: 1 }, reverso: { rosto: 1, corpo: 'megafire', olho: 1 }, lightblade: { rosto: 1 }, lila: {} });
for (const el of ELS3D) HEROIS3D['megafire-' + el] = { rosto: 1, corpo: 'megafire', tarde: el === 'fogo' ? 0 : 1 };
HEROIS3D.void = { rosto: 1 }; // aparece já no menu
for (const id of ['fera', 'neal', 'zuckie', 'arauto', 'espectro', 'imperador', 'gelc']) HEROIS3D[id] = { rosto: 1, tarde: 1 };
for (const el of ELS3D) HEROIS3D['reverso-' + el] = { rosto: 1, corpo: 'megafire', olho: 1, tarde: 1 };

// ----- peças que já existiam nos modelos antigos (armas, guitarra, arcos): a forma é a mesma, muda a mão que segura -----
const VELHO3D = {}, M4 = () => new THREE.Matrix4();
const pecasDe = (k, fn) => VELHO3D[k] || (VELHO3D[k] = fn().prop);
function trazProp(r, de, n, osso, X, nome = n) { const q = de[n], i = r.m3d.id[osso]; if (!q) return null; q.updateMatrix(); const x = new THREE.Mesh(q.geometry, q.material.isMeshBasicMaterial ? q.material.clone() : r.mat); x.visible = q.visible; x.matrixAutoUpdate = false; x.matrix.copy(r.m3d.inv[i]).multiply(X).multiply(q.matrix); r.ossos[i].add(x); return r.prop[nome] = x; }
// de onde ficava cada peça no corpo antigo para o corpo novo, de braços abertos
const naMaoDe = (M, l) => { const s = l === 'l' ? 1 : -1, p = M.WP[M.id['middle_01_' + l]]; return M4().makeTranslation(p.x - s * .012, p.y, p.z).multiply(M4().makeRotationZ(s * Math.PI / 2)).multiply(M4().makeTranslation(0, .33, 0)); };
const noOsso3d = (M, osso, e = 1) => { const s = osso.endsWith('_l') ? 1 : -1, p = M.WP[M.id[osso]]; return M4().makeTranslation(p.x, p.y, p.z).multiply(M4().makeRotationZ(s * Math.PI / 2)).multiply(M4().makeScale(e, 1, e)); };
const noPeito3d = (e = 1.14, z = -.03) => M4().makeTranslation(0, .984, z).multiply(M4().makeScale(1, e, 1));
const naCabeca3d = M => { const P = M.geos.olhos.attributes.position; let a = 0; for (let i = 0; i < P.count; i++) a += P.getY(i); return M4().makeTranslation(0, a / P.count - .012, -.006); };
function poe3d(prende, osso, X, fn) { const m = new Molde(), nm = new THREE.Matrix3().getNormalMatrix(X), p = v3(); fn(m); for (let i = 0; i < m.p.length; i += 3) { p.set(m.p[i], m.p[i + 1], m.p[i + 2]).applyMatrix4(X); m.p[i] = p.x; m.p[i + 1] = p.y; m.p[i + 2] = p.z; p.set(m.n[i], m.n[i + 1], m.n[i + 2]).applyMatrix3(nm).normalize(); m.n[i] = p.x; m.n[i + 1] = p.y; m.n[i + 2] = p.z; } prende(m, osso); }
const rel3d = (y, fn) => typeof fn === 'function' ? p => fn({ x: p.x, y: p.y - y, z: p.z }) : fn; // cor contada a partir da altura da peça
function encolhe3d(M, y0, y1, q) { // afina o corpo por baixo da saia, para o quadril não furar o tecido
  const P = M.geos.corpo.attributes.position, N = M.geos.corpo.attributes.normal; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < y0 || y > y1 || Math.abs(P.getX(i)) > .3) continue; const k = q * suave(clamp((y - y0) / .06)) * suave(clamp((y1 - y) / .04)); const nx = N.getX(i), nz = N.getZ(i), n = Math.hypot(nx, N.getY(i), nz) || 1; P.setXYZ(i, P.getX(i) - nx / n * k, y, P.getZ(i) - nz / n * k); } P.needsUpdate = true;
}
const LADOS = [[1, 'l', 'E'], [-1, 'r', 'D']];
const pesoSaia = (X, Y) => { const k = Math.max(suave(clamp((.95 - Y) / .5)) * .72, suave(clamp((.95 - Y) / .16)) * .76 * clamp((Math.abs(X) - .05) / .12)), s = suave(clamp((X + .14) / .28)); return [['pelvis', 1 - k], ['thigh_l', k * s], ['thigh_r', k * (1 - s)]]; };
// ----- roupas que se repetem -----
const xPe = M => Math.abs(M.WP[M.id.foot_l].x);
function pes3d(M, prende, bo, so, e = 1) { const X = xPe(M); for (const [s, l] of LADOS) { const a = new Molde(); botas3d(a, 0, bo, so); a.p = a.p.map((v, i) => i % 3 === 0 ? v * e + X * s : i % 3 === 1 ? v * lerp(1, e, .5) : v * lerp(1, e, .6)); peAdulto(prende, a, l); } }
function gola3d(prende, c, alta = 0) { const g = new Molde(); g.add(loft(alta ? [[-.052, .134, .108], [-.034, .124, .101], [-.008, .108, .092], [.030, .096, .086], [.062, .098, .092, -.004], [.068, .092, .086, -.004]] : [[-.052, .134, .108], [-.034, .124, .101], [-.008, .109, .092], [.010, .099, .087], [.017, .092, .081]], { nu: 44, nv: 14, aberto: 1 }), c, { p: [0, 1.534, -.045], r: [.22, 0, 0] }); prende(g, () => ['neck_01', 'spine_03', .35]); }
function golaPe3d(prende, c, a0 = 2.28, h = .081, e = 1) { const g = new Molde(); g.add(loft([[-.035, .120 * e, .104 * e, .006], [.015, .100 * e, .094 * e], [h - .006, .112 * e, .108 * e, -.012], [h, .106 * e, .102 * e, -.012]], { nu: 44, nv: 10, a0, a1: TAU + Math.PI - a0, aberto: 1 }), c, { p: [0, 1.515, -.045], r: [.16, 0, 0] }); prende(g, 'neck_01'); }
function casaco3d(M, prende, cor, o = {}) { // aba comprida, presa na cintura; acompanha as pernas
  const y = o.y || 1.02, c = cinta3d(M, y), A = o.a0 || 2.28, L = o.comp || .76, e = o.abre || 1, m = new Molde(), k = v => -L * v, q = c.a - .148;
  m.add(loft([[k(1), .315 * e + q, .315 * e + q, -.125], [k(.82), .295 * e + q, .290 * e + q, -.100], [k(.60), .270 * lerp(1, e, .7) + q, .250 * lerp(1, e, .7) + q, -.062], [k(.40), .248 + q, .202 + q, -.036], [k(.26), .232 + q, .180 + q, -.030], [k(.145), c.a + .058, c.b + .050, c.z - .006], [k(.053), c.a + .026, c.b + .026, c.z], [.02, c.a + .006, c.b + .008, c.z], [.05, c.a - .004, c.b - .002, c.z]], { nu: 72, nv: QL > 0 ? 44 : 26, a0: A, a1: TAU + Math.PI - A, aberto: 1 }), rel3d(y, cor), { p: [0, y, 0] }); prende(m, pesoSaia);
}
function sino3d(M, prende, s, l, x0, x1, r0, r1, cor, cor2, nu = 34) { // manga larga ou punho, aberto do lado da mão
  const p = M.WP[M.id['lowerarm_' + l]], m = new Molde(), L = x1 - x0; m.add(loft([[-L, r1, r1 * 1.02], [-L * .93, r1 * 1.02, r1 * 1.05], [-L * .45, lerp(r0, r1, .42), lerp(r0, r1, .42)], [0, r0, r0]], { nu, nv: 14, aberto: 1, pow: 2 }), q => q.y < -L * .86 ? cor2 : cor); const X = M4().makeTranslation(s * x0, p.y, p.z).multiply(M4().makeRotationZ(s * Math.PI / 2)); poe3d(prende, 'lowerarm_' + l, X, k => { k.p.push(...m.p); k.n.push(...m.n); k.c.push(...m.c); k.m.push(...m.m); k.i.push(...m.i); });
}
function capa3d(M, prende, cor, o = {}) { // capa nas costas, dos ombros até quase o chão
  const m = new Molde(), e = o.e || 1, z = o.z || 0; m.add(loft([[-1.22, .40 * e, .15, -.30 + z], [-.95, .35 * e, .14, -.245 + z], [-.62, .30 * e, .13, -.165 + z], [-.30, .245 * e, .125, -.105 + z], [-.08, .215 * e, .13, -.072 + z], [.035, .165 * e, .11, -.055 + z], [.075, .115 * e, .085, -.050 + z]], { nu: QL > 0 ? 90 : 48, nv: QL > 0 ? 60 : 30, a0: Math.PI + .02, a1: TAU - .02, aberto: 1 }), rel3d(1.44, cor), { p: [0, 1.44, 0] });
  prende(m, (X, Y) => { const a = suave(clamp((1.30 - Y) / .35)), b = suave(clamp((.90 - Y) / .5)) * .55, s = suave(clamp((X + .14) / .28)); return [['spine_03', 1 - a], ['pelvis', a * (1 - b)], ['thigh_l', a * b * s], ['thigh_r', a * b * (1 - s)]]; });
}
function garras3d(M, prende, cor, comp, larg, curva = .5, L = ['l', 'r']) { for (const l of L) for (const d of ['thumb', 'index', 'middle', 'ring', 'pinky']) { const A = M.WP[M.id[d + '_02_' + l]], B = M.WP[M.id[d + '_03_' + l]], e = B.clone().sub(A).normalize(), g = new Molde(); g.add(mecha(B.clone().addScaledVector(e, .004), e, d === 'thumb' ? comp * .55 : comp, larg, curva, null, 7), cor); prende(g, d + '_03_' + l); } }
function rabo3d(r, n, raio, comp, tinta, ponta, pos, inc) { const i = r.m3d.id.pelvis, g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(r.m3d.inv[i]); r.ossos[i].add(g); const q = { J: { p: g }, mat: r.mat }; cauda(q, 'p', n, raio, comp, tinta, ponta, pos, inc); r.cauda = q.cauda; r.caudaInc = inc; }
const cabeca3d = (M, prende, sb, fn) => { const m = new Molde(); m.add(M.geos.sobrancelha, sb); fn(m); prende(m, 'Head'); };
const relogio3d = (M, prende, cl, cx = T('#e8761a', .35, .3)) => { const p = M.WP[M.id.hand_l], q = M.WP[M.id.lowerarm_l], X = M4().makeTranslation(p.x, p.y, p.z).multiply(M4().makeRotationZ(Math.PI / 2)); poe3d(prende, 'lowerarm_l', X, m => { m.add(cil(22), cx, { p: [0, .030, 0], s: [.036, .042, .038] }); m.add(cil(22), T('#2a2a2e', .3, .7), { p: [-.036, .030, 0], s: [.025, .014, .025], r: [0, 0, Math.PI / 2] }); m.add(cil(22), cl, { p: [-.044, .030, 0], s: [.019, .006, .019], r: [0, 0, Math.PI / 2] }); }); }; // no dorso do pulso esquerdo
const PELE_T = T(PELE.clara, .55);

// ----- cabelo comprido e liso -----
function fio3d(m, pts, L, cor) { // uma mecha chata que passa pelos pontos
  const N = pts.length - 1, pos = [], nn = [], I = [], ce = v3(0, 1.66, -.018); for (let i = 0; i <= N; i++) { const p = pts[i], d = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), c = v3(p.x, p.y > 1.6 ? (p.y - 1.66) * .8 : 0, p.z - ce.z).normalize(), l = d.clone().cross(c).normalize(), w = L * (i === N ? .25 : i === N - 1 ? .8 : .45 + .55 * Math.min(1, i / N * 2.2)); for (const [j, h] of [[-1, 0], [0, .0055], [1, 0]]) { const q = p.clone().addScaledVector(l, j * w).addScaledVector(c, h), v = c.clone().addScaledVector(l, j * .55).normalize(); pos.push(q.x, q.y, q.z); nn.push(v.x, v.y, v.z); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const p = i * 3 + j; I.push(p, p + 1, p + 3, p + 1, p + 4, p + 3, p, p + 3, p + 1, p + 1, p + 3, p + 4); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); q.setIndex(I); m.add(q, cor);
}
function medeCabeca(M) { const P = M.geos.raspado.attributes.position; let a = 0, b = 0, t = 0; for (let i = 0; i < P.count; i++) { a = Math.max(a, Math.abs(P.getX(i))); b = Math.max(b, Math.abs(P.getZ(i) + .018)); t = Math.max(t, P.getY(i)); } return { a, b, t }; }
function liso3d(M, m, o) { // cai reto até as costas; o.franja 0 deixa a testa livre, repartido no meio
  const { a, b, t } = medeCabeca(M), cz0 = -.018; let sd = o.sd; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, muito = QL > 0, n = muito ? o.n || 230 : 100, N = muito ? 13 : 8; m.add(M.geos.raspado, o.c[2]);
  for (let k = 0; k < n; k++) { const g = (k + R() * .8) / n * TAU, sx = Math.sin(g), cz = Math.cos(g), cam = k % 3; if (o.so && !o.so(cz)) continue; const e = .012 + cam * .006 + R() * .003, fr = o.franja && cz > .60, tras = clamp(-cz * 1.6 + .25), lado = !fr && cz > -.12;
    const fim = fr ? (o.franjaY || 1.690) + .012 * R() : lado ? lerp(1.42, o.fim + .10, clamp(.5 - cz)) + R() * .03 : o.fim + R() * .035 + Math.abs(sx) * .05, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, y = lerp(t + .001 + cam * .001, fim, Math.pow(u, fr ? 1.25 : 1.12)), q = clamp((y - (t - .11)) / (.111)), r = Math.sqrt(Math.max(0, 1 - q * q)), baixo = clamp((1.55 - y) / .16), z = cz0 + cz * r * (b + e); let x = sx * r * (a + e) * (1 + .06 * clamp((1.70 - y) / .1)); let zz = z - .052 * suave(baixo) * tras; if (lado) { zz += (.075 + .02 * cz) * suave(baixo) * clamp(cz * 2 + .5); x += Math.sign(sx) * .012 * suave(baixo); if (cz > .45) { const ab = suave(clamp((t - .035 - y) / .06)); x += Math.sign(sx) * ab * .038 * clamp((cz - .45) / .5); zz -= ab * .030 * clamp((cz - .45) / .5); } } pts.push(v3(x, y, zz)); }
    fio3d(m, pts, (muito ? .0135 : .026) * (.85 + R() * .4), o.mecha && fr && o.mecha(g) || o.mechaL && !fr && o.mechaL(g) || o.c[R() < .22 ? 1 : R() < .3 ? 2 : 0]); }
}
const pesoLiso = (X, Y) => ['Head', 'spine_03', 1 - .85 * suave(clamp((1.56 - Y) / .2))];

// ===== Lix =====
MODELO.lixAntiga = MODELO.lix;
const LIX = {
  esc: .945, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 0] : y > 1.51 && Math.abs(x) < .2 || Math.abs(x) > .606 ? [.52, PELE_M, 0] : y < .485 ? [.36, .05, .15] : y < .90 ? [.62, 0, 0] : [.5, .04, .1],
  monta: (prende, M) => {
    const bo = T('#46206a', .4, .05), so = T('#17091f', .8), ro = T('#5d2a86', .5), cz = T('#4a4852', .45, .4), lz = T('#a45cff', .4, 0, 1.1), c = [T('#15131b', .86), T('#1f1c29', .80), T('#0e0d13', .88)], vi = T('#8d3fd0', .45, 0, .25);
    pes3d(M, prende, bo, so); golaPe3d(prende, ro, 2.35, .085, .93);
    for (const [s, l] of LADOS) { const g = l === 'r' ? 1.45 : 1.05; sino3d(M, prende, s, l, .475, .655, .046, .070 * g, cz, lz, 6); }
    const k = cinta3d(M, .985), t = new Molde(); t.add(loft([[-.02, k.a + .004, k.b + .004], [-.015, k.a + .012, k.b + .012], [.015, k.a + .012, k.b + .012], [.02, k.a + .004, k.b + .004]], { nu: 44, nv: 6, aberto: 1 }), T('#2c1346', .5), { p: [0, .985, k.z] }); t.add(cil(6), lz, { p: [0, .985, k.z + k.b + .014], s: [.020, .008, .020], r: [Math.PI / 2, 0, 0] }); prende(t, 'pelvis');
    { const m = new Molde(); m.add(M.geos.sobrancelha, p => p.y < 1.674 ? T('#1a1218', .8) : T('#2a252c', .8)); prende(m, 'Head'); }
    const h = new Molde(); liso3d(M, h, { c, fim: 1.17, franja: 1, sd: 37, mecha: g => g > .16 && g < .52 ? vi : 0, mechaL: g => g > .98 && g < 1.18 ? vi : 0 }); prende(h, pesoLiso);
  }
};
MODELO.lix = () => { if (!M3D.lix) return MODELO.lixAntiga(); const r = corpo3d(M3D.lix, LIX); r.mao3d = null; return r; };
// ===== Hyneon =====
MODELO.hyneonAntiga = MODELO.hyneon;
const HYNEON = {
  esc: .915, larg: .96, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 0] : y > 1.51 && Math.abs(x) < .2 || Math.abs(x) > .497 || y > .318 && y < .742 ? [.5, PELE_M, 0] : y < .318 ? [.42, 0, 0] : [.72, 0, 0],
  monta: (prende, M) => {
    const br = T('#f3f1f3', .55), b2 = T('#d4d0d8', .7), ro = T('#ff5fae', .4, 0, .5), so = T('#f5f3f5', .5), c = [T('#151217', .84), T('#1f1a20', .78), T('#0e0c0f', .86)], mt = T('#d8d8de', .3, .8);
    pes3d(M, prende, br, so); for (const [s, l] of LADOS) { const m = new Molde(); m.add(caixa(), ro, { p: [xPe(M) * s, .022, .0], s: [.088, .010, .225] }); prende(m, 'foot_' + l); const an = anel3d(M, 'y', .30, s), a = new Molde(); a.add(loft([[-.012, an.a, an.b], [-.008, an.a + .010, an.b + .010], [.008, an.a + .012, an.b + .012], [.012, an.a + .002, an.b + .002]], { nu: 30, nv: 6, aberto: 1 }), ro, { p: [an.x, .300, an.z] }); prende(a, 'calf_' + l); }
    encolhe3d(M, .72, 1.035, .034); // saia rodada, com pregas
    const k = cinta3d(M, 1.045), g = loft([[-.300, .275, .255, k.z - .006], [-.285, .274, .254, k.z - .006], [-.19, .240, .222, k.z - .010], [-.10, k.a + .042, k.b + .052, k.z - .010], [-.03, k.a + .018, k.b + .024, k.z - .006], [.012, k.a + .008, k.b + .008, k.z]], { nu: QL > 0 ? 160 : 90, nv: QL > 0 ? 48 : 28, aberto: 1 }), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), f = 1 + .055 * clamp(-y / .25) * Math.abs(((a / TAU * 22) % 1 + 1) % 1 - .5) * 2; P.setXYZ(i, x * f, y, z * f); } g.computeVertexNormals();
    const m = new Molde(); m.add(g, rel3d(1.045, p => p.y < -.268 || Math.abs(p.y + .225) < .007 || p.y > -.012 ? ro : ((Math.atan2(p.x, p.z) / TAU * 22) % 1 + 1) % 1 < .16 ? b2 : br), { p: [0, 1.045, 0] }); prende(m, (X, Y) => { const q = suave(clamp((1.0 - Y) / .22)) * .62, s = suave(clamp((X + .12) / .24)); return [['pelvis', 1 - q], ['thigh_l', q * s], ['thigh_r', q * (1 - s)]]; });
    { const q = new Molde(); q.add(M.geos.sobrancelha, p => p.y < 1.674 ? T('#1a1012', .8) : T('#231a1a', .8)); prende(q, 'Head'); }
    // dois coques com anéis, cabelo puxado para cima e franja
    const h = new Molde(), { a, b, t } = medeCabeca(M), G = M.geos.raspado, I = G.index, Pr = G.attributes.position, A = v3(); let sd = 71; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; h.add(G, c[2]); const cq = s => v3(s * .080, t + .012, -.038), nM = QL > 0 ? 420 : 170;
    for (let i = 0; i < nM; i++) { A.fromBufferAttribute(Pr, I.getX(Math.floor(R() * I.count))); const s = Math.sign(A.x + (R() - .5) * .004) || 1, B = cq(s), pts = []; for (let j = 0; j <= 5; j++) { const p = A.clone().lerp(B, j / 5 * .9), n = p.clone().sub(v3(0, 1.67, -.018)), q = Math.hypot(n.x / (a + .006), n.y / (t - 1.67 + .006), n.z / (b + .006)); if (q < 1) p.copy(v3(0, 1.67, -.018)).addScaledVector(n, 1 / q); p.addScaledVector(n.normalize(), .002 + R() * .003); pts.push(p); } fio3d(h, pts, .0095 * (QL > 0 ? 1 : 1.5), c[R() < .25 ? 1 : R() < .3 ? 2 : 0]); }
    for (const s of [-1, 1]) { const B = cq(s), nB = QL > 0 ? 90 : 40; h.add(esfera(12), c[2], { p: [B.x, B.y + .016, B.z], s: .034 }); for (let i = 0; i < nB; i++) { const y = 1 - 2 * (i + .5) / nB, f = i * 2.4, r = Math.sqrt(1 - y * y), d = v3(Math.cos(f) * r, y, Math.sin(f) * r); h.add(mecha(B.clone().add(v3(0, .016, 0)).addScaledVector(d, .031), v3(-d.z, .1, d.x).multiplyScalar(s).addScaledVector(d, .30), .050, .0115, .25, null, 5), i % 7 === 0 ? ro : c[i % 2]); } h.add(toro(.2, 20), ro, { p: [B.x * .96, B.y - .010, B.z + .002], s: .031, r: [Math.PI / 2, s * -.6, 0] }); }
    for (let i = 0; i < (QL > 0 ? 34 : 16); i++) { const u = i / (QL > 0 ? 33 : 15) * 2 - 1, g2 = u * .82, sx = Math.sin(g2), cz = Math.cos(g2), fim = 1.692 + R() * .010 - .012 * Math.abs(u), pts = []; for (let j = 0; j <= 7; j++) { const y = lerp(t - .012, fim, Math.pow(j / 7, 1.15)), q = clamp((y - (t - .105)) / .106), r = Math.sqrt(Math.max(0, 1 - q * q)); pts.push(v3(sx * r * (a + .014), y, -.018 + cz * r * (b + .015 + (i % 2) * .003))); } fio3d(h, pts, .0125 * (QL > 0 ? 1 : 1.6), i % 9 === 4 ? ro : c[i % 3 === 0 ? 1 : 0]); }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const pts = []; for (let j = 0; j <= 7; j++) { const y = lerp(1.735, 1.520 + i * .012, j / 7); pts.push(v3(s * (a + .010 + i * .001 - .012 * Math.pow(j / 7, 2)), y, .034 - i * .011 + .010 * j / 7)); } fio3d(h, pts, .0085, i === 2 ? ro : c[0]); }
    prende(h, 'Head');
    const X = naCabeca3d(M); poe3d(prende, 'Head', X, q => { q.add(tuboMic(), mt); q.add(esfera(8), ro, { p: [.048, -.068, .098], s: .0095 }); for (const s of [-1, 1]) q.add(cil(14), ro, { p: [s * .083, -.012, -.006], s: [.018, .014, .022], r: [0, 0, Math.PI / 2] }); });
  }
};
const tuboMic = () => geo('mic3d', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(.086, -.014, .0), v3(.086, -.045, .040), v3(.070, -.063, .078), v3(.049, -.068, .098)]), 14, .0028, 6));
MODELO.hyneon = () => { if (!M3D.hyneon) return MODELO.hyneonAntiga(); const r = corpo3d(M3D.hyneon, HYNEON); r.mao3d = null; return r; };
// ===== Cientista e a forma Fera =====
MODELO.cientistaAntigo = MODELO.cientista;
const SEM_BRILHO = (q = .8) => (k, x, y) => TINTA_AD(k) || [q, 0, 0];
const CIENTISTA = {
  esc: .955, larg: .93, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .505 ? [.38, 0, .1] : y < .4 ? [.55, 0, 0] : [.85, 0, 0]),
  monta: (prende, M) => {
    const br = T('#f1f0ec', .85), b2 = T('#d3d5d4', .85), bo = T('#3a2a20', .5), so = T('#17120f', .85), mr = T('#3a2a1e', .5), me = T('#b9a06a', .3, .9), sb = T('#a8420f', .8), ve = T('#54e05a', .15, 0, 1.2), vd = T('#1f6b43', .4), lt = T('#8a6236', .35, .75), vi = T('#8dffba', .05, .2, .55), co = T('#26262a', .5);
    pes3d(M, prende, bo, so); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .395, .014, bo, .008); sino3d(M, prende, s, l, .475, .540, .046, .056, vd, vd); }
    const k = cinto3d(M, prende, .968, mr, me); casaco3d(M, prende, p => Math.abs(Math.atan2(p.x, p.z + .03)) < .80 && p.z > 0 ? b2 : br, { comp: .62, abre: .92 });
    { const t = new Molde(); for (let i = 0; i < 4; i++) { const a = (i < 2 ? -1 : 1) * (.42 + (i % 2) * .26); t.add(cil(10), i % 2 ? ve : T('#ffb13a', .15, 0, 1), { p: [Math.sin(a) * (k.a + .020), .962, k.z + Math.cos(a) * (k.b + .020)], s: [.0125, .062, .0125] }); t.add(cil(10), mr, { p: [Math.sin(a) * (k.a + .020), .996, k.z + Math.cos(a) * (k.b + .020)], s: [.010, .016, .010] }); } prende(t, 'pelvis'); }
    golaPe3d(prende, b2, 2.35, .062, 1.02);
    cabeca3d(M, prende, sb, m => { cabelo3d(M, m, { c1: T('#c4501d', .55), c2: T('#e2733a', .48), n: 430, topo: .082, lado: .040, larg: .0125, esp: .8, dir: [.35, .5, -.35], frente: .25, abre: .3, var: .85, queda: .4, sd: 17 }); });
    poe3d(prende, 'Head', naCabeca3d(M).multiply(M4().makeTranslation(0, .010, .010)), m => { m.add(toro(.10, 34), co, { p: [0, .062, -.012], s: [.094, .112, .085], r: [Math.PI / 2 - .22, 0, 0] }); for (const s of [-1, 1]) { m.add(cil(20), lt, { p: [s * .037, .082, .088], s: [.031, .030, .031], r: [Math.PI / 2 - .30, 0, 0] }); m.add(toro(.16, 22), T('#c99a5a', .25, .9), { p: [s * .037, .087, .103], s: .029, r: [-.30, 0, 0] }); m.add(cil(20), vi, { p: [s * .037, .087, .103], s: [.025, .008, .025], r: [Math.PI / 2 - .30, 0, 0] }); } m.add(caixa(), lt, { p: [0, .083, .092], s: [.018, .010, .012], r: [-.3, 0, 0] }); });
  }, caras: SO_CARA
};
const FERA = {
  esc: 1.57, larg: 1.38, ombro: 1.2, fecha: .55, golpes: GOLPES.slicer, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 2.2] : k === 'rosto' ? [.6, PELE_M, 0] : [.9, 0, 0],
  monta: (prende, M) => {
    const pe = T('#8a6a45', .75), un = T('#d8ffd2', .15, .2, .7), rv = T('#b8451a', .6), r2 = T('#7e2a0e', .65), r3 = T('#d9682e', .55), pl = [T('#5f361f', .95), T('#7a4a2c', .95), T('#93603c', .95)];
    pes3d(M, prende, pe, pe, 1.32); for (const [s, l] of LADOS) for (let i = -1; i < 2; i++) { const g = new Molde(); g.add(mecha(v3(xPe(M) * s + i * .034, .035, .165), v3(i * .15, .22, 1), .075, .016, 1.1), un); prende(g, 'ball_' + l); }
    garras3d(M, prende, un, .17, .015, .5);
    // pelos nos antebraços e nas canelas, juba nos ombros
    let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, dn = QL > 0 ? 1 : .5; for (const [s, l] of LADOS) { const p = M.WP[M.id['lowerarm_' + l]], m = new Molde(); for (let i = 0; i < 90 * dn; i++) { const x = p.x + s * (.02 + R() * .20), a = R() * TAU, r = .058; m.add(mecha(v3(x, p.y + Math.cos(a) * r, p.z + Math.sin(a) * r), v3(s, Math.cos(a) * .35, Math.sin(a) * .35), .07 + R() * .03, .013, .3, null, 4), pl[i % 3]); } prende(m, 'lowerarm_' + l);
      const c = new Molde(), an = anel3d(M, 'y', .30, s); for (let i = 0; i < 80 * dn; i++) { const a = R() * TAU, y = .16 + R() * .24; c.add(mecha(v3(an.x + Math.sin(a) * an.a * .92, y, an.z + Math.cos(a) * an.b * .92), v3(Math.sin(a) * .4, -1, Math.cos(a) * .4), .08 + R() * .03, .014, .3, null, 4), pl[i % 3]); } prende(c, 'calf_' + l); }
    const j = new Molde(); for (let i = 0; i < 150 * dn; i++) { const a = R() * TAU, q = R(), f = Math.max(0, Math.cos(a)); j.add(mecha(v3(Math.sin(a) * (.115 + q * .075), 1.535 - q * .055 - f * .03, -.045 + Math.cos(a) * (.095 + q * .035)), v3(Math.sin(a), -.15 - q * .5, Math.cos(a) * .9), .13 + R() * .05, .021, .5, null, 5), [r2, rv, rv, r3][i % 4]); } prende(j, 'spine_03');
    golaPe3d(prende, T('#dcdbd4', .9), 2.5, .030, 1.15);
    cabeca3d(M, prende, r2, m => { cabelo3d(M, m, { c1: rv, c2: r3, n: 520, topo: .15, lado: .13, larg: .018, esp: .6, dir: [0, .55, -.85], frente: -.35, var: .45, queda: .35, sd: 53 }); });
    poe3d(prende, 'Head', naCabeca3d(M), m => { const de = T('#f4efdd', .25); for (const s of [-1, 1]) { m.add(mecha(v3(s * .021, -.076, .095), v3(0, 1, .12), .034, .0065, 0, null, 5), de); m.add(mecha(v3(s * .011, -.060, .100), v3(0, -1, .05), .018, .005, 0, null, 4), de); m.add(mecha(v3(s * .078, -.03, -.005), v3(s * .8, .75, -.4), .10, .026, -.2, null, 6), PELE_FERA); } });
  }, caras: SO_CARA
};
const PELE_FERA = T('#8d7a5b', .7);
MODELO.cientista = fera => { const M = fera ? M3D.fera : M3D.cientista; if (!M) return MODELO.cientistaAntigo(fera); const r = corpo3d(M, fera ? FERA : CIENTISTA, 'rosto'); r.mao3d = null; if (!fera) trazProp(r, pecasDe('cientista', () => MODELO.cientistaAntigo()), 'frasco', 'hand_r', naMaoDe(M, 'r')); return r; };
// ===== Lang Chang =====
MODELO.langAntigo = MODELO.lang;
const LANG = {
  esc: 1.01, larg: 1.05, fecha: .8, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .64 ? PELE_R : y < .4 ? [.65, 0, 0] : [.82, 0, 0]),
  monta: (prende, M) => {
    const la = T('#cf681d', .82), l2 = T('#9c4511', .82), l3 = T('#b5551a', .85), ou = T('#e6b85a', .35, .7, .1), bo = T('#2a1b14', .6), so = T('#120c09', .85), mr = T('#4a2210', .6), ct = T('#3a1c0e', .3, .1), sb = T('#161213', .8);
    pes3d(M, prende, bo, so); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .392, .016, mr, .010); sino3d(M, prende, s, l, .440, .605, .062, .108, la, ou, 40); sino3d(M, prende, s, l, .450, .590, .050, .078, l2, l2, 30); }
    casaco3d(M, prende, p => p.y < -.655 || (Math.abs(Math.atan2(p.x, p.z + .03)) < .66 && p.z > 0) ? ou : Math.sin(Math.atan2(p.x, p.z + .03) * 14) > .8 ? l3 : la, { comp: .70, abre: .96, a0: 2.0 });
    const pn = new Molde(); pn.add(loft([[-.60, .085, .012, .150], [-.30, .075, .012, .135], [-.02, .062, .010, .118]], { nu: 26, nv: 12, pow: 4 }), rel3d(.975, p => Math.abs(p.x) > .054 || p.y < -.575 ? ou : l2), { p: [0, .975, -.02] }); prende(pn, (X, Y) => { const k = suave(clamp((.93 - Y) / .5)) * .5; return [['pelvis', 1 - k], ['thigh_l', k / 2], ['thigh_r', k / 2]]; }); // pano da frente
    const k = cinta3d(M, 1.0), t = new Molde(); t.add(loft([[-.038, k.a + .012, k.b + .012], [-.032, k.a + .036, k.b + .038], [.032, k.a + .030, k.b + .030], [.038, k.a + .008, k.b + .008]], { nu: 50, nv: 8, aberto: 1 }), rel3d(1, p => Math.abs(Math.abs(p.y) - .026) < .005 ? ou : mr), { p: [0, 1.0, k.z] }); t.add(cil(26), ou, { p: [0, 1.0, k.z + k.b + .036], s: [.034, .012, .034], r: [Math.PI / 2, 0, 0] }); t.add(cil(26), T('#ff9a2e', .2, 0, 1.4), { p: [0, 1.0, k.z + k.b + .042], s: [.019, .010, .019], r: [Math.PI / 2, 0, 0] }); prende(t, 'pelvis');
    gola3d(prende, l2, 1); // colar de contas
    const Pc = M.geos.corpo.attributes.position, c = new Molde(), n = 21; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2, x = Math.sin(a * 1.35) * .118, y = 1.475 - Math.cos(a * 1.35) * .130 - .012, q = Math.abs(a) > .98 ? 0 : 1; let z = -.2; for (let j = 0; j < Pc.count; j++) if (Math.abs(Pc.getY(j) - y) < .014 && Math.abs(Pc.getX(j) - x) < .014) z = Math.max(z, Pc.getZ(j)); if (q && z > -.1) c.add(esfera(12), i === 10 ? T('#ff9a2e', .2, 0, 1) : ct, { p: [x, y, z + .009], s: i === 10 ? .0165 : .0125 }); } prende(c, 'spine_03');
    cabeca3d(M, prende, sb, m => cabelo3d(M, m, { c1: T('#141214', .5), c2: T('#2b272b', .42), n: 430, topo: .058, lado: .026, larg: .0115, esp: .95, dir: [.15, .6, -.3], frente: .35, var: .4, queda: .05, sd: 61 }));
  }, caras: SO_CARA
};
MODELO.lang = () => { if (!M3D.lang) return MODELO.langAntigo(); const r = corpo3d(M3D.lang, LANG, 'rosto'); r.mao3d = null; return r; };
// ===== Viraka =====
MODELO.virakaAntigo = MODELO.viraka;
const VIRAKA = {
  esc: 1.02, larg: 1.12, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 1.6] : TINTA_AD(k) || (Math.abs(x) > .65 ? PELE_R : y > .95 && (Math.abs(x) > .10) ? [.42, .04, 0] : y < .42 ? [.4, 0, 0] : [.6, 0, 0]),
  monta: (prende, M) => {
    const bo = T('#121112', .4), so = T('#070707', .85), co = T('#5e3420', .45, .03), c2 = T('#4a2814', .5), me = T('#c8ccd4', .18, 1), sb = T('#0f0d0e', .8), ci = T('#26201e', .45);
    pes3d(M, prende, bo, so, 1.05); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .418, .014, bo, .010); for (const y of [.16, .28]) { const an = anel3d(M, 'y', y, s), m = new Molde(); m.add(caixa(), me, { p: [an.x + s * (an.a + .006), y, an.z], s: [.008, .026, .030] }); prende(m, 'calf_' + l); } }
    const k = cinto3d(M, prende, .968, ci, me); { const t = new Molde(), pt = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pt.push(v3(-(k.a + .012) * Math.sin(.35 + u * 1.2), .950 - Math.sin(u * Math.PI) * .085, k.z + (k.b + .018) * Math.cos(.35 + u * 1.2))); } t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), 40, .0042, 6), me); prende(t, (X, Y) => [['pelvis', .75], ['thigh_r', .25]]); }
    golaPe3d(prende, co, 2.45, .066, 1.06); // gola aberta com tachas nos ombros
    const o = new Molde(); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) o.add(cone(6), me, { p: [s * (.135 + i * .017), 1.522 - i * .006 - j * .003, -.085 + j * .034], s: [.0075, .024, .0075], r: [0, 0, -s * .3] }); prende(o, 'spine_03');
    cabeca3d(M, prende, sb, m => { cabelo3d(M, m, { c1: T('#121011', .45), c2: T('#2a2528', .38), n: 480, topo: .118, lado: .060, larg: .0135, esp: .42, dir: [.3, .5, -.55], frente: .40, abre: .4, var: .6, queda: .55, sd: 23 }); });
    poe3d(prende, 'Head', naCabeca3d(M), m => { for (const s of [-1, 1]) for (const [y, z] of [[-.020, -.006], [-.052, -.010], [-.063, -.004]]) m.add(toro(.13, 18), me, { p: [s * .084, y, z], s: y < -.04 ? .012 : .009, r: [0, Math.PI / 2, 0] }); });
  }, caras: SO_CARA
};
MODELO.viraka = () => {
  if (!M3D.viraka) return MODELO.virakaAntigo(); const M = M3D.viraka, r = corpo3d(M, VIRAKA, 'rosto'), v = pecasDe('viraka', () => MODELO.virakaAntigo()); r.mao3d = null;
  trazProp(r, v, 'guitarra', 'spine_03', M4().makeTranslation(.02, 1.09, -.055).multiply(M4().makeScale(.92, .92, .92))); trazProp(r, v, 'guitarraMao', 'spine_03', M4().makeTranslation(0, 1.04, .015).multiply(M4().makeScale(.92, .92, .92)));
  for (const [, l, L] of LADOS) trazProp(r, v, 'gosma' + L, 'hand_' + l, naMaoDe(M, l)); return r;
};
// ===== Felix =====
MODELO.felixAntigo = MODELO.felix;
const FELIX = {
  esc: .965, larg: .94, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .575 ? [.42, .03, 0] : Math.abs(x) > .2 ? [.62, 0, 0] : y < .41 ? [.42, 0, 0] : [.84, 0, 0]),
  monta: (prende, M) => {
    const bo = T('#141215', .42), so = T('#070707', .85), mr = T('#33211a', .5), me = T('#b98a34', .3, .9), ol = T('#4f552b', .85), sb = T('#b34f7c', .8);
    pes3d(M, prende, bo, so); for (const [s, l] of LADOS) cano3d(M, prende, s, l, .405, .014, bo, .009); const k = cinto3d(M, prende, .968, mr, me);
    { const t = new Molde(); for (const s of [-1, 1]) { t.add(caixa(), mr, { p: [s * (k.a + .012), .945, k.z + .010], s: [.030, .070, .060] }); t.add(caixa(), T('#4a3226', .5), { p: [s * (k.a + .020), .968, k.z + .010], s: [.024, .024, .064] }); } prende(t, 'pelvis'); }
    { const m = new Molde(), co = T('#33211a', .55); const Pc = M.geos.corpo.attributes.position, fr = (x, y, f) => { let z = f > 0 ? -9 : 9; for (let i = 0; i < Pc.count; i++) if (Math.abs(Pc.getY(i) - y) < .016 && Math.abs(Pc.getX(i) - x) < .016) z = f > 0 ? Math.max(z, Pc.getZ(i)) : Math.min(z, Pc.getZ(i)); return z; }; for (const f of [1, -1]) { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = lerp(-.125, .125, u), y = lerp(1.44, 1.03, u); p.push(v3(x, y, fr(x, y, f) + f * .006)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 30, .0135, 6); m.add(g, co); } prende(m, (X, Y) => ['spine_03', 'spine_01', clamp((Y - 1.02) / .3)]); } // bandoleira
    golaPe3d(prende, ol, 2.35, .050, 1.0);
    cabeca3d(M, prende, sb, m => { cabelo3d(M, m, { c1: T('#e578a8', .5), c2: T('#ffa9cb', .42), n: 450, topo: .092, lado: .042, larg: .0135, esp: .62, dir: [.22, .5, -.5], frente: .42, abre: .35, var: .55, queda: .5, sd: 91 }); });
  }, caras: SO_CARA
};
MODELO.felix = () => {
  if (!M3D.felix) return MODELO.felixAntigo(); const M = M3D.felix, r = corpo3d(M, FELIX, 'rosto'), v = pecasDe('felix', () => MODELO.felixAntigo()); r.mao3d = null;
  for (const [, l, L] of LADOS) trazProp(r, v, 'sabre' + L, 'hand_' + l, naMaoDe(M, l)); const aco = T('#d6dbe3', .14, 1), our = T('#b98a34', .3, .9);
  rabo3d(r, 10, .026, 1.18, T('#1f5fd6', .45), (m, s) => { m.add(cone(4), T('#123f9e', .4), { p: [0, s + .05, 0], s: [.055, .12, .02] }); m.add(mecha(v3(.0, s * .3, .03), v3(0, .25, 1), .6, .017, -.2, null, 8), aco); m.add(toro(.16, 14, 3.3), our, { p: [0, s * .3, .02], s: .045, r: [0, Math.PI / 2, 0] }); }, [0, .985, -.125], -1.9); return r;
};
// ===== Mega Fire: um corpo só e sete roupas, uma por elemento =====
MODELO.megafireAntigo = MODELO.megafire;
const CABELO_MF = { c1: T('#171516', .5), c2: T('#302b2d', .42), n: 440, topo: .100, lado: .046, larg: .0135, esp: .58, dir: [.28, .5, -.45], frente: .42, abre: .35, var: .55, queda: .35, sd: 13 }, PE_MF = 1.08;
const PES_MF = { fogo: ['#f0bc22', '#3a1a0c'], trovao: ['#2c2c30', '#0a0a0c'], solar: ['#e9e6df', '#ef7a1a'], planta: ['#26401f', '#1c1208'], gelo: ['#2f7fb0', '#cfe9f6'], vento: ['#e6ebf2', '#1b2f63'], terra: ['#3a281b', '#120c08'] };
const TINTA_MF = el => (k, x, y) => TINTA_AD(k) || (el === 'solar' && Math.abs(x) > .624 ? PELE_R : [el === 'gelo' ? .55 : .78, 0, el === 'trovao' || el === 'fogo' || el === 'terra' ? .35 : 0]);
function montaMF(el, cor = x => x, menina) { // cor: o Reverso usa as mesmas peças com as cores trocadas
  const Q = (c, ...a) => T(cor(c, a[2] || 0), ...a); return (prende, M) => {
    const [bo, so] = PES_MF[el], b1 = Q(bo, .5), cl = Q(CORES_EL[el], .45, .1, .6), GO = { fogo: '#d9541c', trovao: '#131316', solar: '#ef7a1a', planta: '#121a13', gelo: '#2f7fb0', vento: '#e6ebf2', terra: '#1c1613' }[el];
    pes3d(M, prende, b1, Q(so, .8), .98); for (const [s, l] of LADOS) cano3d(M, prende, s, l, { fogo: .345, trovao: .362, solar: .322, planta: .362, gelo: .385, vento: .362, terra: .372 }[el], .013, b1, .008);
    gola3d(prende, Q(GO, .75), el === 'trovao' || el === 'fogo' ? 1 : 0); relogio3d(M, prende, cl); const P = noPeito3d();
    if (el === 'trovao') poe3d(prende, 'spine_03', P.clone().multiply(M4().makeTranslation(0, -.05, .015)), m => { m.add(mecha(v3(.1, -.25, -.17), v3(-.12, 1, -.02), 1.15, .045, 0, v3(-.35, 0, 0), 9), Q('#c41016', .25, .3, .9)); m.add(caixa(), Q('#1c1c20', .4, .6), { p: [.02, .10, -.150], s: [.10, .26, .03], r: [0, 0, .35] }); });
    if (el === 'vento') { poe3d(prende, 'neck_01', M4().makeTranslation(0, 1.522, -.040), m => { m.add(toro(.34, 26), Q('#e6ebf2', .9), { s: [.096, .090, .10], r: [Math.PI / 2 - .2, 0, 0] }); m.add(toro(.34, 26), Q('#cfd8e6', .9), { p: [0, -.022, .004], s: [.102, .096, .09], r: [Math.PI / 2 - .1, .12, 0] }); }); }
    if (el === 'planta') { const m = new Molde(); for (let i = 0; i < 13; i++) { const a = lerp(-2.7, 2.7, i / 12); m.add(mecha(v3(Math.sin(a) * .100, 1.525, -.045 + Math.cos(a) * .088), v3(Math.sin(a), .62, Math.cos(a)), .105, .027, .55, null, 6), Q(i % 2 ? '#58b03a' : '#3f8f2c', .65)); } prende(m, 'spine_03'); }
    if (el === 'solar') { // boné branco e laranja
      poe3d(prende, 'Head', naCabeca3d(M), m => { m.add(new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI * .47), Q('#eeebe4', .75), { p: [0, .040, -.020], s: [.104, .122, .129], r: [-.12, 0, 0] }); m.add(loft([[-.006, .106, .131], [.012, .106, .131]], { nu: 40, nv: 2, aberto: 1 }), Q('#ef7a1a', .6), { p: [0, .046, -.020], r: [-.12, 0, 0] }); m.add(cil(28), Q('#eeebe4', .7), { p: [0, .062, .096], s: [.076, .008, .076], r: [.16, 0, 0] }); for (const x of [-.040, 0, .040]) m.add(caixa(), Q('#ef7a1a', .4, 0, .6), { p: [x, .068, .114], s: [.011, .005, .070], r: [.16, x * 4, 0] }); m.add(esfera(8), Q('#ef7a1a', .5), { p: [0, .163, -.034], s: [.012, .006, .012] }); }); }
    if (el === 'gelo') { poe3d(prende, () => ['Head', 'neck_01', .7], naCabeca3d(M), m => { m.add(loft([[-.150, .100, .100, -.035], [-.09, .108, .118, -.036], [0, .112, .128, -.034], [.08, .104, .124, -.034], [.135, .070, .085, -.045], [.155, .012, .016, -.055]], { a0: 2.42, a1: 7.0, aberto: 1, nu: 44, nv: 18 }), Q('#cfe4ef', .85)); m.add(loft([[-.150, .102, .102, -.032], [-.09, .111, .121, -.033], [0, .115, .131, -.031], [.08, .107, .127, -.031], [.135, .073, .088, -.042]], { a0: 2.36, a1: 2.56, aberto: 1, nu: 5, nv: 14 }), Q('#7fdcff', .3, 0, .6)); m.add(loft([[-.150, .102, .102, -.032], [-.09, .111, .121, -.033], [0, .115, .131, -.031], [.08, .107, .127, -.031], [.135, .073, .088, -.042]], { a0: 6.86, a1: 7.06, aberto: 1, nu: 5, nv: 14 }), Q('#7fdcff', .3, 0, .6)); }); }
    for (const [s, l] of LADOS) {
      if (el === 'terra') { const pd = p => Math.abs(Math.sin(p.y * 40 + p.x * 60)) < .16 ? Q('#ffb14a', .5, 0, 1.2) : Q('#6f6258', .95), ro = geo('ro3', () => new THREE.DodecahedronGeometry(1, 1)); poe3d(prende, 'lowerarm_' + l, noOsso3d(M, 'lowerarm_' + l), m => { for (const [y, e] of [[-.07, .066], [-.14, .076], [-.205, .080]]) m.add(ro, pd, { p: [0, y, 0], s: e, r: [y * 9, 1, 0] }); }); poe3d(prende, 'hand_' + l, naMaoDe(M, l), m => { m.add(ro, pd, { p: [0, -.335, 0], s: [.082, .090, .088], r: [.4, 1, 0] }); }); poe3d(prende, 'upperarm_' + l, noOsso3d(M, 'upperarm_' + l), m => { m.add(ro, Q('#6f6258', .95), { p: [s * .034, -.010, 0], s: [.055, .088, .088] }); m.add(ro, Q('#5c5049', .95), { p: [s * .062, .015, .03], s: [.040, .045, .045], r: [1, 0, 0] }); }); }
      if (el === 'gelo') poe3d(prende, 'clavicle_' + l, M4().makeTranslation(s * .165, 1.500, -.065), m => { for (let i = 0; i < 6; i++) m.add(cone(5), Q('#bdf0ff', .08, .1, .45), { p: [s * (.0 + i * .006), .028, -.045 + i * .019], s: [.015, .10 + (i % 2) * .06, .015], r: [(i - 2.5) * .10, 0, -s * (.35 + i * .10)] }); });
      if (el === 'planta') poe3d(prende, 'lowerarm_' + l, noOsso3d(M, 'lowerarm_' + l), m => { for (let i = 0; i < 6; i++) { const a = i * 2.4; m.add(mecha(v3(Math.cos(a) * .040, -.04 - i * .030, Math.sin(a) * .040), v3(Math.cos(a), .5, Math.sin(a)), .070, .017, .3), Q('#4e9e34', .7)); } });
      if (el === 'fogo') poe3d(prende, 'upperarm_' + l, noOsso3d(M, 'upperarm_' + l), m => { for (let i = 0; i < 5; i++) m.add(mecha(v3(s * .040, .000 - i * .004, -.040 + i * .020), v3(s * .55, .9, (i - 2) * .12), .085 + (i % 2) * .03, .017, -.3, null, 6), Q(i % 2 ? '#ffb52e' : '#ff6a14', .5, 0, 1)); });
    }
    const rev = cor !== montaMF.igual, cb = Object.assign({}, CABELO_MF, rev ? { c1: T('#0c0b0e', .5), c2: T('#24222a', .42), topo: .125, esp: .70, queda: .12, dir: [.25, .55, -.4] } : 0); if (el === 'solar') Object.assign(cb, { topo: .008, lado: .034, frente: .6, var: .2 }); if (el === 'gelo') Object.assign(cb, { topo: .050, lado: .020, frente: .75 });
    if (menina) { menina(prende, M, el); return; }
    cabeca3d(M, prende, T(rev ? '#e9e7e2' : '#141112', .8), m => cabelo3d(M, m, cb));
    if (el === 'trovao' && !rev) poe3d(prende, 'Head', naCabeca3d(M), m => { for (let i = 0; i < 4; i++) { const y = .030 - i * .016, x = .038 + (i % 2 ? .006 : 0); m.add(caixa(), T('#d3131b', .5, 0, .7), { p: [x, y < .02 && y > -.02 ? y - .030 : y + .006, .0860 - Math.max(0, .01 - y) * .10], s: [.0045, .017, .003], r: [0, .35, i % 2 ? .5 : -.5] }); } });
  };
}
montaMF.igual = x => x;
const MF3D = {}, corpoMF = (id, el, cor, tinta) => MF3D[id] || (MF3D[id] = { esc: .915, larg: el === 'terra' ? 1.12 : .92, tinta: tinta || TINTA_MF(el), monta: montaMF(el, cor), caras: SO_CARA });
function pecasMF(r, el, v) { // armas de cada elemento
  const M = r.m3d; r.mao3d = null; for (const [, l, L] of LADOS) trazProp(r, v, 'argola' + L, 'hand_' + l, naMaoDe(M, l)); trazProp(r, v, 'argolas', 'spine_03', M4());
  for (const n of ['esfera', 'espada', 'espadaT', 'martelo']) trazProp(r, v, n, 'hand_r', naMaoDe(M, 'r')); trazProp(r, v, 'arcoS', 'hand_l', naMaoDe(M, 'l')); trazProp(r, v, 'arco', 'hand_l', naMaoDe(M, 'l').multiply(M4().makeTranslation(0, .19, 0))); // a mão segura o meio do arco trazProp(r, v, 'cachecol', 'spine_03', noPeito3d(1.10)); trazProp(r, v, 'asas', 'spine_03', noPeito3d(1.05));
  if (v.prancha) { const p = new THREE.Mesh(v.prancha.geometry, r.mat); p.position.y = -.03; p.castShadow = true; r.g.add(p); r.prop.prancha = p; } return r;
}
MODELO.megafire = (el = 'fogo', muda) => { const id = 'megafire-' + el; if (muda || !M3D[id]) return MODELO.megafireAntigo(el, muda); return pecasMF(corpo3d(M3D[id], corpoMF(id, el, montaMF.igual), 'rosto'), el, pecasDe(id, () => MODELO.megafireAntigo(el))); };
// ===== Mega Fire Reverso =====
MODELO.reversoAntigo = MODELO.reverso;
const REVERSO = {
  esc: .915, larg: .92, tinta: k => k === 'olhos' ? [.2, 0, .5] : k === 'rosto' ? PELE_R : [.75, 0, 0],
  monta: (prende, M) => { const b = T('#f1efe9', .55), so = T('#0f3f1e', .8); pes3d(M, prende, b, so, .98); for (const [s, l] of LADOS) cano3d(M, prende, s, l, .362, .013, b, .008); gola3d(prende, T('#175c2c', .8), 1); relogio3d(M, prende, T('#38e05c', .4, .1, 1), T('#e9e7e2', .35, .3)); cabeca3d(M, prende, T('#e9e7e2', .7), m => cabelo3d(M, m, Object.assign({}, CABELO_MF, { c1: T('#e9e7e0', .55), c2: T('#ffffff', .48), topo: .130, lado: .058, esp: .70, queda: .12, dir: [.25, .55, -.4], sd: 19 }))); }, caras: SO_CARA
};
MODELO.reverso = el => {
  const id = el ? 'reverso-' + el : 'reverso'; if (!M3D[id]) return MODELO.reversoAntigo(el); if (!el) { const r = corpo3d(M3D.reverso, REVERSO, 'rosto'); r.mao3d = null; return r; }
  const tr = trocaRev(el), t0 = TINTA_MF(el); return pecasMF(corpo3d(M3D[id], corpoMF(id, el, (c, e) => tr(c, e), k => k === 'olhos' ? [.2, 0, .5] : k === 'rosto' ? PELE_R : [.7, 0, .1]), 'rosto'), el, pecasDe(id, () => MODELO.reversoAntigo(el)));
};
// ===== Clock Clock: traje e capacete de pantera, em preto e verde =====
MODELO.clockAntigo = MODELO.clock;
const CLOCK = {
  esc: 1.03, larg: 1.12, golpes: GOLPES.shurick, fecha: .38, tinta: () => [.44, .15, 1.0],
  monta: (prende, M) => {
    const bo = T('#0e0f12', .4, .2), so = T('#050506', .8), vd = T('#1c8a35', .45), ga = T('#3fe06a', .2, .3, .8), pr = T('#141518', .8), p2 = T('#1b1d21', .85), v2 = T('#17702c', .8);
    pes3d(M, prende, bo, so, 1.06); garras3d(M, prende, ga, .080, .0115, .6); for (const [s, l] of LADOS) cano3d(M, prende, s, l, .328, .012, bo, .008);
    const k = cinta3d(M, .955), m = new Molde(), n = QL > 0 ? 34 : 18; for (let i = 0; i < n; i++) { const a = i / n * TAU, f = Math.cos(a) > .5 ? .75 : 1; for (let j = 0; j < 2; j++) m.add(mecha(v3(Math.sin(a + j * .09) * (k.a + .004), .958, k.z + Math.cos(a + j * .09) * (k.b + .004)), v3(Math.sin(a) * .34, -1, Math.cos(a) * .34), (.19 + (i * 7 % 5) * .022 - j * .05) * f, .036, .25, null, 7), j ? p2 : i % 4 === 0 ? v2 : pr); } prende(m, pesoSaia); // tiras de pelo
    const t = new Molde(); t.add(loft([[-.020, k.a + .004, k.b + .004], [-.015, k.a + .014, k.b + .014], [.015, k.a + .014, k.b + .014], [.020, k.a + .004, k.b + .004]], { nu: 48, nv: 6, aberto: 1 }), T('#2a2c31', .45, .4), { p: [0, .965, k.z] }); t.add(cil(24), vd, { p: [0, .965, k.z + k.b + .016], s: [.026, .012, .026], r: [Math.PI / 2, 0, 0] }); t.add(cil(24), T('#38e05c', .3, 0, 1.6), { p: [0, .965, k.z + k.b + .023], s: [.015, .006, .015], r: [Math.PI / 2, 0, 0] }); prende(t, 'pelvis');
  },
  caras: {
    mascara: (prende, M) => {
      const P = M.geos.mascara.attributes.position, fr = (x, y) => { let z = -9, d = 9; for (let i = 0; i < P.count; i++) { if (P.getZ(i) < 0) continue; const q = Math.hypot(P.getX(i) - x, P.getY(i) - y); if (q < d) { d = q; z = P.getZ(i); } } return z; }, m = new Molde(), lz = T('#3dff66', .3, 0, 2.6), pr = T('#141519', .4, .3), de = T('#0a0b0d', .6);
      for (const s of [-1, 1]) { const L = [], p = [], I = []; for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(.014, .062, k), c = lerp(1.672, 1.702, k), h = .013 * Math.pow(Math.sin(Math.PI * Math.min(1, k * .93 + .05)), .7); L.push([x * s, c - h * .8, c + h]); } if (s < 0) L.reverse(); L.forEach(([x, a, b]) => { for (const y of [a, (a + b) / 2, b]) p.push(x, y, fr(x, y) + .004); }); for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); m.add(g, lz);
        m.add(mecha(v3(s * .052, 1.788, -.012), v3(s * .30, 1, -.05), .072, .034, 0, null, 7), pr); m.add(mecha(v3(s * .052, 1.790, .000), v3(s * .30, 1, -.02), .050, .020, 0, null, 6), de); for (let i = 0; i < 3; i++) m.add(mecha(v3(s * .030, 1.618 - i * .008, fr(.030, 1.618 - i * .008)), v3(s * 1, .08 - i * .12, .15), .052, .0022, .1, null, 4), T('#38e05c', .4, 0, .9)); }
      m.add(esfera(12), T('#2b2b31', .3, .7), { p: [0, 1.632, fr(0, 1.632) + .003], s: [.013, .009, .009] }); prende(m, 'Head');
    }
  }
};
MODELO.clock = () => { if (!M3D.clock) return MODELO.clockAntigo(); const r = corpo3d(M3D.clock, CLOCK, 'mascara'); r.mao3d = null; return r; };
// ===== Light Blade =====
MODELO.lightbladeAntigo = MODELO.lightblade;
const LIGHTB = {
  esc: .97, larg: 1.02, ombro: 1.03, fecha: 1.05, golpes: GOLPES.garraveloz, tinta: k => TINTA_AD(k) || [.86, 0, 0],
  monta: (prende, M) => {
    const pr = T('#131315', .45), so = T('#060607', .8), br = T('#dcd8cf', .85), cz = T('#8d9096', .85), fx = T('#9a9da4', .85), sb = T('#a8480f', .7), penas = QL > 0 ? 1 : .6;
    pes3d(M, prende, pr, so, .98); golaPe3d(prende, br, 2.6, .030, 1.12);
    for (const [s, l] of LADOS) { const f = 'bE', X = noOsso3d(M, 'lowerarm_' + l).multiply(M4().makeTranslation(0, .015, 0)), G = l === 'l' ? 'E' : 'D'; poe3d(prende, 'hand_' + l, naMaoDe(M, l).multiply(M4().makeTranslation(0, -.33, 0)).multiply(M4().makeScale(1.05, 1.05, 1.05)).multiply(M4().makeTranslation(0, .33, 0)), m => maoFenix({ ['b' + G]: m }, G));
      poe3d(prende, 'lowerarm_' + l, X, m => { const n = Math.round(16 * penas); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU, o = v3(Math.cos(a) * .046, -.015 - j * .06, Math.sin(a) * .048); poePena(m, o, v3(Math.cos(a) * .40, -1, Math.sin(a) * .40), v3(Math.cos(a), 0, Math.sin(a)), .100 + (i % 3) * .020, .020, t => t > .6 ? cz : br, 0, 4); } });
      const an = anel3d(M, 'y', .375, s), c = new Molde(), n = Math.round(18 * penas); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU; poePena(c, v3(an.x + Math.sin(a) * an.a * .97, .400 - j * .045, an.z + Math.cos(a) * an.b * .97), v3(Math.sin(a) * .32, -1, Math.cos(a) * .32), v3(Math.sin(a), 0, Math.cos(a)), .100 + (i % 2) * .030, .022, t => t > .7 ? cz : br, 0, 4); } prende(c, 'calf_' + l); }
    encolhe3d(M, .72, .99, .016); const k = cinta3d(M, .95), m = new Molde(), n = Math.round(26 * penas); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU; poePena(m, v3(Math.sin(a) * (k.a + .004), .955 - j * .03, k.z + Math.cos(a) * (k.b + .004)), v3(Math.sin(a) * .30, -1, Math.cos(a) * .26), v3(Math.sin(a), 0, Math.cos(a)), .13 + (i % 3) * .030 + (1 - j) * .03, .036, t => t > .7 ? cz : br, 0, 4); } prende(m, pesoSaia);
    const t = new Molde(); t.add(loft([[-.030, k.a + .004, k.b + .004], [-.024, k.a + .015, k.b + .015], [.024, k.a + .015, k.b + .015], [.030, k.a + .004, k.b + .004]], { nu: 48, nv: 8, aberto: 1 }), rel3d(.968, p => Math.abs(((p.y + .03) % .015) - .0075) < .0020 ? cz : fx), { p: [0, .968, k.z] }); prende(t, 'pelvis');
    cabeca3d(M, prende, sb, m => cabelo3d(M, m, Object.assign({}, CABELO_MF, { c1: T('#e8761c', .5), c2: T('#ffa552', .42), sd: 13 })));
    poe3d(prende, 'Head', naCabeca3d(M), m => { const L = T('#ffb04a', .3, 0, 1.6); for (let i = 0; i < 4; i++) m.add(caixa(), L, { p: [.050 + (i % 2) * .0035, -.020 - i * .0095, .0640 - i * .0030], s: [.0030, .0115, .0030], r: [0, .7, i % 2 ? .55 : -.55] }); });
  }, caras: SO_CARA
};
MODELO.lightblade = () => { if (!M3D.lightblade) return MODELO.lightbladeAntigo(); const r = corpo3d(M3D.lightblade, LIGHTB, 'rosto'); r.mao3d = null; r.asas = 0; return r; };

// ===== Vilões =====
MODELO.nealAntigo = MODELO.neal;
const NEAL = {
  esc: 1.16, larg: 1, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 1.2] : TINTA_AD(k) || [.42, .03, 0],
  monta: (prende, M) => {
    const rx = T('#6a1fb0', .4, .1, .25), r2 = T('#2c0b50', .7), rl = T('#b06cff', .3, 0, 1.4), br = T('#e6e2e8', .5), pr = T('#2a1140', .5);
    pes3d(M, prende, rx, r2, 1.02); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .262, .012, br, .008); const an = anel3d(M, 'y', .18, s), m = new Molde(); m.add(tubo([[an.x + s * (an.a + .002), .20, an.z - .01, .010, .022], [an.x + s * (an.a + .035), .27, an.z - .07, .006, .014], [an.x + s * (an.a + .055), .34, an.z - .13, .001, .002]], 10, 10), rl); prende(m, 'calf_' + l); sino3d(M, prende, s, l, .545, .585, .042, .050, rx, rl); } // asinhas nas botas
    gola3d(prende, br, 1); const t = new Molde(), k = cinta3d(M, .968); t.add(loft([[-.018, k.a + .002, k.b + .002], [-.013, k.a + .009, k.b + .009], [.013, k.a + .009, k.b + .009], [.018, k.a + .002, k.b + .002]], { nu: 48, nv: 6, aberto: 1 }), rx, { p: [0, .968, k.z] }); prende(t, 'pelvis');
    cabeca3d(M, prende, T('#54208a', .7), m => { cabelo3d(M, m, { c1: T('#6c22b5', .5), c2: T('#9a45ee', .42, 0, .15), n: 520, topo: .046, lado: .026, larg: .0105, esp: .55, dir: [0, .45, -.75], frente: -.30, var: .30, queda: .25, sd: 27 }); });
    poe3d(prende, 'Head', naCabeca3d(M), m => { for (const s of [-1, 1]) m.add(cil(16), pr, { p: [s * .082, -.012, -.006], s: [.020, .012, .024], r: [0, 0, Math.PI / 2] }), m.add(cil(16), rl, { p: [s * .089, -.012, -.006], s: [.009, .006, .011], r: [0, 0, Math.PI / 2] }); });
  }, caras: SO_CARA
};
MODELO.neal = () => { if (!M3D.neal) return MODELO.nealAntigo(); const r = corpo3d(M3D.neal, NEAL, 'rosto'); r.mao3d = null; return r; };
MODELO.zuckieAntigo = MODELO.zuckie;
const ZUCKIE = {
  esc: 1.30, larg: 1.28, ombro: 1.15, fecha: .42, golpes: GOLPES.slicer, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 1.4] : TINTA_AD(k) || [.58, 0, 0],
  monta: (prende, M) => {
    const bo = T('#8a3f0a', .6), g = T('#1d1a18', .2, .2), cz = T('#8d8c8a', .5), c2 = T('#55545a', .55), rx = T('#7426bd', .5), r2 = T('#a050f0', .42, 0, .25), de = T('#f4efdd', .25), pr = T('#5a2806', .5);
    pes3d(M, prende, bo, g, 1.22); for (const [s, l] of LADOS) { for (let i = -1; i < 2; i++) { const q = new Molde(); q.add(mecha(v3(xPe(M) * s + i * .034, .034, .155), v3(i * .22, .20, 1), .11, .018, 1.0), g); prende(q, 'ball_' + l); } cano3d(M, prende, s, l, .165, .012, pr, .010); sino3d(M, prende, s, l, .575, .625, .058, .066, pr, pr); poe3d(prende, 'upperarm_' + l, noOsso3d(M, 'upperarm_' + l), m => { for (let i = 0; i < 3; i++) m.add(mecha(v3(s * .052, -.010 - i * .045, -.012), v3(s * 1, .45, -.35), .095 - i * .016, .023, .3, null, 6), i % 2 ? c2 : cz); }); }
    garras3d(M, prende, g, .205, .0175, .5); const P = M.geos.corpo.attributes.position, tras = y => { let z = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < .02 && Math.abs(P.getY(i) - y) < .015) z = Math.min(z, P.getZ(i)); return z; }, b = new Molde(); for (let i = 0; i < 9; i++) { const y = 1.02 + i * .056; b.add(mecha(v3(0, y, tras(y) + .012), v3(0, .55, -1), .080 + Math.sin(i / 8 * Math.PI) * .055, .026, .5, null, 6), i % 2 ? c2 : cz); } prende(b, (X, Y) => ['spine_03', 'spine_01', clamp((Y - 1.02) / .3)]); gola3d(prende, bo, 0);
    cabeca3d(M, prende, T('#3a1a5a', .7), m => { cabelo3d(M, m, { c1: rx, c2: r2, n: 480, topo: .155, lado: .080, larg: .0165, esp: .65, dir: [0, .75, -.65], frente: -.20, var: .35, queda: .15, sd: 77 }); });
    poe3d(prende, 'Head', naCabeca3d(M), m => { const t = T('#8a35cf', .35, 0, .15); for (const s of [-1, 1]) { m.add(mecha(v3(s * .006, -.118, .088), v3(s * .30, -1, .30), .075, .010, .2, null, 6), t); m.add(mecha(v3(s * .020, -.058, .099), v3(0, -1, .10), .028, .0056, 0, null, 5), de); m.add(mecha(v3(s * .010, -.058, .102), v3(0, -1, .10), .016, .0045, 0, null, 4), de); m.add(mecha(v3(s * .078, -.012, -.010), v3(s * .9, .65, -.45), .105, .024, -.2, null, 6), PELE_ZUCKIE); } m.add(mecha(v3(0, -.120, .090), v3(0, -1, .25), .060, .012, .1, null, 6), t); });
  }, caras: SO_CARA
};
const PELE_ZUCKIE = T('#d9d4cc', .55);
MODELO.zuckie = () => { if (!M3D.zuckie) return MODELO.zuckieAntigo(); const r = corpo3d(M3D.zuckie, ZUCKIE, 'rosto'); r.mao3d = null; rabo3d(r, 11, .100, 1.75, escama('#8d8c8a', '#4d4c4c'), (m, s) => { m.add(mecha(v3(0, s * .8, 0), v3(0, 1, 0), .16, .030, 0, null, 6), T('#1d1a18', .25, .2)); }, [0, .960, -.120], -2.05); return r; };
MODELO.arautoAntigo = MODELO.arauto;
const ARAUTO = {
  esc: 1.26, larg: 1.32, ombro: 1.12, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 1.3] : TINTA_AD(k) || (Math.abs(x) > .57 ? [.45, .05, .3] : y > .95 && Math.abs(x) < .2 ? [.5, .3, 0] : y < .42 ? [.4, .15, 0] : [.62, .1, 0]),
  monta: (prende, M) => {
    const bo = T('#17171a', .4, .2), so = T('#060606', .85), ou = T('#e0a92a', .25, 1), ci = T('#1c1c1f', .45, .3), ac = T('#3c3e44', .42, .7), pr = T('#121214', .35, .7), rl = T('#9a45ee', .3, 0, 1.6), mr = T('#6b3a20', .5), fz = T('#0c0c0e', .6), rx = T('#6d2fa8', .5, 0, .3);
    pes3d(M, prende, bo, so, 1.18); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .415, .018, bo, .012); sino3d(M, prende, s, l, .545, .600, .058, .068, rx, rl); }
    const k = cinto3d(M, prende, .970, ci, ou, .028), t = new Molde(); for (let i = 0; i < 11; i++) { const a = lerp(-1.35, 1.35, i / 10); if (Math.abs(a) < .22) continue; t.add(loft([[-.045, .0125, .0125], [.016, .0125, .0125], [.040, .003, .003]], { nu: 12, nv: 6 }), ou, { p: [Math.sin(a) * (k.a + .022), .975, k.z + Math.cos(a) * (k.b + .022)] }); } for (const s of [-1, 1]) t.add(caixa(), mr, { p: [s * (k.a + .030), .915, k.z], s: [.045, .11, .09] }); prende(t, 'pelvis');
    golaPe3d(prende, T('#3f4148', .5, .4), 2.3, .058, 1.10);
    for (const s of [-1, 1]) poe3d(prende, 'spine_03', M4().makeTranslation(s * .305, 1.640, -.070).multiply(M4().makeScale(.95, .95, .95)), m => { m.add(caixa(), ac, { s: [.21, .19, .30] }); m.add(caixa(), pr, { p: [0, 0, .140], s: [.225, .205, .035] }); m.add(caixa(), pr, { p: [0, .100, -.02], s: [.10, .018, .22] }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { m.add(cil(12), (i + j) % 3 ? fz : rl, { p: [(i - 1.5) * .047, (j - 1.5) * .043, .160], s: [.0185, .012, .0185], r: [Math.PI / 2, 0, 0] }); m.add(toro(.14, 14), ac, { p: [(i - 1.5) * .047, (j - 1.5) * .043, .163], s: .0195 }); } m.add(caixa(), pr, { p: [-s * .085, -.115, 0], s: [.09, .07, .10] }); });
    poe3d(prende, 'spine_03', M4().makeTranslation(0, 1.26, -.225), m => { m.add(caixa(), mr, { p: [.02, -.12, 0], s: [.055, .36, .045], r: [0, 0, .6] }); m.add(caixa(), pr, { p: [-.10, .07, 0], s: [.050, .34, .055], r: [0, 0, .6] }); m.add(cil(12), pr, { p: [-.265, .315, 0], s: [.013, .30, .013], r: [0, 0, .6] }); m.add(cil(12), pr, { p: [-.08, .10, -.045], s: [.018, .20, .018], r: [0, 0, .6] }); });
    cabeca3d(M, prende, T('#161214', .8), m => { cabelo3d(M, m, { c1: T('#17131a', .5), c2: T('#7b2bd0', .42, 0, .45), n: 460, topo: .092, lado: .044, larg: .0135, esp: .52, dir: [-.30, .40, -.65], frente: .20, var: .55, queda: .4, sd: 67 }); });
  }, caras: SO_CARA
};
MODELO.arauto = () => { if (!M3D.arauto) return MODELO.arautoAntigo(); const M = M3D.arauto, r = corpo3d(M, ARAUTO, 'rosto'), v = pecasDe('arauto', () => MODELO.arautoAntigo()); r.mao3d = null; for (const [, l, L] of LADOS) trazProp(r, v, 'arma' + L, 'hand_' + l, naMaoDe(M, l)); return r; };
MODELO.espectroAntigo = MODELO.espectro;
const ESPECTRO = {
  esc: 1.24, larg: 1.06, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 1.4] : TINTA_AD(k) || [.34, .3, 1.1],
  monta: (prende, M) => {
    const bo = T('#5b22a0', .35, .3, .4), so = T('#14071f', .7), rx = T('#7a2fd0', .3, .2, 1.2), pt = T('#27272f', .25, .7), p2 = T('#3a3a45', .28, .8), lz = T('#a765ff', .3, 0, 1.8), pr = T('#14141a', .3, .4);
    pes3d(M, prende, bo, so, 1.05); gola3d(prende, pr, 1); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .272, .012, pt, .010);
      // escudo comprido em cada antebraço, com fio de luz
      poe3d(prende, 'lowerarm_' + l, noOsso3d(M, 'lowerarm_' + l).multiply(M4().makeTranslation(s * .058, .02, 0)), m => { m.add(loft([[-.66, .004, .004], [-.56, .015, .050], [-.32, .022, .165], [-.12, .022, .140], [.05, .014, .045]], { nu: 26, nv: 34, pow: 1.35 }), p => p.y < -.52 || Math.abs(p.z) > lerp(.055, .140, clamp((p.y + .62) / .3)) * (p.y > -.12 ? .85 : 1) ? rx : Math.abs(p.z) < .007 ? lz : Math.abs(((p.y + 1) * 9) % 1 - .5) < .05 ? p2 : pt); });
      poe3d(prende, 'upperarm_' + l, noOsso3d(M, 'upperarm_' + l), m => { m.add(loft([[-.100, .070, .082], [-.02, .078, .090], [.030, .060, .072], [.052, .022, .026]], { nu: 26, nv: 14, tampa: 'cima' }), p => p.y < -.085 ? lz : pt, { p: [s * .022, 0, 0] }); }); }
    const k = cinta3d(M, .955), t = new Molde(); t.add(loft([[-.020, k.a + .001, k.b + .001], [-.014, k.a + .010, k.b + .010], [.014, k.a + .010, k.b + .010], [.020, k.a + .001, k.b + .001]], { nu: 48, nv: 6, aberto: 1 }), pt, { p: [0, .955, k.z] }); t.add(geo('oct', () => new THREE.OctahedronGeometry(1, 0)), lz, { p: [0, .955, k.z + k.b + .012], s: [.024, .020, .010] }); prende(t, 'pelvis');
    cabeca3d(M, prende, T('#4c1d80', .7), m => { cabelo3d(M, m, { c1: T('#5f24a6', .5), c2: T('#9a4df0', .42, 0, .3), n: 470, topo: .100, lado: .050, larg: .0135, esp: .5, dir: [.30, .40, -.75], frente: .30, var: .45, queda: .3, sd: 83 }); });
  }, caras: SO_CARA
};
MODELO.espectro = () => { if (!M3D.espectro) return MODELO.espectroAntigo(); const r = corpo3d(M3D.espectro, ESPECTRO, 'rosto'); r.mao3d = null; return r; };
MODELO.voidAntigo = MODELO.void;
const VOID = {
  esc: 1.28, larg: 1.14, ombro: 1.1, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, 2.4] : TINTA_AD(k) || [.42, .25, 1.1],
  monta: (prende, M) => {
    const bo = T('#1c1a22', .35, .4), so = T('#07060a', .8), rx = T('#8b2df5', .3, .1, 1.5), ce = T('#2e2d36', .4, .5), c2 = T('#3c3b48', .38, .55), mt = T('#1a1722', .85), m2 = T('#241f31', .85), ci = T('#5a1c9e', .4, .4, .4);
    pes3d(M, prende, bo, so, 1.08); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .425, .016, ce, .012); sino3d(M, prende, s, l, .540, .600, .050, .064, ce, rx);
      poe3d(prende, 'upperarm_' + l, noOsso3d(M, 'upperarm_' + l), m => { for (let i = 0; i < 3; i++) m.add(loft([[-.070, .084 - i * .005, .096 - i * .005], [-.02, .086 - i * .005, .098 - i * .005], [.030, .064, .074], [.050, .022, .026]], { nu: 30, nv: 12, tampa: 'cima' }), rel3d(.012 - i * .044, p => p.y < -.060 ? rx : i % 2 ? c2 : ce), { p: [s * (.024 + i * .002), .012 - i * .044, 0] }); m.add(mecha(v3(s * .085, .020, 0), v3(s * .75, 1, -.15), .13, .032, -.3, null, 7), ce); m.add(mecha(v3(s * .098, -.030, 0), v3(s * 1, .75, -.15), .10, .026, -.3, null, 6), c2); }); }
    golaPe3d(prende, ce, 2.20, .115, 1.05); const k = cinta3d(M, .968), t = new Molde(); t.add(loft([[-.026, k.a + .002, k.b + .002], [-.020, k.a + .014, k.b + .014], [.020, k.a + .014, k.b + .014], [.026, k.a + .002, k.b + .002]], { nu: 50, nv: 8, aberto: 1 }), ci, { p: [0, .968, k.z] }); t.add(geo('oct', () => new THREE.OctahedronGeometry(1, 0)), rx, { p: [0, .968, k.z + k.b + .016], s: [.034, .030, .014] }); prende(t, 'pelvis');
    capa3d(M, prende, p => p.y < -1.165 + zig(p.x, .030, 9) ? rx : Math.sin(Math.atan2(p.x, p.z) * 24) > .72 ? m2 : mt);
    cabeca3d(M, prende, T('#4c1d80', .6), m => { cabelo3d(M, m, { c1: T('#7a25c9', .5, 0, .1), c2: T('#a94dff', .42, 0, .5), n: 520, topo: .165, lado: .085, larg: .0165, esp: .6, dir: [-.22, .42, -.72], frente: .10, abre: .5, var: .42, queda: .35, sd: 97 }); });
  }, caras: SO_CARA
};
MODELO.void = fase2 => {
  if (!M3D.void) return MODELO.voidAntigo(fase2); const r = corpo3d(M3D.void, VOID, 'rosto'); r.mao3d = null; if (!fase2) return r;
  const lz = T('#b45cff', .3, .1, 2.6), l2 = T('#e0b8ff', .3, 0, 3); // segunda forma: cristais de energia nas costas e mechas acesas
  r.prop3d('coroaV', 'Head', m => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, f = Math.cos(a); m.add(mecha(v3(Math.sin(a) * .066, 1.775 + (i % 2) * .012, -.020 + f * .070), v3(Math.sin(a) * .5 - .15, 1, f * .35 - .45), .17 + (i % 3) * .035, .016, .3, null, 6), i % 4 ? lz : l2); } }, true);
  r.prop3d('cristais', 'spine_03', m => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.add(tubo([[s * (.09 + i * .035), 1.46 - i * .075, -.16, .022, .022], [s * (.17 + i * .060), 1.60 - i * .060, -.26, .016, .018], [s * (.26 + i * .085), 1.80 - i * .115, -.34, .001, .001]], 6, 8), i % 2 ? l2 : lz); }, true); return r;
};
// ===== Chefes das DLCs =====
MODELO.imperadorAntigo = MODELO.imperador;
const IMPERADOR = {
  esc: 1.30, larg: 1.16, ombro: 1.1, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .36 ? PELE_R : y < .44 ? [.5, .3, 0] : [.88, 0, 0]),
  monta: (prende, M) => {
    const bo = T('#3a3c42', .5, .3), so = T('#101012', .8), ou = T('#e2a92a', .22, 1), pt = T('#131013', .7), tu = T('#6b4024', .85), t2 = T('#573219', .9), tc = p => fb3(p.x * 9, p.y * 7, p.z * 9, 2) > .54 ? t2 : tu;
    pes3d(M, prende, bo, so, 1.18); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .432, .016, ou, .012); for (const y of [.14, .24, .34]) cano3d(M, prende, s, l, y, .010, so, .004); }
    encolhe3d(M, .62, .98, .034); const k = cinta3d(M, .985), m = new Molde(); m.add(loft([[-.40, k.a + .125, k.b + .125, k.z - .014], [-.25, k.a + .100, k.b + .098, k.z - .010], [-.10, k.a + .064, k.b + .060, k.z - .004], [-.01, k.a + .014, k.b + .014, k.z], [.02, k.a + .006, k.b + .006, k.z]], { nu: 80, nv: QL > 0 ? 44 : 22, aberto: 1 }), rel3d(.985, p => p.y < -.368 ? ou : p.y < -.345 ? pt : tc(p)), { p: [0, .985, 0] }); prende(m, (X, Y) => { const q = suave(clamp((.94 - Y) / .28)) * .66, s = suave(clamp((X + .13) / .26)); return [['pelvis', 1 - q], ['thigh_l', q * s], ['thigh_r', q * (1 - s)]]; });
    const t = new Molde(); t.add(loft([[-.036, k.a + .010, k.b + .010], [-.030, k.a + .022, k.b + .022], [.030, k.a + .022, k.b + .022], [.036, k.a + .010, k.b + .010]], { nu: 50, nv: 8, aberto: 1 }), rel3d(.985, p => Math.abs(Math.abs(p.y) - .025) < .005 ? ou : pt), { p: [0, .985, k.z] }); t.add(cil(28), ou, { p: [0, .985, k.z + k.b + .024], s: [.042, .014, .042], r: [Math.PI / 2, 0, 0] }); t.add(cil(28), T('#ff7a14', .3, .1, 1.3), { p: [0, .985, k.z + k.b + .032], s: [.026, .010, .026], r: [Math.PI / 2, 0, 0] }); prende(t, 'pelvis');
    { const g = new Molde(); g.add(loft([[-.175, .222, .158, .022], [-.12, .214, .148, .012], [-.055, .170, .126, -.002], [-.005, .115, .100, -.008], [.018, .096, .088, -.008]], { nu: 104, nv: 16, aberto: 1, pow: 2.3 }), rel3d(1.525, p => { const a = Math.atan2(p.x, p.z + .04) / TAU * 26; return Math.abs((a % 1 + 1.5) % 1 - .5) < .13 || p.y < -.160 ? pt : ou; }), { p: [0, 1.525, -.040] }); prende(g, (X, Y) => ['spine_03', 'spine_03', 1]); } // colar de faraó
    relogio3d(M, prende, T('#ffd23a', .3, 0, 1)); cabeca3d(M, prende, T('#141012', .8), h => cabelo3d(M, h, { c1: T('#151214', .5), c2: T('#2c2629', .42), n: 400, topo: .040, lado: .024, larg: .012, esp: .5, dir: [.1, .4, -.6], frente: -.2, var: .35, queda: .2, sd: 31 }));
  }, caras: SO_CARA
};
function trazBrilhos(r, v, osso, X) { r.brilhos = []; const i = r.m3d.id[osso]; for (const q of v.brilhos || []) { const x = new THREE.Mesh(q.geometry, new THREE.MeshBasicMaterial({ color: 0xffffff })); x.matrixAutoUpdate = false; x.matrix.copy(r.m3d.inv[i]).multiply(X); x.userData.k = q.userData.k; x.userData.espada = 1; r.ossos[i].add(x); r.brilhos.push(x); } r.tinge = el => { r.corEl = CORES_EL[el]; for (const b of r.brilhos) b.material.color.copy(C(CORES_EL[el])).multiplyScalar(b.userData.k); }; }
MODELO.imperador = () => {
  if (!M3D.imperador) return MODELO.imperadorAntigo(); const M = M3D.imperador, r = corpo3d(M, IMPERADOR, 'rosto'); if (!VELHO3D.impRig) { VELHO3D.impRig = MODELO.imperadorAntigo(); VELHO3D.imp = VELHO3D.impRig.prop; } r.mao3d = null;
  trazProp(r, VELHO3D.imp, 'espada', 'hand_r', naMaoDe(M, 'r')); trazBrilhos(r, VELHO3D.impRig, 'hand_r', naMaoDe(M, 'r'));
  const i = M.id.Head, h = new THREE.Group(); h.matrixAutoUpdate = false; h.matrix.copy(M.inv[i]).multiply(naCabeca3d(M)).multiply(M4().makeTranslation(0, -.005, -.010)).multiply(M4().makeScale(.80, .92, .84)); r.ossos[i].add(h); r.coroa = r.prop.coroa = new THREE.Mesh(VELHO3D.imp.coroa.geometry, r.mat); h.add(r.coroa); r.vivo = f => { r.coroa.scale.set(1 + Math.sin(f * 5) * .015, 1 + Math.sin(f * 7) * .1 + Math.sin(f * 11.3) * .06, 1); }; r.tinge('fogo'); return r;
};
MODELO.gelcAntigo = MODELO.gelc;
const GELC = {
  esc: 1.18, larg: 1.26, ombro: 1.1, tinta: (k, x, y) => k === 'olhos' ? [.2, 0, .8] : TINTA_AD(k) || [.42, .08, .35],
  monta: (prende, M) => {
    const a3 = T('#0d4684', .55, .1), a2 = T('#1468b4', .5, .08), so = T('#062544', .7), g2 = T('#3fb0f2', .16, .15, .25), esp = degrade([['#1468b4', .4, .05], ['#2f9ff0', .2, .15], ['#c8f0ff', .08, .6]]), cb = degrade([['#125a9c', .5, 0], ['#2a92e0', .45, .05], ['#6cc4ff', .35, .15]]);
    pes3d(M, prende, a3, so, 1.15); for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .402, .015, a2, .012); sino3d(M, prende, s, l, .555, .605, .054, .064, a2, g2);
      const lam = (m, y0, y1, k) => { for (let i = 0; i < 3; i++) { const y = lerp(y0, y1, i / 2.4), c = (.17 - i * .02) * k; m.add(tubo([[s * .040, y - .05, -.02, .014, .045], [s * .092, y + .03, -.050, .009, .034], [s * (.1 + c * .3), y + c, -.080, .001, .002]], 8, 9, { ref: [0, 0, 1] }), p => esp((p.y - y + .05) / (c + .05))); } };
      poe3d(prende, 'lowerarm_' + l, noOsso3d(M, 'lowerarm_' + l), m => lam(m, -.20, -.03, 1.0)); poe3d(prende, 'upperarm_' + l, noOsso3d(M, 'upperarm_' + l), m => { lam(m, -.19, -.07, .8); });
      const kn = new Molde(), an = anel3d(M, 'y', .52, s); kn.add(tubo([[an.x, .50, an.z + an.b - .012, .040, .026], [an.x, .565, an.z + an.b + .022, .022, .017], [an.x, .640, an.z + an.b + .040, .001, .001]], 7, 10), p => esp((p.y - .50) / .14)); prende(kn, 'calf_' + l);
      poe3d(prende, 'spine_03', M4(), m => { m.add(tubo([[s * .130, 1.460, -.075, .050, .055], [s * .160, 1.575, -.090, .042, .046], [s * .205, 1.720, -.110, .024, .027], [s * .235, 1.870, -.120, .001, .001]], 9, 14), p => esp((p.y - 1.46) / .40)); m.add(tubo([[s * .195, 1.465, -.095, .032, .036], [s * .250, 1.545, -.115, .020, .022], [s * .290, 1.650, -.130, .001, .001]], 7, 10), p => esp((p.y - 1.46) / .18)); }); }
    const Pc = M.geos.corpo.attributes.position, tras = y => { let z = 0; for (let i = 0; i < Pc.count; i++) if (Math.abs(Pc.getX(i)) < .02 && Math.abs(Pc.getY(i) - y) < .015) z = Math.min(z, Pc.getZ(i)); return z; }, b = new Molde(); for (let i = 0; i < 8; i++) { const y = 1.03 + i * .060, z = tras(y); b.add(tubo([[0, y, z + .012, .015, .032], [0, y + .035, z - .045, .009, .020], [0, y + .095, z - .085, .001, .001]], 7, 7, { ref: [0, 0, 1] }), p => esp((p.y - y) / .1)); } prende(b, (X, Y) => ['spine_03', 'spine_01', clamp((Y - 1.02) / .3)]);
    const k = cinta3d(M, .965), m = new Molde(), n = QL > 0 ? 18 : 11; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = lerp(.42, TAU - .42, (i + j * .5) / (n - .5)); poePena(m, v3(Math.sin(a) * (k.a + .008), .975 - j * .02, k.z + Math.cos(a) * (k.b + .008)), v3(Math.sin(a) * .24, -1, Math.cos(a) * .24), v3(Math.sin(a), 0, Math.cos(a)), .25 + (i % 2) * .08 - j * .07, .050, t => esp(t * .8), 0, 5); } prende(m, pesoSaia);
    golaPe3d(prende, a3, 2.25, .070, 1.15); cabeca3d(M, prende, T('#1a5f9e', .7), h => { cabelo3d(M, h, { c1: T('#2384d2', .4, .05), c2: T('#6cc4ff', .3, .05, .15), n: 440, topo: .125, lado: .055, larg: .0165, esp: .62, dir: [.15, .65, -.55], frente: .10, abre: .3, var: .32, queda: .08, sd: 47 }); });
  }, caras: SO_CARA
};
MODELO.gelc = () => { if (!M3D.gelc) return MODELO.gelcAntigo(); const M = M3D.gelc, r = corpo3d(M, GELC, 'rosto'), v = pecasDe('gelc', () => MODELO.gelcAntigo()); r.mao3d = null; for (const [, l, L] of LADOS) { const q = trazProp(r, v, 'lam' + L, 'hand_' + l, naMaoDe(M, l)); if (q) q.renderOrder = 1; } return r; };
// ===== As outras versões do Mega Fire (DLC 1): o corpo dele com a roupa e as armas de cada uma =====
for (const id of ['elfo', 'mago', 'elastico', 'moto']) HEROIS3D[id] = { rosto: 1, corpo: 'megafire', tarde: 1 };
HEROIS3D.fernfire = { corpo: 'fern', relevo: 'modelos3d/fern', tarde: 1 }; HEROIS3D.light = { rosto: 2, corpo: 'megafire', tarde: 1 }; // rosto 2: tem o próprio rosto
for (const id of ['elfo', 'mago', 'elastico', 'moto', 'fernfire', 'light']) MODELO[id + 'Antigo'] = MODELO[id];
const velho3d = id => VELHO3D['v-' + id] || (VELHO3D['v-' + id] = MODELO[id + 'Antigo']());
const frente3d = (M, y, x = 0) => { const P = M.geos.corpo.attributes.position; let z = -9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < .018 && Math.abs(P.getY(i) - y) < .014) z = Math.max(z, P.getZ(i)); return z; };
function brilho3d(r, osso, X, geo, k) { // peça acesa que muda de cor com o elemento
  const i = r.m3d.id[osso], x = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff })); x.matrixAutoUpdate = false; x.matrix.copy(r.m3d.inv[i]).multiply(X); x.userData.k = k; r.ossos[i].add(x); (r.brilhos = r.brilhos || []).push(x);
  r.tinge = el => { r.corEl = CORES_EL[el]; for (const b of r.brilhos) b.material.color.copy(C(CORES_EL[el])).multiplyScalar(b.userData.k); }; return x;
}
const cabVar = o => Object.assign({}, CABELO_MF, o), TINTA_VAR = (r0, m0 = 0) => k => TINTA_AD(k) || [r0, m0, 0];
const saia3d = (M, prende, y, comp, abre, cor) => { const k = cinta3d(M, y), m = new Molde(); m.add(loft([[-comp, k.a + abre, k.b + abre, k.z - .012], [-comp * .6, k.a + abre * .72, k.b + abre * .72, k.z - .008], [-comp * .25, k.a + abre * .42, k.b + abre * .42, k.z - .004], [-.01, k.a + .010, k.b + .010, k.z], [.018, k.a + .004, k.b + .004, k.z]], { nu: 72, nv: QL > 0 ? 34 : 18, aberto: 1 }), rel3d(y, cor), { p: [0, y, 0] }); prende(m, pesoSaia); };
const cintoVar3d = (M, prende, y, h, c, fv) => { const k = cinta3d(M, y), t = new Molde(); t.add(loft([[-h, k.a + .003, k.b + .003], [-h * .8, k.a + .013, k.b + .013], [h * .8, k.a + .013, k.b + .013], [h, k.a + .003, k.b + .003]], { nu: 46, nv: 6, aberto: 1 }), c, { p: [0, y, k.z] }); t.add(caixa(), fv, { p: [0, y, k.z + k.b + .013], s: [.044, h * 1.9, .010] }); prende(t, 'pelvis'); };
const REL_VAR = T('#ff7a1a', .45, .1, .45);
const ELFO = { esc: .955, larg: .94, tinta: TINTA_VAR(.82), caras: SO_CARA, monta: (prende, M) => {
  const bo = T('#3c2415', .6), so = T('#170d07', .8), tu = T('#2c6a3d', .85), t2 = T('#1f4c2c', .9), la = T('#e8701a', .8), l2 = T('#c4570f', .85), co = T('#5a361d', .65), pn = T('#e8dcc4', .75), pele = T(PELE.clara, .55), { a } = medeCabeca(M), oy = naCabeca3d(M).elements[13];
  pes3d(M, prende, bo, so, .98); for (const [s, l] of LADOS) cano3d(M, prende, s, l, .372, .015, co, .009); relogio3d(M, prende, REL_VAR);
  encolhe3d(M, .66, .97, .024); saia3d(M, prende, .975, .27, .080, p => p.y < -.232 + zig(Math.atan2(p.x, p.z), .022, 2.4) ? t2 : tu); cintoVar3d(M, prende, .972, .018, co, T('#d9a24a', .3, .8));
  poe3d(prende, 'spine_03', M4().makeTranslation(0, 1.500, -.045), m => { m.add(toro(.36, 26), la, { s: [.104, .098, .115], r: [Math.PI / 2 - .20, 0, 0] }); m.add(toro(.30, 26), l2, { p: [0, -.026, .010], s: [.116, .110, .10], r: [Math.PI / 2 - .12, .1, 0] }); for (const x of [-.62, -.2, .2, .62]) m.add(mecha(v3(x * .10, -.02, .108 - Math.abs(x) * .03), v3(x * .7, -1, .16), .150, .034, .15, null, 6), Math.abs(x) > .5 ? l2 : la); });
  poe3d(prende, 'spine_03', M4().makeTranslation(-.055, 1.285, -.205).multiply(M4().makeRotationZ(.36)), m => { m.add(cil(16), co, { s: [.046, .36, .046] }); for (const y of [-.15, .02, .165]) m.add(cil(16), bo, { p: [0, y, 0], s: [.050, .018, .050] }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, x = Math.cos(q) * .024, z = Math.sin(q) * .024; m.add(cil(6), T('#8a5a30', .6), { p: [x, .215, z], s: [.0035, .12, .0035] }); for (const g of [0, Math.PI / 2]) m.add(caixa(), i % 2 ? pn : la, { p: [x, .262, z], s: [.022, .056, .002], r: [0, g + q, 0] }); } });
  cabeca3d(M, prende, T('#241712', .8), h => cabelo3d(M, h, cabVar({ c1: T('#2a1a12', .5), c2: T('#54362a', .42), sd: 23, queda: .3 })));
  poe3d(prende, 'Head', M4(), m => { for (const s of [-1, 1]) { m.add(mecha(v3(s * a * .90, oy - .030, -.018), v3(s * .74, .58, -.52), .135, .024, -.10, null, 7), pele); m.add(mecha(v3(s * a * .95, oy - .026, -.012), v3(s * .74, .58, -.50), .095, .012, -.10, null, 6), T('#d99a80', .6)); } });
} };
MODELO.elfo = () => { if (!M3D.elfo) return MODELO.elfoAntigo(); const M = M3D.elfo, r = corpo3d(M, ELFO, 'rosto'), v = velho3d('elfo'), X = naMaoDe(M, 'l'); r.mao3d = null; trazProp(r, v.prop, 'arcoM', 'hand_l', X); for (const q of v.brilhos) brilho3d(r, 'hand_l', X, q.geometry, q.userData.k); r.tinge('fogo'); return r; };
const MAGO = { esc: .935, larg: .94, tinta: (k, x) => TINTA_AD(k) || (Math.abs(x) > .618 ? PELE_R : [.86, 0, 0]), caras: SO_CARA, monta: (prende, M) => {
  const bo = T('#54331f', .6), so = T('#1b0f08', .8), ou = T('#d9a02c', .35, .8), ma = T('#7c181d', .88), m2 = T('#591014', .92), fo = T('#ff8a2a', .2, 0, 1.6), mt = p => p.y < .168 ? ou : p.y < .182 ? m2 : p.y > .458 ? ou : Math.sin(Math.atan2(p.x, p.z) * 16) > .72 ? m2 : ma;
  pes3d(M, prende, bo, so, .98); for (const [s, l] of LADOS) cano3d(M, prende, s, l, .232, .013, so, .009); relogio3d(M, prende, REL_VAR);
  poe3d(prende, () => ['spine_03', 'spine_03', 1], noPeito3d(1.10, -.035), m => { m.add(loft([[.125, .282, .200, -.004], [.150, .280, .198, -.004], [.215, .272, .190, -.004], [.32, .252, .164, -.003], [.395, .222, .136, -.006], [.445, .150, .106, -.008], [.478, .098, .088, -.010]], { nu: 84, nv: QL > 0 ? 34 : 20, aberto: 1, pow: 2.2 }), mt); m.add(esfera(16), ou, { p: [0, .405, .122], s: [.034, .038, .014] }); m.add(esfera(16), fo, { p: [0, .405, .130], s: [.024, .028, .014] }); for (const s of [-1, 1]) m.add(caixa(), ou, { p: [s * .062, .412, .112], s: [.066, .008, .008], r: [0, s * .30, s * .10] }); });
  { const g = new Molde(); g.add(loft([[-.02, .102, .094], [.022, .098, .092, -.004], [.052, .106, .102, -.010], [.058, .100, .096, -.010]], { nu: 40, nv: 8, aberto: 1 }), rel3d(1.518, p => p.y > .044 ? ou : ma), { p: [0, 1.518, -.045], r: [.14, 0, 0] }); prende(g, () => ['neck_01', 'spine_03', .4]); }
  cabeca3d(M, prende, T('#141112', .8), h => cabelo3d(M, h, cabVar({ topo: .080, sd: 41, esp: .5 })));
} };
MODELO.mago = () => {
  if (!M3D.mago) return MODELO.magoAntigo(); const M = M3D.mago, r = corpo3d(M, MAGO, 'rosto'), v = velho3d('mago'), X = naMaoDe(M, 'r'), i = M.id.hand_r; r.mao3d = null; trazProp(r, v.prop, 'cajado', 'hand_r', X); for (const q of v.brilhos) brilho3d(r, 'hand_r', X, q.geometry, q.userData.k);
  const b = new THREE.Mesh(esfera(20), new THREE.MeshStandardMaterial({ color: C('#ffd9b0'), transparent: true, opacity: .28, roughness: .05, metalness: .1, depthWrite: false })); b.matrixAutoUpdate = false; b.matrix.copy(M.inv[i]).multiply(X).multiply(M4().makeTranslation(0, -.345, 1.13)).multiply(M4().makeScale(.095, .095, .095)); r.ossos[i].add(b); r.tinge('fogo'); return r;
};
const ELASTICO = { esc: .975, larg: .94, tinta: TINTA_VAR(.46, .03), caras: SO_CARA, monta: (prende, M) => {
  const pr = T('#131215', .5), so = T('#060607', .8), c1 = T('#131116', .86), c2 = T('#1f1c24', .82), fo = T('#7a0c11', .8);
  pes3d(M, prende, pr, so, .98); relogio3d(M, prende, REL_VAR); gola3d(prende, pr, 1); capa3d(M, prende, p => p.z > -.02 && Math.abs(p.x) > .30 ? fo : Math.sin(Math.atan2(p.x, p.z) * 24) > .70 ? c2 : c1, { e: .92, z: .012 });
  poe3d(prende, 'spine_03', M4(), m => { for (const s of [-1, 1]) m.add(esfera(14), T('#d9a02c', .3, .9), { p: [s * .108, 1.470, frente3d(M, 1.455, s * .108) + .004], s: [.017, .017, .010] }); });
  cabeca3d(M, prende, T('#141112', .8), h => cabelo3d(M, h, cabVar({ topo: .118, dir: [.10, .85, -.4], queda: .1, sd: 53 })));
} };
MODELO.elastico = () => { if (!M3D.elastico) return MODELO.elasticoAntigo(); const M = M3D.elastico, r = corpo3d(M, ELASTICO, 'rosto'), m = new Molde(); r.mao3d = null; m.add(esfera(14), T('#fff'), { p: [0, 1.236, frente3d(M, 1.236) + .003], s: [.013, .019, .008] }); brilho3d(r, 'spine_03', M4(), m.geo(), 2.4); r.tinge('fogo'); return r; };
const MOTOQ = { esc: .975, larg: .98, tinta: (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .17 && y > 1.2 ? [.38, .05, 0] : y > .97 ? [.42, .05, 0] : y > .36 ? [.88, 0, 0] : [.42, .05, 0]), caras: SO_CARA, monta: (prende, M) => {
  const bo = T('#121214', .42, .05), so = T('#050506', .8), co = T('#1d1d21', .4, .05), cr = T('#cfd4dc', .18, 1), jo = T('#33363d', .45, .35), la = T('#8a6a3a', .3, .9), cr2 = T('#1a1412', .7), { a, b, t } = medeCabeca(M);
  pes3d(M, prende, bo, so, 1.04); relogio3d(M, prende, REL_VAR); golaPe3d(prende, co, 2.55, .062, 1.02); cintoVar3d(M, prende, .966, .018, T('#2a1a11', .55), cr);
  for (const [s, l] of LADOS) { cano3d(M, prende, s, l, .346, .014, bo, .010); const an = anel3d(M, 'y', .53, s), k = new Molde(); k.add(new THREE.SphereGeometry(1, 20, 14), jo, { p: [an.x, .540, an.z + an.b - .010], s: [.042, .058, .026] }); for (const y of [.505, .575]) k.add(cil(8), cr, { p: [an.x, y, an.z + an.b + .010], s: [.005, .006, .005], r: [Math.PI / 2, 0, 0] }); prende(k, 'calf_' + l); }
  poe3d(prende, 'spine_03', M4(), m => { for (const s of [-1, 1]) { const z = frente3d(M, 1.42, s * .075); m.add(mecha(v3(s * .058, 1.490, z - .012), v3(s * .62, -1, .22), .115, .030, .1, null, 6), co); m.add(cil(8), cr, { p: [s * .092, 1.405, frente3d(M, 1.405, s * .092) + .004], s: [.005, .005, .005], r: [Math.PI / 2, 0, 0] }); } });
  cabeca3d(M, prende, T('#141112', .8), h => cabelo3d(M, h, cabVar({ topo: .092, frente: .1, var: .6, sd: 67 })));
  const y = t - .062, F = b * .86 - .018; poe3d(prende, 'Head', M4(), m => { m.add(loft([[-.010, a * .93 + .010, b * .93 + .010, 0], [.010, a * .90 + .010, b * .90 + .010, 0]], { nu: 40, nv: 3, aberto: 1 }), cr2, { p: [0, y, -.018] }); for (const s of [-1, 1]) { m.add(cil(22), la, { p: [s * .034, y, F + .020], s: [.029, .026, .026], r: [Math.PI / 2 - .10, 0, s * -.22] }); m.add(esfera(16), T('#ff8a2a', .06, .3, .35), { p: [s * .035, y + .001, F + .032], s: [.022, .020, .009], r: [0, s * .22, 0] }); } m.add(caixa(), la, { p: [0, y, F + .024], s: [.018, .008, .010] }); });
} };
MODELO.moto = () => { if (!M3D.moto) return MODELO.motoAntigo(); const r = corpo3d(M3D.moto, MOTOQ, 'rosto'); r.mao3d = null; r.moto = fazMoto(r); r.g.add(r.moto); r.prop.moto = r.moto; return r; };
const FERNF = corpoFern('#4e0c12', '#120608', '#f6c21c', (prende, M) => { relogio3d(M, prende, REL_VAR); cabeca3d(M, prende, T('#14110f', .72), h => cabelo3d(M, h, cabVar({ topo: .088, sd: 29 }))); });
MODELO.fernfire = () => {
  if (!M3D.fernfire) return MODELO.fernfireAntigo(); const M = M3D.fernfire, r = corpo3d(M, FERNF);
  for (const [, l] of LADOS) { const m = new Molde(); for (const d of ['index', 'middle', 'ring', 'pinky']) { const p = M.WP[M.id[d + '_01_' + l]]; m.add(esfera(8), T('#fff'), { p: [p.x, p.y + .017, p.z], s: [.011, .009, .009] }); } brilho3d(r, 'hand_' + l, M4(), m.geo(), 2.2); } r.tinge('fogo'); return r;
};
// Light: a menina. As mesmas sete roupas do Mega Fire, num corpo mais fino, com cabelo comprido e liso
const LIGHT3D = {}, cabeloLight = (prende, M, el) => {
  const c = [T('#15131b', .86), T('#1f1c29', .80), T('#0e0d13', .88)], vm = T('#d3131b', .5, 0, .15); cabeca3d(M, prende, T('#141012', .8), h => { /* boné: sem franja; capuz: só a franja e as mechas da frente */ liso3d(M, h, { c, fim: el === 'gelo' ? 1.40 : 1.20, franja: 1, franjaY: naCabeca3d(M).elements[13] + .046, so: el === 'solar' ? cz => cz < .30 : el === 'gelo' ? cz => cz > .42 : 0, sd: 61, mecha: g => g > .10 && g < .42 ? vm : 0, mechaL: g => g > .98 && g < 1.16 ? vm : 0 }); });
};
const montaLight = (prende, M) => { const bo = T('#c4231c', .5), br = T('#ece7de', .7); pes3d(M, prende, bo, br, .93); for (const [s, l] of LADOS) cano3d(M, prende, s, l, .148, .014, br, .006); gola3d(prende, T('#ff8a1e', .7)); relogio3d(M, prende, REL_VAR); cabeloLight(prende, M, 'fogo'); };
function corpoLight(B, el) { // aproveita o corpo do garoto: cintura e braços mais finos, quadril um pouco mais largo
  const M = Object.assign({}, B, { pronto: 0, aquecido: 0, geos: Object.assign({}, B.geos), tex: Object.assign({}, B.tex, { rosto: M3D.light.tex.rosto }), de: B }), g = B.geos.corpo.clone(), P = g.attributes.position, G2 = (v, c, l) => Math.exp(-(((v - c) / l) ** 2));
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const a = Math.abs(x); if (a > .20 && y > 1.2) { const k = suave(clamp((a - .20) / .05)) * .16 * (1 - suave(clamp((a - .60) / .04)) * .6); y += (1.452 - y) * k; z += (-.065 - z) * k; } else if (y > .80) { x *= 1 - .13 * G2(y, 1.115, .085) + .055 * G2(y, .90, .07) - .03 * G2(y, 1.40, .06); z += .024 * G2(y, 1.285, .050) * G2(a, .062, .045) * suave(clamp((z + .01) / .05)); } else { const s = Math.sign(x), k = .10 * suave(clamp((.74 - y) / .1)) * suave(clamp((y - .10) / .08)); x += (s * .102 - x) * k; z += (-.045 - z) * k; } P.setXYZ(i, x, y, z); }
  g.computeBoundingSphere(); g.boundingSphere = new THREE.Sphere(v3(0, .9, 0), 2.4); g.deleteAttribute('color'); g.deleteAttribute('mat'); M.geos.corpo = g; return M;
}
MODELO.light = (el = 'fogo', capuz) => {
  el = el || 'fogo'; const fogo = el === 'fogo', id = 'megafire-' + el, B = fogo ? M3D.light : M3D[id]; if (!B || !M3D.light) return MODELO.lightAntigo(el, capuz); let M = LIGHT3D[el]; if (!M || M.de !== B) M = LIGHT3D[el] = corpoLight(B, el);
  const r = pecasMF(corpo3d(M, LIGHT3D['o' + el] || (LIGHT3D['o' + el] = { esc: .885, larg: .86, tinta: fogo ? (k, x, y) => TINTA_AD(k) || (Math.abs(x) > .612 ? PELE_R : [.76, 0, 0]) : TINTA_MF(el), monta: fogo ? montaLight : montaMF(el, montaMF.igual, cabeloLight), caras: SO_CARA }), 'rosto'), el, pecasDe(id, () => MODELO.megafireAntigo(el)));
  if (el === 'fogo') for (const [s, l] of LADOS) r.prop3d('asa' + l, 'foot_' + l, m => { for (const [x, k] of [[.045, 1], [-.030, .8]]) m.add(mecha(v3(s * (xPe(M) + x), .105, -.110), v3(s * x * 4, .75, -1), .125 * k, .018, -.6, null, 6), T('#ff8a2a', .5, 0, 2.2)); }, true);
  if (capuz && el === 'fogo') r.prop3d('capuz', 'Head', m => { const ve = T('#c4201a', .78), la = T('#ff8a1e', .6, 0, .1); m.add(loft([[-.150, .108, .108, -.034], [-.09, .116, .126, -.036], [0, .120, .136, -.034], [.08, .112, .132, -.034], [.135, .076, .092, -.045], [.158, .012, .016, -.055]], { a0: 2.42, a1: 7.0, aberto: 1, nu: 60, nv: 20 }), p => p.z > .050 && p.y < .13 ? la : ve); }, true, naCabeca3d(M));
  return r;
};
// quem muda de forma no meio da luta já entra com todas as roupas montadas e na placa de vídeo, para não travar na troca
// as seis andam sempre juntas, no meio da multidão: corpo leve com as texturas boas, senão as fases 2 e 3 da DLC 1 passam de 2 milhões de triângulos por quadro
for (const id of ['elfo', 'mago', 'elastico', 'moto', 'fernfire', 'light']) { HEROIS3D[id].grupo = 1; const faz = MODELO[id]; MODELO[id] = (...a) => { const d = DET; DET = Math.min(d, .55); try { return faz(...a); } finally { DET = d; } }; }
function aqueceFormas3d(L) { for (const id of L) { if (id === 'light' && M3D.light) for (const f of ELS3D) { if (!LIGHT3D[f] || !LIGHT3D[f].aquecido) { solta(MODELO.light(f)); if (LIGHT3D[f]) LIGHT3D[f].aquecido = 1; } const M = LIGHT3D[f]; if (M) for (const t of ['cor', 'rel', 'rosto']) if (M.tex[t]) R.initTexture(M.tex[t]); } const F = id === 'megafire' || id === 'reverso' ? ELS3D : id === 'cientista' ? [true] : []; for (const f of F) { const M = M3D[f === true ? 'fera' : id + '-' + f]; if (!M) continue; if (!M.aquecido) { M.aquecido = 1; solta(MODELO[id](f)); } for (const t of ['cor', 'rel']) if (M.tex[t]) R.initTexture(M.tex[t]); } } }
