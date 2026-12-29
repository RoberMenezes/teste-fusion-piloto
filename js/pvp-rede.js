'use strict';
// ===== PvP pela internet, sem conta: um serviço gratuito (PeerJS) só apresenta os jogadores e o jogo de um fala direto com o do outro =====
// Quem abre a sala é o anfitrião: manda na vida, nos nocautes, no placar e nos heróis do computador. Cada pessoa manda na posição e nos golpes do próprio herói.
const REDE = { pre: 'tfpvp1-s', salas: 6, lib: ['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js', 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'], espera: 40 };
let REP = false; // verdade enquanto repete aqui algo que aconteceu no jogo de outra pessoa
const NET = { on: false, host: false, jogo: false, f: 0, ev: [], rel: [], cs: new Map(), gente: [], fase: '', slot: 0, peer: null, c: null, n: 0 };
const r2 = x => Math.round(x * 100) / 100, slotDe = u => ((u.lado ^ NET.f) << 2) + u.vaga, noSlot = s => G.eq && G.eq[(s >> 2 & 1) ^ NET.f][s & 3], num = (x, d = 0) => Number.isFinite(x) ? x : d, nickR = t => String(t || 'Jogador').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 20) || 'Jogador', idOk = id => TODOS_PV().includes(id);
document.body.insertAdjacentHTML('beforeend', `<section id="pvB" class="tl" hidden><h2>Jogar online</h2><p id="ntT" aria-live="polite"></p><div class="bts"><button class="bt pri" id="ntR" hidden>Tentar de novo</button><button class="bt" id="ntC" hidden>Jogar contra o computador</button><button class="bt" id="ntX">Cancelar</button></div></section><div id="ntS" hidden><div></div><b aria-live="polite"></b><div></div><button class="bt mi" id="ntV">Sair da sala</button></div>`);
const telaRede = (t, erro) => { $('#menu').hidden = $('#pvG').hidden = $('#pvpR').hidden = $('#selecao').hidden = true; $('#pvB').hidden = false; $('#ntT').textContent = t; $('#ntR').hidden = $('#ntC').hidden = !erro; $('#ntX').textContent = erro ? 'Voltar' : 'Cancelar'; };
const codigoRede = () => { try { return Conta.limpo(localStorage.getItem('tfpiloto_time') || '').slice(0, 20); } catch (e) { return ''; } };

// ----- achar uma sala -----
async function libRede() { for (const u of REDE.lib) { if (window.Peer) return; await new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = s.onerror = ok; document.head.append(s); }); } if (!window.Peer) throw Error('sem biblioteca'); }
const novoPeer = id => new Promise((ok, no) => { const p = id ? new Peer(id, window.redeTeste || {}) : new Peer(window.redeTeste || {}), t = setTimeout(() => { p.destroy(); no(Error('demorou')); }, 12000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { if (!p.open) { clearTimeout(t); p.destroy(); no(e); } }); });
const preR = () => NET.rk ? REDE.pre.replace(/-s$/, '-r-s') : REDE.pre; // a ranqueada tem salas só dela
async function jogaOnline(rk) {
  Som.ligar(); NET.sai(); NET.rk = rk === true; const v = ++NET.n, vale = () => { if (v !== NET.n) throw Error('cancelado'); }; J.modo = 'menu'; $('#pvB h2').textContent = NET.rk ? 'Ranqueada' : 'Jogar online'; telaRede('Procurando jogadores…'); let p = null;
  try {
    await libRede(); vale(); p = await novoPeer(); vale(); NET.peer = p;
    for (let volta = 0; volta < 4; volta++) {
      const { salas, livres } = await olhaSalas(p); vale(); const g = codigoRede(), nota = s => (g && s.i.gr.includes(g) ? 1000 : 0) + (s.i.fase === 'sala' ? 100 : 0) + s.i.n - (NET.rk ? Math.min(90, Math.abs(s.i.p - Rank.le().p) / 25) : 0); salas.sort((a, b) => nota(b) - nota(a)); const boa = salas.find(s => s.i.livres > 0); for (const s of salas) if (s !== boa) s.c.close();
      if (boa) return entraSala(boa);
      let abriu = null; for (const s of livres) { try { abriu = await novoPeer(preR() + s); break; } catch (e) { if (e.type !== 'unavailable-id') throw e; break; } } vale();
      if (abriu) { p.destroy(); return abreSala(abriu); } await new Promise(r => setTimeout(r, 400 + Math.random() * 900)); vale();
    }
    throw Error('sem vaga');
  } catch (e) { if (p && NET.peer === p) NET.sai(); if (v !== NET.n && e.message === 'cancelado') return; console.warn('rede', e.type || e.message); telaRede(e.message === 'sem vaga' ? 'Todas as salas estão cheias agora. Tente de novo daqui a pouco.' : 'Não consegui ligar com os outros jogadores. Confira a internet e tente de novo.', true); }
}
function olhaSalas(p) { return new Promise(ok => { const salas = [], livres = [], cs = []; let falta = REDE.salas, fim = 0; const pronto = () => { if (fim) return; fim = 1; clearTimeout(t); p.off('error', er); for (const c of cs) if (!salas.some(s => s.c === c)) c.close(); ok({ salas, livres: livres.sort() }); }, conta = () => { if (--falta <= 0) pronto(); }, er = e => { const m = /-s(\d)/.exec(e.message || ''); if (e.type === 'peer-unavailable' && m) { livres.push(+m[1]); conta(); } }, t = setTimeout(pronto, 7000); p.on('error', er);
  for (let s = 1; s <= REDE.salas; s++) { const c = p.connect(preR() + s, { reliable: true, serialization: 'json' }); cs.push(c); c.once('data', d => { if (d && d.t === 'info' && Array.isArray(d.gr)) { salas.push({ c, i: { n: num(d.n), livres: num(d.livres), fase: d.fase, gr: d.gr.map(String), p: num(d.p) } }); conta(); } }); } }); }
const euRede = () => ({ nick: nickR(Conta.eu && Conta.eu.nick), nv: nvDe(J.pvpH || 'megafire'), g: codigoRede(), p: Rank.le().p });

// ----- a sala, do lado do anfitrião -----
const vagasR = () => { const o = new Set(NET.gente.map(g => g.slot)); return [0, 1, 2, 3, 4, 5, 6, 7].filter(s => !o.has(s)); };
function lugarR(g) { const L = vagasR(), n = t => NET.gente.filter(x => x.slot >> 2 === t).length, am = g && NET.gente.find(x => x.g === g && L.some(s => s >> 2 === x.slot >> 2)); const t = am ? am.slot >> 2 : n(0) <= n(1) ? 0 : 1, s = L.filter(s => s >> 2 === t); return (s.length ? s : L)[0]; }
function abreSala(p) {
  Object.assign(NET, { on: true, host: true, jogo: false, f: 0, peer: p, fase: 'sala', cs: new Map(), gente: [], ev: [], rel: [], ate: performance.now() + (NET.rk ? 60 : REDE.espera) * 1000, mapa: '' }); const e = euRede(); NET.gente.push({ c: null, slot: 0, nick: e.nick, nv: e.nv, g: e.g, p: e.p, id: null }); NET.slot = 0; { const L = MAPAS_PVP.filter(m => m.id !== J.pvpUlt); NET.mapa = L[Math.random() * L.length | 0].id; } NET.at = Math.random() * 2 | 0;
  p.on('connection', c => { const o = { c, vis: performance.now(), pronto: false, fila: [] }; c.on('open', () => c.send({ t: 'info', n: NET.gente.length, p: NET.gente.reduce((a, g) => a + g.p, 0) / NET.gente.length, livres: fechadaR() ? 0 : vagasR().length, fase: NET.fase, gr: [...new Set(NET.gente.map(g => g.g).filter(Boolean))] })); c.on('data', d => { try { ouveHost(o, d); } catch (e) { console.warn('rede', e); } }); c.on('close', () => saiuR(o)); c.on('error', () => saiuR(o)); }); p.on('disconnected', () => { if (NET.peer === p && !p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (e) { } }, 1500); }); p.on('error', e => console.warn('rede', e.type)); entrouSala();
}
const fechadaR = () => NET.fase === 'fim' || NET.rk && NET.fase !== 'sala'; // na ranqueada ninguém entra no meio
function ouveHost(o, d) {
  if (!d || !NET.on) return; o.vis = performance.now(); const g = o.g;
  if (d.t === 'oi' && !g) { if (!vagasR().length || fechadaR()) return o.c.close(); const x = { c: o, slot: lugarR(String(d.g || '')), nick: nickR(d.nick), nv: clamp(num(d.nv, 1) | 0, 1, 75), g: String(d.g || '').slice(0, 20), p: clamp(Math.trunc(num(d.p)), 0, 99999), id: null }; o.g = x; NET.gente.push(x); NET.cs.set(o.c.peer, o); Som.toca('ok'); mandaSala(); return; }
  if (!g) return; if (d.t === 'h') { if (!idOk(d.id) || !livreR(d.id, g.slot)) return o.c.send({ t: 'nao' }); g.id = d.id; g.nv = clamp(num(d.nv, 1) | 0, 1, 75); if (NET.fase === 'sala') return mandaSala(); if (!o.ini) { o.ini = 1; o.c.send(pacoteIni(g, true)); } return; }
  if (d.t === 'pronto') { o.pronto = true; if (!NET.jogo) return; assumeR(g); return; }
  if (d.t === 'u' && NET.jogo && o.pronto) { const u = noSlot(g.slot); if (Array.isArray(d.p) && d.p[0] === g.slot) recebePos(u, d.p); if (Array.isArray(d.E)) for (const e of d.E.slice(0, 200)) { if (!Array.isArray(e)) continue; if ('aeqcsxgb'.includes(e[1]) && e[0] === g.slot) { golpeR(u, e); NET.rel.push([o, e]); } else pedidoR(g, u, e); } }
}
const livreR = (id, slot) => !NET.gente.some(x => x.slot !== slot && x.slot >> 2 === slot >> 2 && x.id === id) && !(NET.jogo && G.eq[slot >> 2].some(u => u.vaga !== (slot & 3) && !u.pc && (u.troca || u.id) === id));
function assumeR(g) { // a pessoa entra no lugar do computador
  const u = noSlot(g.slot); u.rem = true; u.pc = false; u.nick = g.nick; u.nivel = g.nv; u.net = null; NET.ev.push(['P', g.slot, g.nick, g.nv]); if (g.id && u.id !== g.id) { const rep = G.eq[u.lado].find(h => h !== u && h.id === g.id); if (rep) { rep.troca = u.id; nasce(rep); } u.troca = g.id; } if (G.pvp.t > 1 || u.troca) { nasce(u); } NET.cheio = 1; if (G.pvp.t > 1) chegouR(u, 1);
}
function chegouR(u, on, n = u.nick) { grandePv('', `${n} ${on ? 'entrou' : 'saiu'}${u.lado ? ' no outro time' : ' no seu time'}`.replace('saiu no', 'saiu do'), 2.2); }
function saiuR(o) { if (o.fora) return; o.fora = 1; NET.cs.delete(o.c.peer); const g = o.g; if (!g) return; NET.gente = NET.gente.filter(x => x !== g); try { o.c.close(); } catch (e) { } if (NET.fase === 'sala') return mandaSala(); if (!NET.jogo || !o.pronto) return; const u = noSlot(g.slot); if (!u || !u.rem) return; NET.ev.push(['P', g.slot, '', u.nivel]); chegouR(u, 0); botR(u); }
function botR(u) { u.rem = false; u.net = null; u.pc = true; u.nick = 'Computador'; u.listaR = 0; u.hold = null; u.ia = { rota: Math.random() * 3 | 0 }; }
function mandaSala() { const L = NET.gente.map(g => ({ s: g.slot, n: g.nick, id: g.id, p: g.p })), resta = Math.max(0, (NET.ate - performance.now()) / 1000); for (const o of NET.cs.values()) o.c.send({ t: 'sala', fase: NET.fase, mapa: NET.mapa, slot: o.g.slot, L, resta }); NET.L = L; pintaSala(); }
function relogioSala() { // roda uma vez por segundo no anfitrião
  if (NET.fase !== 'sala') return; const t = performance.now(), G1 = NET.gente, ok = G1.every(g => g.id); if (ok) NET.ate = Math.min(NET.ate, t + (G1.length > 7 ? 3 : G1.length > 1 ? NET.rk ? 12 : 8 : NET.rk ? 40 : 15) * 1000); if (t >= NET.ate) return comecaHost(); mandaSala();
}
function comecaHost() {
  const T = [[], []]; for (const l of [0, 1]) { const fx = NET.gente.filter(g => g.slot >> 2 === l); for (const g of fx) if (!g.id) { const no = fx.map(x => x.id); g.id = TODOS_PV().filter(i => !no.includes(i)).sort(() => Math.random() - .5)[0]; } const tem1 = fx.map(g => g.id), resto = sorteiaTime().filter(i => !tem1.includes(i)); for (let v = 0; v < 4; v++) { const g = fx.find(g => (g.slot & 3) === v); T[l][v] = g ? g.id : null; } const extra = TODOS_PV().filter(i => !tem1.includes(i) && !resto.includes(i)).sort(() => Math.random() - .5), papel = [...resto, ...extra].sort((a, b) => falta(a) - falta(b)); function falta(i) { return H[i].papel !== 'DPS' && !tem1.some(x => H[x].papel === H[i].papel) ? 0 : 1; } for (let v = 0; v < 4; v++) if (!T[l][v]) T[l][v] = papel.shift(); }
  NET.fase = 'carga'; NET.T = T; for (const o of NET.cs.values()) { o.ini = 1; o.c.send(pacoteIni(o.g)); } comecaRede(pacoteIni(NET.gente[0]));
}
function pacoteIni(g, meio) { const T = NET.jogo ? G.eq.map(l => l.map(u => u.id)) : NET.T, N = Array.from({ length: 8 }, (_, s) => { const x = NET.gente.find(y => y.slot === s); return x && (!x.c || x.c.pronto || !meio || x === g) ? [x.nick, x.nv] : ['', clamp(20 + (s * 7 % 13), 1, 75)]; }); return { t: 'ini', mapa: NET.mapa, at: NET.at, T, N, slot: g.slot, id: g.id, meio: !!meio, R: [0, 1, 2, 3, 4, 5, 6, 7].map(s => { const x = NET.gente.find(y => y.slot === s); return x ? x.p : 0; }) }; }

// ----- a sala, do lado de quem entrou -----
function entraSala({ c }) {
  Object.assign(NET, { on: true, host: false, jogo: false, c, fase: '', ev: [], vis: performance.now(), abriu: 0, prim: 0 }); c.on('data', d => { try { ouveCli(d); } catch (e) { console.warn('rede', e); } }); const foi = () => { if (NET.c === c) perdeuR(); }; c.on('close', foi); c.on('error', foi); const e = euRede(); c.send({ t: 'oi', ...e });
}
function ouveCli(d) {
  if (!d || !NET.on) return; NET.vis = performance.now(); if (d.t === 'sala') { if (!MAPAS_PVP.some(m => m.id === d.mapa) || !Array.isArray(d.L)) return; NET.slot = d.slot & 7; NET.f = NET.slot >> 2; NET.fase = d.fase; NET.mapa = d.mapa; NET.L = d.L.map(x => ({ s: x.s & 7, n: nickR(x.n), id: idOk(x.id) ? x.id : null, p: num(x.p) })); NET.ate = performance.now() + num(d.resta) * 1000; if (!NET.abriu) { NET.abriu = 1; entrouSala(); } else pintaSala(); return; }
  if (d.t === 'nao') { NET.conf = null; Som.toca('aviso'); J.eq = []; if (!$('#selecao').hidden) { grade(); $('#ntS b').textContent = 'Alguém do seu time já escolheu esse herói'; } return; } if (d.t === 'ini') return comecaRede(d);
  if (d.t === 'u' && NET.jogo) { NET.prim = 1; for (const p of d.P || []) if (p[0] !== NET.slot) recebePos(noSlot(p[0]), p); for (const e of d.E || []) eventoCli(e); if (d.S) aplicaS(d.S); }
}
function perdeuR(txt) { // sem o anfitrião, a partida continua contra o computador
  const j = NET.jogo, sel = NET.on && !j && NET.fase !== 'fim'; NET.sai(); /* depois do fim, a sala fechar é normal */ if (j && G.pvp && G.pvp.est !== 'fim') { const P = G.pvp; P.cli = P.rede = false; for (const u of todosPv()) { u.rem = false; if (u !== G.ctrl) botR(u); } if (J.modo === 'pausa') return; grandePv('A conexão caiu', 'O computador joga no lugar dos outros', 4); } else if (sel) { clearTimeout(sorT); $('#pvpT').hidden = true; J.modo = 'menu'; document.body.classList.remove('pvpS'); telaRede(txt || 'Quem abriu a sala saiu. Procure outra partida.', true); }
}
NET.sai = function () { const { peer, c, cs } = this; Object.assign(this, { on: false, host: false, jogo: false, peer: null, c: null, cs: new Map(), gente: [], fase: '', ev: [], rel: [], conf: null, L: [] }); this.n++; $('#ntS').hidden = true; for (const o of cs.values()) try { o.c.close(); } catch (e) { } try { if (c) c.close(); } catch (e) { } if (peer) setTimeout(() => peer.destroy(), 60); };

// ----- escolha do herói com a sala à vista -----
function entrouSala() { $('#pvB').hidden = true; NET.conf = null; pintaSala(); abrePvp(m => { escolhePvp(m); $('#selP').textContent = 'No seu time ninguém repete herói. O computador completa as vagas.'; pintaSala(); }, NET.mapa); $('#ntS').hidden = false; }
function pintaSala() {
  if (!NET.on || NET.jogo) return; if (NET.host) NET.L = NET.gente.map(g => ({ s: g.slot, n: g.nick, id: g.id, p: g.p })); const L = NET.L || [], f = NET.slot >> 2, lado = l => { const q = L.filter(x => x.s >> 2 === l), n = 4 - q.length; return `<strong>${l === f ? 'Seu time' : 'Time inimigo'}</strong>${q.map(x => `<span class="${l === f ? 'a' : 'i'}">${x.id && l === f ? `<img src="${fotoPv(x.id)}" alt="">` : ''}${NET.rk ? emblema(rankDe(x.p).t) : ''}${escPv(x.n)}${x.s === NET.slot ? ' (você)' : x.id ? ' (pronto)' : ''}</span>`).join('')}${n ? `<span>${n} do computador</span>` : ''}`; }, D = $('#ntS').children; poeH2(D[0], lado(f)); poeH2(D[2], lado(1 - f));
  const s = Math.ceil(Math.max(0, (NET.ate - performance.now()) / 1000)); D[1].textContent = NET.fase === 'sala' ? L.length > 1 ? `Começa em ${s} s` : `Esperando jogadores. Começa em ${s} s` : NET.conf ? 'Entrando na partida…' : 'A partida já começou. Escolha seu herói para entrar'; const no = L.filter(x => x.s >> 2 === f && x.s !== NET.slot && x.id).map(x => x.id).join(); if (J.modo === 'selecao' && no !== NET.no) { NET.no = no; if (J.eq[0] && no.split(',').includes(J.eq[0]) && !NET.conf) J.eq = []; grade(); }
}
const poeH2 = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };
{ const f = gradePvp; gradePvp = function () { f(); if (!NET.on) return; const no = (NET.no || '').split(','); for (const b of document.querySelectorAll('#grade [data-h]')) if (no.includes(b.dataset.h)) { b.disabled = true; b.style.opacity = .3; } const b = $('#bConf'); b.textContent = NET.conf ? 'Confirmado' : 'Confirmar herói'; if (NET.conf) b.disabled = true; if (no.includes(foco)) { $('#bEsc').disabled = true; $('#bEsc').textContent = 'No seu time'; } }; }
{ const f = comecaPvp; comecaPvp = function (rep) { if (!NET.on) return f(rep); const id = J.eq[0]; if (!id || NET.conf) return; Som.toca('ok'); J.pvpH = id; if (NET.host) { if (!livreR(id, NET.slot)) return; NET.gente[0].id = id; NET.gente[0].nv = nvDe(id); NET.conf = id; relogioSala(); } else { NET.conf = id; NET.c.send({ t: 'h', id, nv: nvDe(id) }); } if (J.modo === 'selecao') grade(); }; }

// ----- começo da partida -----
function comecaRede(d) {
  if (!Array.isArray(d.T) || !d.T.flat().every(idOk)) return; clearTimeout(sorT); NET.fase = 'jogo'; NET.slot = d.slot & 7; NET.f = NET.slot >> 2; const f = NET.f, T = d.T; if (idOk(d.id)) J.pvpH = d.id; J.pvpMapa = J.pvpUlt = d.mapa; J.pvpS = true; J.dlc = false; $('#pvpT').hidden = $('#selecao').hidden = $('#ntS').hidden = $('#pvB').hidden = $('#pvpR').hidden = $('#menu').hidden = true; J.modo = 'carga'; const v = NET.n;
  espera(() => {
    const vivo = v === NET.n; montaPvp(d.mapa, T[f], T[1 - f], { inv: f, at: d.at ^ f }); const P = G.pvp; P.rede0 = true; P.euV = NET.slot & 3; G.eq.forEach((l, i) => l.forEach((u, k) => { const s = ((i ^ f) << 2) + k, [n, nv] = d.N[s] || ['', 1], eu = !i && k === P.euV; u.pc = !n && !eu; u.nick = eu ? nickPv() : n ? nickR(n) : 'Computador'; u.nivel = eu ? nvDe(u.id) : clamp(num(nv, 1), 1, 75); u.rem = vivo && !eu && (!NET.host || !!n); }));
    if (vivo) { P.rede = true; P.cli = !NET.host; NET.ev = []; NET.rel = []; NET.jogo = true; NET.vis = performance.now(); } iniciaPvp(); if (NET.rk) comecaRank(d); if (d.meio) $('#pvA').hidden = true; if (!vivo) return; NET.ev = [];
    if (NET.host) { NET.t0 = performance.now(); for (const g of NET.gente) if (g.c && !g.c.pronto) { const u = noSlot(g.slot); u.rem = true; } P.segura = () => performance.now() - NET.t0 < 45000 && [...NET.cs.values()].some(o => o.g && o.ini && !o.pronto && NET.T[o.g.slot >> 2][o.g.slot & 3] === o.g.id); } else setTimeout(() => { if (NET.on && NET.c) NET.c.send({ t: 'pronto' }); }, 0);
  });
}
{ const f = sairPvp; sairPvp = function () { NET.sai(); f(); }; } addEventListener('DOMContentLoaded', () => { const f = menu; menu = function () { if (NET.on) NET.sai(); $('#pvB').hidden = true; document.body.classList.remove('pvpS'); f(); }; }); // menu vem no último arquivo
{ const f = resultadoPvp; resultadoPvp = function (ok) { f(ok); if (!G.pvp.rede0) return; $('#pvA1').textContent = 'Jogar outra online'; $('#pvA2').hidden = true; $('#pvA1').onclick = () => { const rk = !!G.pvp.rk; sairPvp(); jogaOnline(rk); }; }; }

// ----- posição de cada herói -----
const posDe = u => { const m = u.mira || centro(u), g = u.guarda || 0; return [slotDe(u), r2(u.pos.x), r2(u.pos.y), r2(u.pos.z), r2(u.yaw), r2(u.pitch || 0), r2(m.x), r2(m.y), r2(m.z), r2(u.vel.x), r2(u.vel.y), r2(u.vel.z), (u.chao ? 1 : 0) | (u.apoiado ? 2 : 0), Math.round(u.cd.x || 0), Math.round(g), r2(u.barra || 0)]; };
function recebePos(u, p) { if (!u || !u.rem || p.length < 16 || !p.every(Number.isFinite)) return; const n = { x: p[1], y: p[2], z: p[3], yaw: p[4], pit: p[5], m: v3(p[6], p[7], p[8]), v: v3(p[9], p[10], p[11]), fl: p[12], t: performance.now(), raw: p }; if (!u.net) u.pos.set(n.x, n.y, n.z); u.net = n; u.cd.x = p[13]; if (H[u.id].guarda) u.guarda = p[14]; if (u.barra !== undefined || p[15]) u.barra = p[15]; }
function seguePv(u, dt) { // o herói de outra pessoa: segue a posição que ela manda
  const n = u.net; if (!n) return move(u, v3(), dt); const a = clamp((performance.now() - n.t) / 1000, 0, .22), x = n.x + n.v.x * a, z = n.z + n.v.z * a, y = n.fl & 2 ? n.y : n.y + n.v.y * a * .6, vy = u.vel.y, ch = u.chao; if (u.dash) move(u, v3(), dt); else if (u.trava > 0) u.trava -= dt;
  const d = Math.hypot(x - u.pos.x, z - u.pos.z, y - u.pos.y), k = d > 7 ? 1 : 1 - Math.exp(-(u.dash ? 5 : 15) * dt); u.pos.x += (x - u.pos.x) * k; u.pos.y += (y - u.pos.y) * k; u.pos.z += (z - u.pos.z) * k; u.imp.set(0, 0, 0); if (!u.dash) u.vel.copy(n.v); u.chao = !!(n.fl & 1); u.apoiado = !!(n.fl & 2); if (u.chao && !ch && vy < -7 && u.aoCairChao) u.aoCairChao();
  u.yaw += angDif(u.yaw, n.yaw) * (1 - Math.exp(-18 * dt)); u.pitch = n.pit; u.mira = u.mira ? u.mira.lerp(n.m, 1 - Math.exp(-20 * dt)) : n.m.clone(); u.enc = 0; const f = frente(u); u.frente = Math.hypot(u.vel.x, u.vel.z) > .5 && f.x * u.vel.x + f.z * u.vel.z < -.5 ? -1 : 1;
}

// ----- golpes: quem usa avisa os outros, e cada computador repete o mesmo golpe -----
const meuR = u => NET.jogo && !REP && !u.rem && u.tipo === 'heroi', avisaR = (u, k, a = 0) => { const m = u.mira || centro(u); NET.ev.push([slotDe(u), k, a, r2(m.x), r2(m.y), r2(m.z), r2(u.yaw), r2(u.pitch || 0)]); }, barraR = u => NET.jogo && u.rem && !REP;
{ const f = usaAtk; usaAtk = u => { if (barraR(u)) return false; const r = f(u); if (r && meuR(u)) avisaR(u, 'a'); return r; }; }
{ const f = usaHab; usaHab = (u, t) => { if (barraR(u)) return false; const r = f(u, t); if (r && meuR(u)) avisaR(u, t); return r; }; }
{ const f = usaUlt; usaUlt = u => { if (barraR(u)) return false; const r = f(u); if (r && meuR(u)) avisaR(u, 'x'); return r; }; }
{ const f = trocaElemento; trocaElemento = (u, el) => { if (barraR(u)) return false; const r = f(u, el); if (r && meuR(u)) avisaR(u, 'g', ORDEM_EL.indexOf(el)); return r; }; }
{ const f = trocaBala; trocaBala = u => { f(u); if (u.id === 'fraslayer' && meuR(u)) avisaR(u, 'b', u.bala || 0); }; }
{ const f = soltaHab; soltaHab = u => { if (barraR(u)) { if (u.hold && u.hold.t > u.hold.h.seg + 2) { u.hold = null; u.poseArma = null; u.brilho = null; } return; } if (u.hold && meuR(u)) avisaR(u, 's', r2(u.hold.t)); f(u); }; }
function golpeR(u, e) {
  if (!u || !u.rem || u.caido || !e.slice(2).every(Number.isFinite)) return; const k = e[1], cx = u.cd.x, a0 = REP; REP = true; u.mira = v3(e[3], e[4], e[5]); u.yaw = e[6]; u.pitch = e[7]; if (k !== 's') { u.trava = 0; u.st.stun = 0; u.recT = 0; }
  try { comoLado(u.lado, () => comCX({ k, u }, () => { if (k === 'a') { u.cd.a = 0; u.mu = Math.max(u.mu || 0, 9); usaAtk(u); } else if (k === 's') { if (u.hold) { u.hold.t = clamp(e[2], 0, u.hold.h.seg); soltaHab(u); } } else if (k === 'x') { u.cd.x = 0; usaUlt(u); } else if (k === 'g') { const el = ORDEM_EL[e[2]]; if (el) trocaElemento(u, el); } else if (k === 'b') u.bala = e[2] ? 1 : 0; else { if (u.hold) { u.hold = null; u.poseArma = null; } u.cd[k] = 0; if (u.usosE !== undefined && k === 'e') u.usosE = Math.max(1, u.usosE); usaHab(u, k); } })); } catch (x) { console.warn('golpe', x); } finally { REP = a0; if (k !== 'x' && k !== 'g') u.cd.x = cx; }
}

// ----- dano e cura: vale o que a pessoa que atacou viu na tela dela; a vida é do anfitrião -----
{ const f = dano; dano = function (alvo, v, de, o) {
  if (!NET.jogo || !alvo || alvo.tipo !== 'heroi') return f(alvo, v, de, o); const h = donoPv(de), meu = h ? !h.rem : NET.host; if (meu && NET.host) return f(alvo, v, de, o); const vd = alvo.vida, pd = h ? h.pe.dano : 0; let r = 0; alvo.vida = 1e6; try { r = f(alvo, v, de, o); } finally { alvo.vida = vd; if (h) h.pe.dano = pd; }
  if (meu && r > 0) { alvo.vida = Math.max(1, vd - r); NET.ev.push([slotDe(alvo), 'D', r2(r), slotDe(h), String(CX && CX.k || 'a')]); } return r; }; }
{ const f = cura; cura = function (a, v, de) { if (!NET.jogo || !a || a.tipo !== 'heroi') return f(a, v, de); const h = donoPv(de), meu = h ? !h.rem : NET.host; if (meu && NET.host) return f(a, v, de); const vd = a.vida, pc = h ? h.pe.cura : 0, r = f(a, v, de); if (h) h.pe.cura = pc; if (!meu) a.vida = vd; else if (r > .5) NET.ev.push([slotDe(a), 'C', r2(r), slotDe(h)]); return r; }; }
{ const f = morre; morre = function (u, de) {
  if (!NET.jogo || u.tipo !== 'heroi' || REP && !NET.host) return f(u, de); if (!NET.host) { if (!u.rem && u.pos.y < -5 && !(u.qEnv > G.t)) { u.qEnv = G.t + .6; NET.ev.push([slotDe(u), 'Q']); } u.vida = Math.max(1, u.vida); return; }
  if (u.caido) return; const q = donoPv(de), as = []; if (u.fer) for (const [h, t] of u.fer) if (h !== q && G.t - t < 7) as.push(slotDe(h)); f(u, de); NET.ev.push([slotDe(u), 'K', q ? slotDe(q) : -1, String(u.golpeK || 'a'), as]); }; }
function pedidoR(g, u, e) { // pedidos que só o anfitrião decide
  if (!u) return; const k = e[1]; if (k === 'D' || k === 'C') { const a = noSlot(e[0] & 7), v = num(e[2]); if (e[3] !== g.slot || !a || a.caido || !(v > 0) || G.pvp.est === 'fim') return; if (k === 'C') { const x = Math.min(a.max - a.vida, v, 400); if (a.lado === u.lado && x > 0) { a.vida += x; u.pe.cura += x; } return; }
    if (a.lado === u.lado || a.st.inv > .3 && G.t < 1.5) return; const x = Math.min(v, a.max); a.vida -= x; a.semDano = 0; a.pisca = 1; u.pe.dano += x; (a.fer = a.fer || new Map()).set(u, G.t); if (a === G.ctrl) { G.levou = Math.min(1, (G.levou || 0) + x / 110); G.dirDano = { p: centro(u), t: 1 }; } if (a.vida <= 0) { a.vida = 0; comCX({ k: String(e[4]).slice(0, 2), u }, () => comoLado(a.lado, () => morre(a, u))); } return; }
  if (e[0] !== g.slot) return; if (k === 'Q') { if (u.caido) return; let q = null, t = 7; if (u.fer) for (const [h, a] of u.fer) if (G.t - a < t) { t = G.t - a; q = h; } u.vida = 0; comoLado(u.lado, () => morre(u, q)); } else if (k === 'L') u.listaR = e[2] ? 1 : 0; else if (k === 'T' && u.caido && idOk(e[2]) && !G.eq[u.lado].some(h => h !== u && (h.troca || h.id) === e[2])) u.troca = e[2] === u.id ? null : e[2];
}
{ const f = nasce; nasce = function (u) { const r = NET.jogo && u.rem && u.net; f(u); u.hold = null; if (r) u.net = null; if (NET.jogo && NET.host) { u.listaR = 0; NET.ev.push([slotDe(u), 'N', u.id]); } }; }
{ const f = novaRodada; novaRodada = function () { if (NET.jogo && NET.host) NET.ev.push([0, 'R']); f(); }; }
{ const f = fimRodada; fimRodada = function (s) { f(s); if (NET.jogo && NET.host && G.pvp.est === 'intervalo') NET.ev.push([0, 'V', s, G.pvp.vit]); }; }
{ const f = fimPartidaPvp; fimPartidaPvp = function (s) { if (G.pvp.est === 'fim') return; if (J.modo === 'pausa') { $('#pausa').hidden = true; J.modo = 'luta'; } if (NET.jogo) { if (NET.host) { NET.ev.push([0, 'F', s, G.pvp.vit, peR(), G.pvp.e ? [G.pvp.e.k, G.pvp.e.est] : 0, slotDe(G.pvp.mvpU = [...G.eq[s]].sort((a, b) => notaPv(b) - notaPv(a))[0])]); enviaHost(true); } NET.fase = 'fim'; NET.jogo = false; for (const u of todosPv()) u.rem = false; const n = NET.n; setTimeout(() => { if (n === NET.n) NET.sai(); }, 5000); } G.pvp.rede = G.pvp.cli = false; f(s); }; }
{ const f = abreLista; abreLista = function () { f(); if (G.pvp.cli) NET.ev.push([NET.slot, 'L', 1]); }; } { const f = fechaLista; fechaLista = function (id) { const a = G.pvp && G.pvp.lista; f(id); if (a && G.pvp.cli) { if (id) NET.ev.push([NET.slot, 'T', id]); NET.ev.push([NET.slot, 'L', 0]); } }; }
const peR = () => [0, 1, 2, 3, 4, 5, 6, 7].map(s => { const p = noSlot(s).pe; return [p.dano, p.cura, p.abates, p.assist, p.mortes, p.area].map(Math.round); }), poePe = L => L.forEach((x, s) => { const u = noSlot(s); if (u) [u.pe.dano, u.pe.cura, u.pe.abates, u.pe.assist, u.pe.mortes, u.pe.area] = x.map(y => num(y)); });
function eventoCli(e) {
  const k = e[1], u = noSlot(e[0] & 7), P = G.pvp, f = NET.f, a0 = REP; if (!P || !NET.jogo) return; if ('aeqcsxgb'.includes(k)) return golpeR(u, e); REP = true;
  try {
    if (k === 'K') { if (u.caido) return; const q = e[2] < 0 ? null : noSlot(e[2]); u.fer = new Map((e[4] || []).map(s => [noSlot(s), G.t])); u.vida = 0; comCX({ k: e[3], u: q }, () => comoLado(u.lado, () => morre(u, q))); }
    else if (k === 'N') { u.troca = idOk(e[2]) && e[2] !== u.id ? e[2] : null; nasce(u); if (G.t > 2) FX.anel(u.pos, u.lado ? VRP : AZP, 2.4, .6); }
    else if (k === 'R') novaRodada(); else if (k === 'V') { P.vit = f ? [e[3][1], e[3][0]] : [...e[3]]; P.vit[e[2] ^ f]--; fimRodada(e[2] ^ f); }
    else if (k === 'F') { P.vit = f ? [e[3][1], e[3][0]] : [...e[3]]; poePe(e[4]); P.mvpU = noSlot(e[6] & 7); if (P.e && e[5]) { P.e.k = e[5][0]; P.e.est = e[5][1]; P.pct[P.e.at] = Math.max(P.pct[P.e.at], P.e.k / P.e.L * 100); } fimPartidaPvp(e[2] ^ f); }
    else if (e[0] === 'P') { const h = noSlot(e[1] & 7); if (h === G.ctrl) return; const n = e[2] ? nickR(e[2]) : ''; if (!n) chegouR(h, 0); h.pc = !n; h.nick = n || 'Computador'; h.nivel = clamp(num(e[3], 1), 1, 75); if (n && G.t > 25) chegouR(h, 1); }
  } catch (x) { console.warn('evento', x); } finally { REP = a0; }
}
function estadoR(cheio) { const P = G.pvp, E = P.e; return [[r2(P.t), P.dono, P.capL, r2(P.cap), r2(P.pct[0]), r2(P.pct[1]), P.n[0], P.n[1], +!!P.disp, +!!P.ultima, P.est, r2(P.pausa || 0), +!!P.aberta, P.rod], E ? [r2(E.k), E.est, r2(E.t), r2(E.mov)] : 0, [0, 1, 2, 3, 4, 5, 6, 7].map(s => { const u = noSlot(s); return [Math.round(u.vida), Math.round(u.max), +u.caido, r2(u.tVolta || 0), u.el ? ORDEM_EL.indexOf(u.el) : -1, u.id]; }), cheio ? peR() : 0]; }
function aplicaS([A, E, U, pe]) {
  const P = G.pvp, f = NET.f, l = x => x < 0 ? -1 : x ^ f; if (!P || P.est === 'fim') return; const d0 = P.dono, ab = P.aberta, C0 = P.cap, v = l(A[1]); if (Math.abs(P.t - A[0]) > .4) P.t = A[0]; P.capL = l(A[2]); P.cap = A[3]; P.pct = f ? [A[5], A[4]] : [A[4], A[5]]; P.n = f ? [A[7], A[6]] : [A[6], A[7]]; P.disp = !!A[8]; P.ultima = !!A[9]; P.pausa = A[11]; P.dono = v; P.rod = A[13];
  if (A[12] && !ab) { P.aberta = true; if (P.t < PV.abre + 3) anunciaPv.abriu(); } else if (!A[12]) P.aberta = false; if (!P.e && v >= 0 && v !== d0) anunciaPv.area(v); if (P.e && E) { const e = P.e, est = e.est; e.est = E[1]; e.t = E[2]; e.mov = E[3]; if (Math.abs(e.k - E[0]) > .6) e.k = E[0]; else e.k += (E[0] - e.k) * .3; poeCarga(); P.pct[e.at] = Math.max(P.pct[e.at], e.k / e.L * 100); if (e.est > est && e.est < 3) { G.cena.base = G.cena.basesE.map(b => b[e.est]); if (P.t > 3) anunciaPv.parada(e.at); } }
  U.forEach((x, s) => { const u = noSlot(s); if (!u) return; u.max = x[1]; u.vida = x[0]; u.tVolta = x[3]; const e = x[4] >= 0 && ORDEM_EL[x[4]]; if (x[2] && !u.caido) { REP = true; try { comoLado(u.lado, () => morre(u, null)); } finally { REP = false; } } else if (!x[2] && u.caido && !(u.volto > G.t)) { u.volto = G.t + .5; REP = true; try { u.troca = idOk(x[5]) && x[5] !== u.id ? x[5] : null; nasce(u); } finally { REP = false; } } else if (!u.caido && idOk(x[5]) && x[5] !== u.id) { REP = true; try { viraHeroi(u, x[5]); u.max = x[1]; u.vida = x[0]; u.caido = false; } finally { REP = false; } } if (u.rem && e && u.el && e !== u.el) { u.elT = (u.elT || 0) + 1; if (u.elT > 15) { u.elT = 0; golpeR(u, [s, 'g', x[4], u.pos.x, 1, u.pos.z, u.yaw, 0]); } } else u.elT = 0; }); if (pe) poePe(pe);
}
function passoAreaCli(dt) { const P = G.pvp, E = P.e; P.t += dt; if (P.est === 'intervalo') P.pausa -= dt; else if (P.est === 'luta' && E && P.aberta) { E.t = Math.max(0, E.t - dt); if (E.mov) { E.k = clamp(E.k + E.mov * dt, 0, E.L); poeCarga(); } } if (P.est === 'luta' && P.t < PV.abre && P.t > PV.abre - 3.05 && (P.cont || 9) > Math.ceil(PV.abre - P.t)) { P.cont = Math.ceil(PV.abre - P.t); Som.toca('relo', 1); } }

// ----- envio, 20 vezes por segundo. O relógio à parte continua andando mesmo com a janela escondida -----
function enviaHost(ja) { const t = performance.now(), S = ja || t - (NET.tS || 0) > 95, pe = S && (ja || t - (NET.tP || 0) > 1000); if (!NET.cs.size) { NET.ev = []; NET.rel = []; return; } const st = S && G.pvp ? estadoR(pe) : 0; if (S) NET.tS = t; if (pe) NET.tP = t; const L = [0, 1, 2, 3, 4, 5, 6, 7].map(s => { const u = noSlot(s); return u.rem && u.net ? u.net.raw : posDe(u); }), ev = NET.ev.filter(e => e[1] !== 'D' && e[1] !== 'C'); for (const o of NET.cs.values()) { if (!o.pronto || !o.g || !o.c.open) continue; const E = [...NET.rel.filter(x => x[0] !== o).map(x => x[1]), ...ev], m = { t: 'u', P: L.filter(p => p[0] !== o.g.slot) }; if (E.length) m.E = E; if (st) m.S = st; o.c.send(m); } NET.ev = []; NET.rel = []; }
let batT = 0, batS = 0; function batida() {
  const t = performance.now(), dt = Math.min(.3, (t - batT) / 1000); batT = t; if (!NET.on) return;
  if (document.hidden && NET.jogo && G.pvp && emLuta()) { try { for (let i = 0, n = Math.ceil(dt / .05); i < n && G.pvp; i++) passo(dt / n); } catch (e) { console.warn(e); } }
  if (NET.jogo && G.pvp) { if (NET.host) enviaHost(); else if (NET.c && NET.c.open) { const u = G.pvp.ctrl0 && G.pvp.passa ? G.pvp.ctrl0 : G.ctrl, m = { t: 'u', p: posDe(u) }; if (NET.ev.length) m.E = NET.ev; NET.c.send(m); NET.ev = []; } }
  if (t - batS > 1000) { batS = t; if (NET.host) { relogioSala(); for (const o of [...NET.cs.values()]) { if (NET.fase === 'sala') o.vis = Math.max(o.vis, o.c.open ? t : 0); if (t - o.vis > (o.pronto ? 12000 : 110000)) saiuR(o); } } else if (NET.jogo && t - NET.vis > (NET.prim ? 12000 : 110000)) perdeuR(); if (!NET.jogo) pintaSala(); if (NET.on) $('#ntS').hidden = NET.jogo || J.modo === 'carga' || $('#pvpT').hidden && $('#selecao').hidden; }
}
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' }))); w.onmessage = batida; } catch (e) { setInterval(batida, 50); }
addEventListener('pagehide', () => { if (NET.on) NET.sai(); });
$('#ntR').onclick = () => jogaOnline(NET.rk); $('#ntC').onclick = () => { NET.sai(); $('#pvB').hidden = true; abrePvp(); }; $('#ntX').onclick = () => { Som.toca('clique'); NET.sai(); $('#pvB').hidden = true; menu(); }; $('#ntV').onclick = () => { Som.toca('clique'); clearTimeout(sorT); $('#pvpT').hidden = true; NET.sai(); menu(); }; $('#pvTV').addEventListener('click', () => { if (NET.on) NET.sai(); });
