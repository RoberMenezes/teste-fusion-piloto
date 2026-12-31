'use strict';
// ===== Fênix do Light Blade com pele contínua e penas de verdade =====
// O corpo vem pronto de modelos3d/fenix-*: antes ela era montada pena por pena na hora da transformação, e isso parava o jogo.
// Tamanho, vida, golpes e alcance continuam em dlc3-herois.js. As mini fênix usam o corpo pequeno antigo, e sem o arquivo a grande também.
HEROIS3D.fenix = { tarde: 1, bicho: 1 };
{ const f = carregaBicho; carregaBicho = async (id, alta) => { if (id !== 'fenix') return f(id, alta); const [, pena] = await Promise.all([f(id, alta), leImagem('modelos3d/fenix-pena' + (alta ? '' : '-leve') + '.png', 1, alta, 1)]), M = M3D[id + (alta ? '-alta' : '-leve')]; pena.wrapS = pena.wrapT = THREE.ClampToEdgeWrapping; if (M.tex.pena) pena.dispose(); else M.tex.pena = pena; for (const k in M.geos) M.geos[k].boundingSphere = new THREE.Sphere(v3(0, 1.3, 0), 3.4); }; }
MODELO.fenixAntiga = MODELO.fenix;
let _chamaPele = null; // o mesmo fogo de matChama, preso aos ossos: uma peça só em vez de quarenta
const matChamaPele = () => _chamaPele || (_chamaPele = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, skinning: true, uniforms: matChama().uniforms, fragmentShader: matChama().fragmentShader,
  vertexShader: 'attribute vec3 uvs;varying vec3 u;uniform float t;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){u=uvs;\n#include <skinbase_vertex>\nvec3 transformed=position;float k=uvs.y*uvs.y;transformed.x+=sin(t*7.+uvs.z*9.+uvs.y*4.)*.045*k;transformed.y+=cos(t*6.+uvs.z*7.)*.03*k;\n#include <skinning_vertex>\n#include <project_vertex>\n}' }));
function fogoFenix(M) { // labaredas nas pontas das asas, na crista e nas plumas
  if (M.fogo) return M.fogo; const L = [], O = [], id = {}; M.nos.forEach((n, i) => { id[n.name] = i; }); const poe = (o, d, c, w, osso) => { L.push([o, d, c, w]); O.push(id[osso]); }, n = QL ? 9 : 5;
  for (const [l, s] of [['E', 1], ['D', -1]]) for (let i = 0; i < n; i++) { const g = lerp(.45, .98, i / (n - 1)), x = .16 + g * 1.62, a = g < .68 ? lerp(.3, .62, (g - .45) / .23) : lerp(.62, 1.36, (g - .68) / .3), c = lerp(.85, 1.15, g); poe(v3(s * (x + Math.sin(a) * c * .80), 1.71 - Math.cos(a) * c * .80, -.03), v3(s * Math.sin(a), -Math.cos(a) + .10, -.10), .46, .17, (x > 1.37 ? 'm' : 'b') + l); }
  for (const x of [-.7, 0, .7]) poe(v3(x * .11, 2.36, -.20), v3(x * .3, .4, -1), .36, .13, 'cab');
  for (let k = 0; k < 5; k++) { const c = [1.55, 1.95, 2.35, 1.95, 1.55][k]; for (let j = 2; j < 5; j++) poe(v3((k - 2) * .04 + (j % 2 ? .05 : -.05), 1.01 - c * (j + .2) / 5, -.10), v3(j % 2 ? .4 : -.4, -1, -.2), .34, .15, 'r' + k + j); }
  const m = labaredas(L), q = m.geometry, N = q.attributes.position.count, J = new Uint8Array(N * 4), W = new Float32Array(N * 4), v = N / L.length; for (let i = 0; i < N; i++) { J[i * 4] = O[i / v | 0]; W[i * 4] = 1; } q.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); q.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); q.boundingSphere = M.geos.corpo.boundingSphere; return M.fogo = q;
}
MODELO.fenix = leve => {
  const M = !leve && M3D.fenix; if (!M || !M.tex.pena) return MODELO.fenixAntiga(leve); const r = bicho3d(M), J = r.J, V = r.vai, esq = r.pele.skeleton; Object.assign(r, { tipo: 'fenix', esc: 3, altura: 5, vMax: 9, ritmo: v => 5 + v * .22 }); J.bD = J.mand;
  const pm = matCorpo({ skinning: true, map: M.tex.pena, alphaTest: .34 }); pm.userData.flash = r.mat.userData.flash; const pe = r.penas = new THREE.SkinnedMesh(M.geos.penas, pm); pe.castShadow = pe.receiveShadow = true; r.g.add(pe); pe.bind(esq, new THREE.Matrix4());
  const fo = new THREE.SkinnedMesh(fogoFenix(M), matChamaPele()); fo.renderOrder = 5; fo.userData.chama = 1; r.g.add(fo); fo.bind(esq, new THREE.Matrix4());
  r.rabo = Array.from({ length: 5 }, (_, k) => Array.from({ length: 5 }, (_, i) => J['r' + k + i]));
  r.animaP = (u, dt, f, L, at, t) => {
    // a asa desce com força e aberta, e sobe mais rápida e dobrada; a mão chega depois do braço
    const bat = x => Math.sin(x + .38 * Math.sin(x)), b = bat(f), b2 = bat(f - .7), b3 = bat(f - 1.35), sobe = Math.max(0, Math.cos(f)), g = at ? Math.sin(Math.pow(t, .55) * Math.PI) : 0, inc = L * .75, k = 16, tonto = u.st && u.st.stun > 0 ? 1 : 0;
    const gi = clamp(angDif(r.ya === undefined ? u.yaw || 0 : r.ya, u.yaw || 0) / Math.max(dt, .001), -4, 4); r.ya = u.yaw || 0; r.gi = damp(r.gi || 0, gi, 5, dt); // inclina nas curvas
    J.corpo.position.y = 1.45 - b * .075; V('corpo', .16 + inc - g * .3, 0, (u.sGi || 0) * .03 - r.gi * .07, 7);
    for (const [l, s] of [['E', 1], ['D', -1]]) {
      const c = s * r.gi * .03; V('a' + l, -.1, -s * (b * .46 - .10 + g * .45), s * (.36 + b * .46 + g * .35) + c, k); V('b' + l, 0, -s * (b2 * .30 + g * .1 + sobe * .10), s * (-.10 + b2 * .30 - sobe * .20 + g * .2), k); V('m' + l, 0, -s * (b3 * .36), s * (-.18 + b3 * .30 - sobe * .16 + g * .3), k);
      V('c' + l, .3 + L * .9 - g * .9 + b * .05, 0, 0, 8); V('p' + l, .3 + L * .5 - g * .3, 0, 0, 8);
    }
    V('pesc', .22 - inc * .45 + g * .25 + tonto * .4, r.gi * .05, 0, 9); V('cab', -.12 - inc * .4 - (u.pitch || 0) * .5 + b * .05, r.gi * .07 + Math.sin(f * .19) * .10 * (1 - L), Math.sin(f * .13) * .05 * (1 - L), 9); V('mand', at ? .55 * g + .1 : .03 + tonto * .3, 0, 0, 18); V('leque', .62 - inc * .4 + b * .08, 0, 0, 8);
    r.rabo.forEach((R, q) => { const c = q - 2; R.forEach((o, i) => { o.rotation.x = i ? .09 - .11 * L + Math.sin(f * .5 - i * .85 + q) * .10 : .62 - inc * .5 + b * .05 + Math.abs(c) * .06; o.rotation.z = i ? Math.sin(f * .42 - i * .9 + q * 1.3) * .11 - c * .025 : c * .20 - r.gi * .04; }); });
  };
  return r;
};
