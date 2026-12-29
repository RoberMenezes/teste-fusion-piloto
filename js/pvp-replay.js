'use strict';
// ===== Gravador da luta: guarda os movimentos reais dos últimos segundos. Serve para o lance de quem derrotou você e para o melhor momento do MVP =====
const Grava = {
  on: false, q: [], hz: 20, dura: 9.5, ac: 0, ev: null, base: null, mudo: false, tocando: false,
  inicia() { this.q = []; this.ac = 0; this.on = true; this.mudo = this.tocando = false; this.hz = QL ? 20 : 12; this.ev = { e: [], l: [], s: [], n: [] }; this.base = new Set(cena.children); if (G.cena.carga) this.base.delete(G.cena.carga); for (const u of G.us) if (u.rig) this.base.delete(u.rig.g); },
  para() { this.on = false; this.mudo = this.tocando = false; },
  passo(dt) { if (!this.on) return; this.ac += dt; if (this.ac < 1 / this.hz) return; this.ac %= 1 / this.hz; this.q.push(this.foto()); while (this.q.length && this.q[0].t < G.t - this.dura) this.q.shift(); },
  // pontos móveis do boneco: ossos (giro e lugar) e peças (também tamanho e se aparece)
  nos(r) { if (r._nos && r._nosN === r.g.children.length) return r._nos; const B = [], O = []; r.g.traverse(o => { if (o === r.g) return; if (o.isBone) B.push(o); else O.push(o); }); r._nosN = r.g.children.length; return r._nos = { B, O }; },
  pose(r) {
    const { B, O } = this.nos(r), g = r.g, b = new Float32Array(B.length * 7), o = new Float32Array(O.length * 10), v = new Uint8Array(O.length); let i = 0;
    for (const x of B) { const q = x.quaternion, p = x.position; b[i++] = q.x; b[i++] = q.y; b[i++] = q.z; b[i++] = q.w; b[i++] = p.x; b[i++] = p.y; b[i++] = p.z; } i = 0;
    O.forEach((x, k) => { const q = x.quaternion, p = x.position, s = x.scale; o[i++] = q.x; o[i++] = q.y; o[i++] = q.z; o[i++] = q.w; o[i++] = p.x; o[i++] = p.y; o[i++] = p.z; o[i++] = s.x; o[i++] = s.y; o[i++] = s.z; v[k] = x.visible ? 1 : 0; });
    return { r, x: g.position.x, y: g.position.y, z: g.position.z, ry: g.rotation.y, s: g.scale.x, B, O, b, o, v, vis: g.visible };
  },
  solta(o) { const p = o.position, q = o.quaternion, s = o.scale, m = o.material, d = { o, p: [p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z], vis: o.visible, op: m && m.transparent && m.opacity !== undefined ? m.opacity : -1, u: m && m.uniforms && m.uniforms.t ? m.uniforms.t.value : null, k: null }; if (o.children.length) { d.k = []; for (const f of o.children) if (d.k.length < 16) d.k.push(this.solta(f)); } return d; },
  soltos() { const R = new Set(); for (const u of G.us) if (u.rig) R.add(u.rig.g); const L = []; for (const o of cena.children) if (!this.base.has(o) && !R.has(o) && L.length < 160) L.push(this.solta(o)); return L; },
  foto() { const U = []; for (const u of G.us) if (u.rig && !u.morto) U.push({ u, p: this.pose(u.rig), x: u.pos.x, y: u.pos.y, z: u.pos.z, yaw: u.yaw, pit: u.pitch || 0, alt: u.alt, esc: u.rig.esc, vida: u.vida / u.max, caido: !!u.caido, h: u.tipo === 'heroi' ? this.dados(u) : null }); const e = this.ev; this.ev = { e: [], l: [], s: [], n: [] }; const P = G.pvp; return { t: G.t, u: U, s: this.soltos(), ev: e, P: { pct: [...P.pct], dono: P.dono, cap: P.cap, capL: P.capL, n: [...P.n], disp: P.disp, t: P.t, est: P.est, ultima: P.ultima, vit: P.vit, aberta: P.aberta, e: P.e ? { ...P.e } : null } }; },
  dados(u) { const d = Object.assign({}, u); d.eu = u; d.cd = Object.assign({}, u.cd); d.st = Object.assign({}, u.st); if (u.tempF) d.tempF = { t: u.tempF.t }; if (u.hold) d.hold = { t: u.hold.t, k: u.hold.k, h: u.hold.h }; return d; }, // o que estava na tela dele: vida, recargas, munição
  clip(a, b) { return this.q.filter(f => f.t >= a && f.t <= b); }
};
{ // tudo o que brilha e faz som também entra na gravação
  const em = FX.emite; let n = 0; FX.emite = function (s, p, vx, vy, vz, cor, tam, vida, o) { if (Grava.on && !Grava.tocando) { const L = Grava.ev.e; if (L.length < (QL ? 260 : 40) && (QL || ++n % 3 === 0)) L.push([s === this.brilho, p.x, p.y, p.z, vx, vy, vz, cor.r, cor.g, cor.b, tam, vida, o]); if (Grava.mudo) return; } em.call(this, s, p, vx, vy, vz, cor, tam, vida, o); };
  const lu = FX.luz; FX.luz = function (p, cor, i, d) { if (Grava.on && !Grava.tocando) { if (Grava.ev.l.length < 12) Grava.ev.l.push([p.x, p.y, p.z, cor, i, d]); if (Grava.mudo) return; } lu.call(this, p, cor, i, d); };
  const to = Som.toca; Som.toca = function (n, v, p, tom) { if (Grava.on && !Grava.tocando && J.modo !== 'pausa') { const q = p || this.lp && this.lp.t === G.t && this.lp.p; if (Grava.ev.s.length < 24 && !['clique', 'ok', 'aviso'].includes(n)) Grava.ev.s.push([n, v, q ? { x: q.x, y: q.y, z: q.z } : null, tom]); if (Grava.mudo && !Som.livre) return; } to.call(this, n, v, p, tom); };
}
// ----- quem mostra uma gravação -----
const _ra = new THREE.Quaternion(), _rb = new THREE.Quaternion(), _rc = new THREE.Color(), _rp = v3();
function poeNos(L, a, b, k, n, vis) { // mistura duas fotos, para o movimento ficar liso
  const A = a.a, B = b && b.a.length === A.length ? b.a : A; for (let i = 0, j = 0; i < L.length; i++, j += n) { const x = L[i]; if (vis) x.visible = !!vis[i]; if (!x.matrixAutoUpdate) continue; _ra.set(A[j], A[j + 1], A[j + 2], A[j + 3]); if (B !== A) _ra.slerp(_rb.set(B[j], B[j + 1], B[j + 2], B[j + 3]), k); x.quaternion.copy(_ra); x.position.set(lerp(A[j + 4], B[j + 4], k), lerp(A[j + 5], B[j + 5], k), lerp(A[j + 6], B[j + 6], k)); if (n > 7) x.scale.set(A[j + 7], A[j + 8], A[j + 9]); }
}
function poePose(p, q, k) { const g = p.r.g, i = q && q.r === p.r ? q : null, l = i || p; g.position.set(lerp(p.x, l.x, k), lerp(p.y, l.y, k), lerp(p.z, l.z, k)); g.rotation.set(0, p.ry + angDif(p.ry, l.ry) * k, 0); g.scale.setScalar(p.s); g.visible = p.vis; poeNos(p.B, { a: p.b }, i && { a: i.b }, k, 7); poeNos(p.O, { a: p.o }, i && { a: i.o }, k, 10, p.v); }
function poeSolto(d, e, k) { const o = d.o, a = d.p, b = e ? e.p : a; o.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); _ra.set(a[3], a[4], a[5], a[6]); if (e) _ra.slerp(_rb.set(b[3], b[4], b[5], b[6]), k); o.quaternion.copy(_ra); o.scale.set(lerp(a[7], b[7], k), lerp(a[8], b[8], k), lerp(a[9], b[9], k)); o.visible = d.vis; if (d.op >= 0) o.material.opacity = e && e.op >= 0 ? lerp(d.op, e.op, k) : d.op; if (d.u !== null) o.material.uniforms.t.value = d.u; if (d.k) d.k.forEach((f, i) => poeSolto(f, e && e.k && e.k[i] && e.k[i].o === f.o ? e.k[i] : null, k)); }
class Passa {
  constructor(fr) { this.f = fr; this.t = fr.length ? fr[0].t : 0; this.i = 0; this.todos = new Set(); this.rigs = new Set(); for (const f of fr) { for (const d of f.s) this.todos.add(d.o); for (const u of f.u) this.rigs.add(u.p.r); } }
  get fim() { return !this.f.length || this.t >= this.f[this.f.length - 1].t; }
  anda(dt) { const F = this.f; this.t += dt; Grava.tocando = true; try { while (this.i < F.length - 1 && F[this.i + 1].t <= this.t) { this.i++; const v = F[this.i].ev; for (const e of v.e) FX.emite(e[0] ? FX.brilho : FX.fumo, { x: e[1], y: e[2], z: e[3] }, e[4], e[5], e[6], { r: e[7], g: e[8], b: e[9] }, e[10], e[11], e[12]); if (this.aoDano) for (const d of v.n) this.aoDano(d); for (const l of v.l) FX.luz({ x: l[0], y: l[1], z: l[2] }, l[3], l[4], l[5]); for (const s of v.s) Som.toca(s[0], s[1], s[2] || undefined, s[3]); } } finally { Grava.tocando = false; } const a = F[this.i], b = F[Math.min(F.length - 1, this.i + 1)]; this.k = b === a ? 0 : clamp((this.t - a.t) / (b.t - a.t)); this.a = a; this.b = b; }
  de(u) { const a = this.a.u.find(x => x.u === u), b = this.b.u.find(x => x.u === u) || a, k = this.k; if (!a) return null; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: a.yaw + angDif(a.yaw, b.yaw) * k, pit: lerp(a.pit, b.pit, k), alt: a.alt, esc: a.esc, vida: a.vida, caido: a.caido }; }
  // mostra a gravação por cima da luta de agora e devolve como desfazer
  veste() {
    const { a, b, k } = this, vivos0 = G.us.filter(u => u.rig).map(u => ({ u, p: Grava.pose(u.rig), x: u.pos.x, y: u.pos.y, z: u.pos.z, c: u.caido })), sol0 = Grava.soltos().map(d => (d.vv = d.o.visible, d)), postos = [];
    for (const v of vivos0) v.u.rig.g.visible = false; for (const d of sol0) d.o.visible = false;
    const Mb = new Map(b.s.map(d => [d.o, d])); for (const d of a.s) { if (d.o.parent !== cena) { if (d.o.parent) continue; cena.add(d.o); postos.push(d.o); } poeSolto(d, Mb.get(d.o), k); }
    for (const q of a.u) { const e = b.u.find(x => x.u === q.u), g = q.p.r.g; if (g.parent !== cena) { if (g.parent) continue; cena.add(g); postos.push(g); } poePose(q.p, e && e.p, k); if (q.p.r.m3d && !q.p.r.leve) { pecasLeves(q.p.r); poeNivel(q.p.r, 0); } if (q.u.rig) { q.u.pos.set(lerp(q.x, e ? e.x : q.x, k), lerp(q.y, e ? e.y : q.y, k), lerp(q.z, e ? e.z : q.z, k)); q.u.caido = q.caido; } }
    return () => { for (const o of postos) cena.remove(o); for (const d of sol0) { if (d.o.parent === cena) poeSolto(d, null, 0); d.o.visible = d.vv; } for (const v of vivos0) { poePose(v.p, null, 0); v.u.pos.set(v.x, v.y, v.z); v.u.caido = v.c; } };
  }
  larga() { const G0 = new Set(Object.values(GEO)), M0 = new Set(Object.values(MATP)); for (const o of this.todos) if (!o.parent) o.traverse(x => { if (x.geometry && !G0.has(x.geometry)) x.geometry.dispose(); if (x.material && x.material.dispose && !M0.has(x.material) && x.material !== _mm && !Object.values(GEO).includes(x.material)) x.material.dispose(); }); this.todos.clear(); }
}
