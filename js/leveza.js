'use strict';
// ===== Leveza: menos triângulos onde ninguém nota (sombras e corpos longe da câmera). De perto e nas cenas, o corpo é sempre o completo =====
// a mesma malha, com a mesma pintura: só os triângulos miúdos são juntados
function magro(g, cel) {
  const k = 'm' + Math.round(cel * 1000), D = g.userData.magro || (g.userData.magro = {}); if (D[k]) return D[k]; const A = g.attributes, P = A.position, ix = g.index; if (!ix || ix.count < 6000 || !A.skinIndex) return D[k] = g;
  const n = P.count, re = new Uint32Array(n), de = new Map(), si = A.skinIndex.array, sw = A.skinWeight.array, es = A.skinIndex.itemSize, uv = A.uv, ku = uv ? 24 / (uv.array instanceof Uint16Array ? 65535 : 1) : 0, N = A.normal;
  for (let i = 0; i < n; i++) {
    let b = 0, m = -1; for (let j = 0; j < 4; j++) if (sw[i * es + j] > m) { m = sw[i * es + j]; b = si[i * es + j]; } // não mistura ossos, nem pedaços diferentes da pintura, nem frente com verso
    const x = Math.round(P.getX(i) / cel) + 512, y = Math.round(P.getY(i) / cel) + 512, z = Math.round(P.getZ(i) / cel) + 512, u = uv ? Math.floor(uv.getX(i) * ku) & 31 : 0, v = uv ? Math.floor(uv.getY(i) * ku) & 31 : 0, c = (((x * 1024 + y) * 1024 + z) * 128 + b) * 1024 + u * 32 + v, q = de.get(c); if (q === undefined) { de.set(c, i); re[i] = i; } else re[i] = q;
  }
  const I = []; for (let i = 0; i < ix.count; i += 3) { const a = re[ix.getX(i)], b = re[ix.getX(i + 1)], c = re[ix.getX(i + 2)]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
  if (I.length > ix.count * .85) return D[k] = g; const s = new THREE.BufferGeometry(); for (const q in A) s.setAttribute(q, A[q]); s.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); if (!g.boundingSphere) g.computeBoundingSphere(); s.boundingSphere = g.boundingSphere; return D[k] = s;
}
// versão para longe: os pontos do mesmo cubinho viram um só lugar (sem fresta entre as peças) e guarda só o que usa
function distante(g, cel) {
  const k = 'd' + Math.round(cel * 1000), D = g.userData.magro || (g.userData.magro = {}); if (D[k]) return D[k]; const A = g.attributes, P = A.position, ix = g.index; if (!ix || ix.count < 1200) return D[k] = g;
  const n = P.count, uv = A.uv, ku = uv ? (cel > .05 ? 8 : 16) / (uv.array instanceof Uint16Array ? 65535 : 1) : 0, N = A.normal, cor = A.color, SO = g.userData.osso && A.skinIndex.array, SW = SO && A.skinWeight.array, lugar = new Map(), dono = [], grupo = new Map(), re = new Uint32Array(n), quem = [], onde = [];
  for (let i = 0; i < n; i++) {
    let os = 0; if (SO) { let m = -1; for (let j = 0; j < 4; j++) if (SW[i * 4 + j] > m) { m = SW[i * 4 + j]; os = SO[i * 4 + j]; } } // corpo de braços caídos: a mão não gruda na perna
    const c = (((Math.round(P.getX(i) / cel) + 512) * 1024 + Math.round(P.getY(i) / cel) + 512) * 1024 + Math.round(P.getZ(i) / cel) + 512) * 64 + os; let q = lugar.get(c); if (q === undefined) { q = dono.length; lugar.set(c, q); dono.push(i); }
    const u = uv ? Math.floor(uv.getX(i) * ku) & 15 : cor ? Math.round(cor.getX(i) * 3) : 0, v = uv ? Math.floor(uv.getY(i) * ku) & 15 : cor ? Math.round(cor.getY(i) * 3) * 4 + Math.round(cor.getZ(i) * 3) : 0, f = (N.getX(i) > 0 ? 1 : 0) + (N.getY(i) > 0 ? 2 : 0) + (N.getZ(i) > 0 ? 4 : 0), x = ((q * 8 + f) * 32 + u) * 32 + v; let w = grupo.get(x); if (w === undefined) { w = quem.length; grupo.set(x, w); quem.push(i); onde.push(q); } re[i] = w;
  }
  const I = [], ja = new Set(), nq = dono.length; for (let i = 0; i < ix.count; i += 3) { const a = re[ix.getX(i)], b = re[ix.getX(i + 1)], c = re[ix.getX(i + 2)], x = onde[a], y = onde[b], z = onde[c]; if (x === y || y === z || x === z) continue; const m = x < y && x < z ? [x, y, z] : y < z ? [y, z, x] : [z, x, y], h = (m[0] * nq + m[1]) * nq + m[2]; if (ja.has(h)) continue; ja.add(h); I.push(a, b, c); }
  if (I.length > ix.count * .9) return D[k] = g; const s = new THREE.BufferGeometry(); for (const nome in A) { const q = A[nome], z = q.itemSize, v = new q.array.constructor(quem.length * z), lug = nome === 'position' || nome === 'skinIndex' || nome === 'skinWeight'; for (let i = 0; i < quem.length; i++) { const o = (lug ? dono[onde[i]] : quem[i]) * z; for (let j = 0; j < z; j++) v[i * z + j] = q.array[o + j]; } s.setAttribute(nome, new THREE.BufferAttribute(v, z, q.normalized)); }
  s.setIndex(new THREE.BufferAttribute(quem.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); if (!g.boundingSphere) g.computeBoundingSphere(); s.boundingSphere = g.boundingSphere; return D[k] = s;
}
// a troca só acontece quando o detalhe que some é menor que um ponto da tela, na nitidez e na aproximação daquele momento
let LEVE_F = .62; const LEVE_C = [.006, .012, .024, .048, .090], LEVE_S = .03, LEVE_SL = .08;
const temLeve = r => r.m3d || r.pele && r.pele.isSkinnedMesh && r.pele.geometry.index; // os corpos feitos em código (tropa, minichefes, invasores) também entram
function pecasLeves(r) { // [peça, completa, cinco distâncias, sombra, sombra de longe]
  if (r.magras) return r.magras; const L = []; if (temLeve(r)) for (const [o, k] of !r.m3d ? [[r.pele, 1]] : [[r.pele, 1], [r.acess, 1], [r.cabelo, 1], [r.cara, .7], [r.extra, .7], [r.mascara, .7]]) if (o && o.isSkinnedMesh) { const so = SOLTAS.find(q => q[0] === o); if (so) o.geometry = so[1]; /* estava na lista das soltas: volta à forma completa antes de guardar */ const g = o.geometry; if (!r.m3d) g.userData.osso = 1; o.userData.dono = 1; /* quem tem dono não entra na lista das peças soltas */ L.push([o, g, distante(g, LEVE_C[0] * k), distante(g, LEVE_C[1] * k), distante(g, LEVE_C[2] * k), distante(g, LEVE_C[3] * k), distante(g, LEVE_C[4]), distante(g, LEVE_S), distante(g, LEVE_SL)]); } r.nivel = 0; return r.magras = L;
}
function poeNivel(r, n) { if (r.nivel === n) return; r.nivel = n; for (const q of r.magras) q[0].geometry = q[1 + n]; }
const pontoTela = d => 2 * d * Math.tan(cam.fov * Math.PI / 360) / (tela.height || 720); // quantos metros cabem em um ponto da tela àquela distância
{ const f = visual; visual = function (u, dt) {
  f(u, dt); const r = u.rig; if (!r || r.leve || J.semLeveza || !temLeve(r)) return; if (J.modo !== 'luta') { if (r.magras) poeNivel(r, 0); return; } pecasLeves(r);
  const p = u === G.ctrl ? 0 : pontoTela(u.pos.distanceTo(cam.position)) / (r.esc || 1); let n = 0; while (n < 5 && p > LEVE_C[n] * LEVE_F * (r.nivel > n ? .9 : 1)) n++; poeNivel(r, n);
}; }
// peças grandes que não são de ninguém (carro-forte, trenó, abridor de portais): a mesma troca
let soltasT = 0, soltasC = null; const SOLTAS = [], _es = new THREE.Vector3();
function achaSoltas() {
  soltasC = cena; const ja = new Set(SOLTAS.map(q => q[0])), rs = new Set(G.us.filter(u => u.rig).map(u => u.rig.g)); for (let i = SOLTAS.length; i--;) { let o = SOLTAS[i][0]; while (o.parent) o = o.parent; if (o !== cena || SOLTAS[i][0].userData.dono) { if (!SOLTAS[i][0].userData.dono) SOLTAS[i][0].geometry = SOLTAS[i][1]; SOLTAS.splice(i, 1); } }
  for (const t of cena.children) if (t !== G.cena.g && !rs.has(t) && !t.isLight) t.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.dono && !ja.has(o) && o.geometry.index && o.geometry.index.count > 7000 && o.geometry.attributes.mat) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); SOLTAS.push([o, g, ...LEVE_C.map(c => distante(g, c)), distante(g, LEVE_S)]); } });
}
{ const f = FX.sombras; FX.sombras = function () { f.call(this); if (J.semLeveza || !G.cena || !G.cena.g || J.modo !== 'luta') { for (const q of SOLTAS) if (!q[0].userData.dono) q[0].geometry = q[1]; return; } if (soltasC !== cena || G.t - soltasT > 2 || G.t < soltasT) { soltasT = G.t; achaSoltas(); }
  for (const q of SOLTAS) { const o = q[0]; if (o.userData.dono) continue; const b = q[1].boundingSphere; _es.copy(b.center).applyMatrix4(o.matrixWorld); const e = o.matrixWorld.getMaxScaleOnAxis() || 1, p = pontoTela(Math.max(0, _es.distanceTo(cam.position) - b.radius * e)) / e; let n = 0; while (n < 5 && p > LEVE_C[n] * LEVE_F) n++; o.geometry = q[1 + n]; } }; }
// sombra do cenário: o chão não faz sombra em nada, e o que está fora do alcance da luz também não
function sombraCena() {
  const c = G.cena; if (!c || c.sombraL && c.sombraL.sol === sol) return c && c.sombraL; const L = [], a = v3(), k = sol.shadow.camera; sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); const V = new THREE.Matrix4().lookAt(sol.position, sol.target.position, v3(0, 1, 0)).setPosition(sol.position).invert();
  for (const o of c.g.children) if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.castShadow && o.geometry.index && o.geometry.index.count > 3000 && parada(o)) {
    const g = o.geometry, P = g.attributes.position, ix = g.index, n = P.count, X = new Float32Array(n), Y = new Float32Array(n), I = []; for (let i = 0; i < n; i++) { a.fromBufferAttribute(P, i).applyMatrix4(V); X[i] = a.x; Y[i] = a.y; }
    for (let i = 0; i < ix.count; i += 3) { const p = ix.getX(i), q = ix.getX(i + 1), r = ix.getX(i + 2); if (!c.piso && !c.temVazio && P.getY(p) < .03 && P.getY(q) < .03 && P.getY(r) < .03) continue; if (Math.max(X[p], X[q], X[r]) < k.left || Math.min(X[p], X[q], X[r]) > k.right || Math.max(Y[p], Y[q], Y[r]) < k.bottom || Math.min(Y[p], Y[q], Y[r]) > k.top) continue; I.push(p, q, r); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', P); s.setIndex(I); s.boundingSphere = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere); g.addEventListener('dispose', () => s.dispose()); L.push([o, s]);
  }
  L.sol = sol; return c.sombraL = L;
}
const parada = o => o.position.lengthSq() === 0 && !o.rotation.x && !o.rotation.y && !o.rotation.z && o.scale.x === 1 && o.scale.y === 1 && o.scale.z === 1;
function ligaSombraLeve() { // na hora de desenhar a sombra, cada corpo usa a forma simples
  const S = R.shadowMap, f = S.render; S.render = function (a, s, c) {
    if (J.modo !== 'luta' || J.semLeveza || !S.autoUpdate && !S.needsUpdate) return f.call(S, a, s, c); const T = [], poe1 = (o, g) => { T.push(o, o.geometry); o.geometry = g; }; for (const u of G.us) { const r = u.rig; if (r && r.magras) for (const q of r.magras) poe1(q[0], q[r.nivel > 2 ? 8 : 7]); } for (const q of SOLTAS) if (q[0].castShadow && !q[0].userData.dono) poe1(q[0], q[7]); if (s === cena && sol && sol.castShadow) for (const [o, g] of sombraCena() || []) if (parada(o)) poe1(o, g);
    try { f.call(S, a, s, c); } finally { for (let i = T.length - 2; i >= 0; i -= 2) T[i].geometry = T[i + 1]; }
  };
}
function preparaLeveza() { for (const u of G.us || []) if (u.rig && temLeve(u.rig)) pecasLeves(u.rig); for (const k in RESERVA) for (const r of RESERVA[k]) if (temLeve(r)) pecasLeves(r); for (const k in MATRIZ) if (temLeve(MATRIZ[k])) pecasLeves(MATRIZ[k]); }
