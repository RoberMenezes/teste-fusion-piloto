'use strict';
// ===== Tudo pronto antes da luta =====
// Montar um corpo ou preparar um material no meio da luta para o jogo por um instante. Aqui as transformações ficam montadas e guardadas
// em RESERVA: o ensaio da tela de carga (ensaiaFase, em jogo.js) desenha o que está lá, e a transformação só pega o corpo pronto.
const FORMAS_PRONTAS = [['lightblade', 'fenix', leve => !leve && M3D.fenix, []], ['shadow', 'drake', () => M3D.drake, []], ['peter', 'peter', s => s && M3D.slicer, [true]], ['cientista', 'cientista', f => f && M3D.fera, [true]]];
// tira um corpo da reserva como se fosse novo: peças à mostra, posição e brilho voltam ao estado de quando foi montado
const guardaVis = r => { r.vis0 = []; r.tam0 = r.g.scale.x; r.g.traverse(o => r.vis0.push([o, o.visible])); return r; };
const daReserva = n => { const v = RESERVA[n]; if (!v || !v.length) return null; const r = v.pop(); r.reserva = n; for (const [o, y] of r.vis0) o.visible = y; r.g.visible = true; r.g.rotation.set(0, 0, 0); r.g.scale.setScalar(r.tam0); r.mat.userData.flash.value.set(0, 0, 0, 0); if (r.s3d) r.s3d.novo = 1; return r; };
for (const [id, k, serve] of FORMAS_PRONTAS) {
  const f = MODELO[k]; MODELO[k] = (...a) => { if (!serve(...a)) return f(...a); const n = 'forma_' + k; let r = daReserva(n); if (!r) { r = guardaVis(f(...a)); r.reserva = n; } return r; };
  const h = MODELO[id]; MODELO[id] = (...a) => a[0] ? h(...a) : daReserva('volta_' + id) || guardaVis(h(...a));
}
// o corpo normal espera guardado enquanto a transformação dura, em vez de ser jogado fora e montado de novo na volta
{ const f = transforma; transforma = function (u, o) { const r = u.rig; if (r && r.vis0 && !u.forma && !r.reserva && !u.el) r.reserva = 'volta_' + u.id; f(u, o); }; }
const TIPOS_SOLD = new Set(Object.values(TIPOS).flat());
{ const f = aqueceFormas3d; aqueceFormas3d = L => {
  f(L); for (const [id] of FORMAS_PRONTAS) { for (const r of RESERVA['volta_' + id] || []) { r.reserva = null; solta(r); } delete RESERVA['volta_' + id]; }
  for (const [id, k, serve, a] of FORMAS_PRONTAS) { const n = 'forma_' + k; if (!L.includes(id)) { for (const r of RESERVA[n] || []) { r.reserva = null; solta(r); } delete RESERVA[n]; } else if (serve(...a) && !(RESERVA[n] || []).length) solta(MODELO[k](...a)); }
  // a Viraka transforma soldados em roqueiros: três de cada tipo desta fase já ficam montados
  if (G.her.some(h => h.id === 'viraka')) for (const k of Object.keys(RESERVA)) if (TIPOS_SOLD.has(k)) { const J3 = []; for (let i = (RESERVA[k + '+'] || []).length; i < 3; i++) J3.push(MODELO.soldado(k, true)); J3.forEach(solta); }
  if (!L.includes('lightblade')) delete RESERVA._lb; else if (!RESERVA._lb) { const F = miniFenix(), g = new THREE.Group(); for (const q of F.L) g.add(new THREE.Mesh(q, F.mat)); g.add(labaredas([[v3(), v3(0, 1, 0), .1, .1]])); RESERVA._lb = [{ g }]; } // mini fênix e asas de fogo
}; }
