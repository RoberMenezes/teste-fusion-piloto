'use strict';
// ===== Tecidos: capas, casacos, mantos e saias balançam com mola (atrasam na arrancada, passam do ponto na parada, abrem no giro e na queda) e ondulam no vento =====
// a conta da mola é uma só por personagem; quem dobra o pano é a placa de vídeo
const PANOS = { mola: 8.5, freio: .34, arrasto: .050, max: .46 };
function vestePano(r) { // só quem tem roupa solta entra aqui
  const s = r.acess, m = s.material, p = r.pano = { x: 0, z: 0, vx: 0, vz: 0, a: 0, va: 0, t: rnd(20), px: 0, py: 0, pz: 0, yaw: 0, novo: 1, w: 0, u: { uPano: { value: new THREE.Vector4() }, uVento: { value: 0 } } };
  m.userData.pano = p.u; m.defines.PANO = 1; m.needsUpdate = true;
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, skinning: true, side: THREE.DoubleSide }); d.defines = { PANO: 1 }; d.onBeforeCompile = k => { Object.assign(k.uniforms, p.u); k.vertexShader = k.vertexShader.replace('#include <common>', '#include <common>\n' + PANO_V).replace('#include <skinning_vertex>', '#include <skinning_vertex>\n' + PANO_P); }; s.customDepthMaterial = d; // a sombra acompanha o pano
}
function movePano(r, u, dt) {
  const p = r.pano, g = r.g, P = g.position; dt = Math.min(dt, .05); if (!(dt > 0)) return; let dx = P.x - p.px, dy = P.y - p.py, dz = P.z - p.pz, dg = g.rotation.y - p.yaw; dg = Math.atan2(Math.sin(dg), Math.cos(dg)); p.px = P.x; p.py = P.y; p.pz = P.z; p.yaw = g.rotation.y; if (p.novo || dx * dx + dz * dz > 6) { dx = dy = dz = dg = 0; p.novo = 0; } // nasceu ou atravessou um portal: não estica
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), e = 1 / ((r.esc || 1) * dt), vx = (dx * c - dz * s) * e, vz = (dx * s + dz * c) * e, vy = dy * e, gi = dg / dt, V = Math.hypot(vx, vz), k = u.caido ? 0 : 1;
  let ax = -vx * PANOS.arrasto - gi * .018, az = -vz * PANOS.arrasto; const L = Math.hypot(ax, az); if (L > PANOS.max) { ax *= PANOS.max / L; az *= PANOS.max / L; } const ab = clamp(Math.abs(gi) * .012 + Math.max(0, -vy) * .035 - Math.max(0, vy) * .01, -.03, .30);
  const w = PANOS.mola, z = 2 * PANOS.freio * w, n = dt > .02 ? 3 : 2, h = dt / n; for (let i = 0; i < n; i++) { p.vx += ((ax * k - p.x) * w * w - z * p.vx) * h; p.x += p.vx * h; p.vz += ((az * k - p.z) * w * w - z * p.vz) * h; p.z += p.vz * h; p.va += ((ab * k - p.a) * w * w - z * 1.6 * p.va) * h; p.a += p.va * h; }
  p.t = (p.t + dt * (2.2 + Math.min(V, 9) * .9)) % (TAU * 10); p.w = damp(p.w, u.caido ? 0 : .010 + Math.min(V, 9) * .0024, 5, dt); p.u.uPano.value.set(clamp(p.x, -.56, .56), clamp(p.z, -.56, .56), clamp(p.a, -.05, .4), p.t); p.u.uVento.value = p.w;
}
{ const f = corpo3d; corpo3d = function (M, o, cara) { const r = f(M, o, cara); if (r.acess && r.acess.geometry.userData.pano) { vestePano(r); const s = r.segue; r.segue = (u, dt) => { s(u, dt); movePano(r, u, dt); }; } return r; }; }
