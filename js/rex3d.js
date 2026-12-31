'use strict';
// ===== Gelc tiranossauro com pele contínua =====
// O corpo vem de modelos3d/gelcrex-*.glb. As juntas têm os mesmos nomes e lugares do corpo antigo (MODELO.gelcrexAntigo),
// então os ataques, o dano e a mira não mudam. Se o arquivo faltar, o jogo usa o corpo antigo.
HEROIS3D.gelcrex = { tarde: 1, bicho: 1 };
async function carregaBicho(id, alta) {
  const k = id + (alta ? '-alta' : '-leve'), P = 'modelos3d/' + id;
  if (!M3D[k]) { const [g, cor, rel] = await Promise.all([baixa3d(k, 1), leImagem(P + (alta ? '-cor.jpg' : '-cor-leve.jpg'), 1, alta, 1), alta ? leImagem(P + '-relevo.jpg', 0, alta, 1) : null]); M3D[k] = preparaBicho(g, { cor, rel }); }
  M3D[id] = M3D[k];
}
function preparaBicho(g, tex) {
  const d = g.d, sk = d.skins[0], N = sk.joints.length, nos = d.nodes.slice(0, N), pai = Array(N).fill(-1), I = g.a(sk.inverseBindMatrices), geos = {};
  nos.forEach((n, i) => (n.children || []).forEach(c => { pai[c] = i; }));
  for (const m of d.meshes) {
    const p = m.primitives[0], A = p.attributes, q = new THREE.BufferGeometry(), n = d.accessors[A.POSITION].count; q.setIndex(g.attr(p.indices));
    for (const [a, b] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['uv', 'TEXCOORD_0'], ['color', 'COLOR_0'], ['mat', '_MAT'], ['skinIndex', 'JOINTS_0'], ['skinWeight', 'WEIGHTS_0']]) if (A[b] !== undefined) q.setAttribute(a, g.attr(A[b]));
    if (!q.attributes.color) q.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(n * 3).fill(255), 3, true));
    q.boundingSphere = new THREE.Sphere(v3(0, 3.2, -.8), 8.5); geos[m.name] = q;
  }
  return { nos, pai, geos, tex, inv: nos.map((_, i) => new THREE.Matrix4().fromArray(I, i * 16)) };
}
function bicho3d(M) {
  const mat = matCorpo(), r = novoBicho(mat, { esc: 1, altura: 6 }), { g, J } = r, B = M.nos.map(n => { const b = new THREE.Bone(); b.name = n.name; b.position.fromArray(n.translation); if (n.rotation) b.quaternion.fromArray(n.rotation); J[n.name] = b; return b; });
  B.forEach((b, i) => (M.pai[i] < 0 ? g : B[M.pai[i]]).add(b)); g.updateMatrixWorld(true); const esq = new THREE.Skeleton(B, M.inv.map(m => m.clone()));
  const veste = (q, op) => { const m = matCorpo(Object.assign({ skinning: true }, op)); m.userData.flash = mat.userData.flash; const s = new THREE.SkinnedMesh(q, m); s.castShadow = s.receiveShadow = true; g.add(s); s.bind(esq, new THREE.Matrix4()); return s; };
  r.pele = veste(M.geos.corpo, Object.assign({ map: M.tex.cor }, M.tex.rel ? { normalMap: M.tex.rel, normalScale: new THREE.Vector2(1, -1) } : {})); r.acess = veste(M.geos.pecas, {}); J.quadril = J.corpo; return r;
}
function animaRex(r) {
    const J = r.J, S = r.rabo;
    r.ritmo = v => v > .4 ? 1.5 + v * .62 : 1.3; r.vMax = 6; r.animaP = (u, dt, f, L, at, t) => {
      const V = r.vai, k = at && at.k, g = at ? Math.sin(Math.pow(t, .6) * Math.PI) : 0, res = Math.sin(f * .9) * .02, an = u.sV > .3 ? L : 0; let cx = .02 + res, cy = 0, cz = Math.sin(f) * .045 * an, px = -.05 - res + Math.cos(f * 2) * .028 * an, py = 0, hx = .28, mn = .1 + Math.max(0, Math.sin(f * .5)) * .07, vel = 11, dy = 0, rab = 0, gi = 0;
      if (k === 'morde') { const a = t < .42 ? suave(t / .42) : 0, b = t >= .42 ? 1 - suave(clamp((t - .6) / .4)) : 0; px = -.05 - a * .55 + b * .85; hx = .28 - a * .1 - b * .4; mn = a * .85 + (t > .5 ? 0 : b * .6); cx += b * .22; vel = t > .42 ? 26 : 12; dy = -b * .35; }
      if (k === 'sopro') { const a = clamp(t * 5) * clamp((1 - t) * 6); px = .3 * a - (t < .2 ? .5 : 0); hx = .05; mn = .75 * a; py = (u.varre || 0); cx += .08 * a; }
      if (k === 'rabada') { gi = suave(clamp((t - .2) / .6)) * TAU; rab = Math.sin(clamp((t - .1) / .8) * Math.PI) * .13; px = .2 * g; mn = .3 * g; dy = -.3 * g; }
      if (k === 'pisa') { const a = t < .5 ? suave(t / .5) : 1 - suave(clamp((t - .5) / .14)); dy = a * .25 - (t > .55 ? .3 * (1 - t) : 0); cx -= a * .28; px -= a * .2; mn = .4; r.pisao = a; vel = 18; } else r.pisao = 0;
      if (k === 'ruge') { const a = clamp(t * 6) * clamp((1 - t) * 5), tr = Math.sin(t * 90) * .015 * a; cx -= .16 * a; px -= .32 * a; hx = -.32 * a + tr + .1; mn = .15 + .85 * a + tr; dy = .12 * a; }
      if (k === 'chifre') { cx += .2 * g; px += .5 * g; hx = .1; mn = .5 * g; }
      if (u.caido || u.morto || u.st && u.st.stun > 0) { px = .5; hx = .4; cx = .18; dy = -.5; mn = .35; }
      V('corpo', cx, cy, cz, vel); if (gi) J.corpo.rotation.y = gi % TAU; J.corpo.position.y = damp(J.corpo.position.y, 3.3 + dy - Math.abs(Math.sin(f)) * .1 * an + res, 12, dt); V('pesc', px, py + clamp(u.olhaY || 0, -.5, .5), 0, vel); V('cab', hx - (u.pitch || 0) * .4, py * .4 + clamp(u.olhaY || 0, -.4, .4) * .5, 0, vel); V('mand', mn, 0, 0, 20);
      for (const [l, s, q] of [['E', 1, 0], ['D', -1, Math.PI]]) { const a = Math.sin(f + q), b = Math.max(0, Math.cos(f + q)), pi = l === 'D' ? r.pisao || 0 : 0, ag = clamp(-dy) * .5; V('c' + l, -a * .52 * an - pi * .95 - ag - cx * .7, 0, 0, 14); V('p' + l, b * .75 * an + pi * 1 + ag * 2, 0, 0, 14); V('t' + l, -b * .55 * an + a * .3 * an - pi * .3 - ag * 1.1, 0, 0, 14); V('a' + l, .35 + Math.sin(f * .7 + q) * .1 - g * .5, 0, s * .12, 8); V('b' + l, -.35 + Math.sin(f * .9 + q) * .12, 0, 0, 8);
        if (J['d' + l]) { const x = n => J[n + l].rotation.x; J['d' + l].rotation.x = clamp(-(J.corpo.rotation.x + x('c') + x('p') + x('t')), -.95, .7) * .85; } } // os dedos ficam no chão enquanto o calcanhar sobe
      if (J.peito) { const a = Math.sin(f * (an > .1 ? 1 : .5)) * .5 + .5, e = k === 'ruge' || k === 'sopro' ? .035 : 0; J.peito.scale.set(1 + a * .022 + e, 1 + a * .016 + e, 1); } // respira
      S.forEach((o, i) => { o.rotation.y = damp(o.rotation.y, Math.sin(f * .8 - i * .42) * (.06 + .05 * an) + rab * 1.2, 9, dt); o.rotation.x = (i ? (i < 4 ? -.035 : .04) : .1) + Math.sin(f * .5 - i * .4) * .018; });
    };
    return r;
}
MODELO.gelcrexAntigo = MODELO.gelcrex;
MODELO.gelcrex = () => { const M = M3D.gelcrex; if (!M) return MODELO.gelcrexAntigo(); const r = bicho3d(M); r.rabo = Array.from({ length: 11 }, (_, i) => r.J['r' + i]); return animaRex(r); };
