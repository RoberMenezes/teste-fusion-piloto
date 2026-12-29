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
const LEVE_D = [9, 18], LEVE_C = [.010, .020], LEVE_S = .03;
function pecasLeves(r) { // [peça, completa, meia distância, longe, sombra]
  if (r.magras) return r.magras; const L = []; if (r.m3d) for (const [o, k] of [[r.pele, 1], [r.acess, 1], [r.cabelo, 1], [r.cara, .7], [r.extra, .7], [r.mascara, .7]]) if (o && o.isSkinnedMesh) { const g = o.geometry; L.push([o, g, magro(g, LEVE_C[0] * k), magro(g, LEVE_C[1] * k), magro(g, LEVE_S)]); } r.nivel = 0; return r.magras = L;
}
function poeNivel(r, n) { if (r.nivel === n) return; r.nivel = n; for (const q of r.magras) q[0].geometry = q[1 + n]; }
{ const f = visual; visual = function (u, dt) {
  f(u, dt); const r = u.rig; if (!r || !r.m3d || r.leve || J.semLeveza) return; if (J.modo !== 'luta') { if (r.magras) poeNivel(r, 0); return; } pecasLeves(r);
  const d = u === G.ctrl ? 0 : u.pos.distanceTo(cam.position) * Math.tan(cam.fov * Math.PI / 360) / .6; /* mira de longe aproxima: conta como perto */ const n = r.nivel, k = i => d > LEVE_D[i] + (n > i ? -1 : 0); poeNivel(r, k(1) ? 2 : k(0) ? 1 : 0);
}; }
function ligaSombraLeve() { // na hora de desenhar a sombra, cada corpo usa a forma simples
  const S = R.shadowMap, f = S.render; S.render = function (a, s, c) {
    if (J.modo !== 'luta' || J.semLeveza || !S.autoUpdate && !S.needsUpdate) return f.call(S, a, s, c); const T = []; for (const u of G.us) { const r = u.rig; if (r && r.magras) for (const q of r.magras) { T.push(q[0], q[0].geometry); q[0].geometry = q[4]; } }
    try { f.call(S, a, s, c); } finally { for (let i = 0; i < T.length; i += 2) T[i].geometry = T[i + 1]; }
  };
}
function preparaLeveza() { for (const u of G.us || []) if (u.rig && u.rig.m3d) pecasLeves(u.rig); for (const k in RESERVA) for (const r of RESERVA[k]) if (r.m3d) pecasLeves(r); }
