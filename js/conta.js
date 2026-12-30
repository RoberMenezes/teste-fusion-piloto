'use strict';
// ===== Conta do jogador: nick + PIN, com a campanha guardada no Firestore (e sempre também no navegador) =====
// O endereço da campanha é calculado a partir do nick e do PIN. O PIN nunca é enviado nem guardado. Regras de acesso do banco: firestore.rules
const BANCO = { url: 'https://firestore.googleapis.com/v1/projects/teste-fusion-d67cf/databases/(default)/documents', nome: 'projects/teste-fusion-d67cf/databases/(default)/documents', chave: 'AIzaSyClO8AMJk9sanBhzzBGuT6e8YuAmmMKFP8' };
const Conta = {
  CH: ['tfpiloto1', 'tfpiloto_niveis', 'tfpiloto_guard', 'tfpiloto_void', 'tfpiloto_dlc', 'tfpiloto_dlc2', 'tfpiloto_dlc3', 'tfpiloto_clock'], // só progresso; preferências de imagem e som são do aparelho
  eu: null, est: '', indo: null, ultT: 0, ultB: 0, ultFoto: '',
  le(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  poe(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  // ----- progresso deste navegador -----
  foto() { const o = {}; try { for (const k of this.CH) { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } } catch (e) { } return JSON.stringify(o); },
  aplica(t) { let o = {}; try { o = JSON.parse(t) || {}; } catch (e) { } try { for (const k of this.CH) typeof o[k] === 'string' ? localStorage.setItem(k, o[k]) : localStorage.removeItem(k); } catch (e) { } nvMem = this.le('tfpiloto_niveis') || {}; voidMem = 0; clkMem = 0; if (J.modo === 'menu') { pintaMenu(); atualArv(); } },
  guardaEu() { this.poe('tfpiloto_conta', this.eu); },
  // junta dois progressos do mesmo jogador (jogou sem internet em um aparelho e depois em outro): fica o maior de cada coisa; na história, vale a mais recente
  // base é o último progresso que os dois tinham em comum: se só um lado mexeu na história, vale esse lado
  junta(a, b, aNovo, base) {
    const A = JSON.parse(a || '{}'), B = JSON.parse(b || '{}'), Z = JSON.parse(base || '{}'), R = Object.assign({}, B), ob = t => { try { return JSON.parse(t) || {}; } catch (e) { return {}; } };
    const h = (base && A.tfpiloto1 === Z.tfpiloto1 ? B : base && B.tfpiloto1 === Z.tfpiloto1 ? A : aNovo ? A : B).tfpiloto1; if (h) R.tfpiloto1 = h; else delete R.tfpiloto1;
    if (A.tfpiloto_void) R.tfpiloto_void = A.tfpiloto_void; if (+A.tfpiloto_clock > (+B.tfpiloto_clock || 0)) R.tfpiloto_clock = A.tfpiloto_clock;
    for (const k of ['tfpiloto_dlc', 'tfpiloto_dlc2', 'tfpiloto_dlc3']) if (A[k]) { const x = ob(A[k]), y = ob(B[k]); if (!B[k] || (+x.z || 0) * 10 + (+x.f || 0) > (+y.z || 0) * 10 + (+y.f || 0)) R[k] = A[k]; }
    const x = ob(A.tfpiloto_niveis), y = ob(B.tfpiloto_niveis); for (const i in x) if (!y[i] || (+x[i].xp || 0) > (+y[i].xp || 0) || aNovo && (+x[i].xp || 0) === (+y[i].xp || 0)) y[i] = x[i]; if (Object.keys(y).length) R.tfpiloto_niveis = JSON.stringify(y);
    const p = ob(A.tfpiloto_guard), q = ob(B.tfpiloto_guard), zp = +p.z || 0, zq = +q.z || 0; // quem recomeçou do zero por último decide os níveis; os do outro lado ficam guardados
    if (zp !== zq) { const g = zp > zq ? A : B; if (g.tfpiloto_niveis) R.tfpiloto_niveis = g.tfpiloto_niveis; else delete R.tfpiloto_niveis; }
    if (zp || zq) R.tfpiloto_guard = JSON.stringify({ z: Math.max(zp, zq), n: melhorNv(p.n, q.n, zp < zq ? ob(A.tfpiloto_niveis) : null, zq < zp ? ob(B.tfpiloto_niveis) : null) });
    return JSON.stringify(R);
  },
  // ----- banco -----
  async pede(cam, corpo, metodo, solto) {
    const c = new AbortController(), r = setTimeout(() => c.abort(), 9000);
    try { const q = await fetch(BANCO.url + cam + (cam.includes('?') ? '&' : '?') + 'key=' + BANCO.chave, { method: metodo || (corpo ? 'POST' : 'GET'), headers: corpo ? { 'Content-Type': 'application/json' } : undefined, body: corpo ? JSON.stringify(corpo) : undefined, signal: c.signal, keepalive: !!solto, cache: 'no-store' }); return { s: q.status, d: await q.json().catch(() => ({})) }; }
    finally { clearTimeout(r); }
  },
  campos(nick, dados, em) { return { nick: { stringValue: nick }, dados: { stringValue: dados }, em: { integerValue: String(em) } }; },
  async busca(id) { const r = await this.pede('/campanhas/' + id); if (r.s === 404) return null; if (r.s !== 200) throw Error('banco ' + r.s); const f = r.d.fields || {}; return { nick: f.nick ? f.nick.stringValue : '', dados: f.dados ? f.dados.stringValue : '{}', em: f.em ? +f.em.integerValue : 0, v: r.d.updateTime }; },
  limpo: n => n.trim().replace(/\s+/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
  async ids(nick, pin) {
    const t = new TextEncoder(), hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''), n = this.limpo(nick), k = await crypto.subtle.importKey('raw', t.encode(pin), 'PBKDF2', false, ['deriveBits']);
    return { nid: hex(await crypto.subtle.digest('SHA-256', t.encode('tfpiloto-nick|' + n))), id: hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode('tfpiloto|' + n), iterations: 250000 }, k, 256)) };
  },
  // ----- salvar -----
  // Antes de enviar, confere se o progresso do navegador ainda é deste jogador. Sem isso, limpar os dados do navegador ou trocar de nick em outra aba apagaria a campanha na internet
  confere() {
    if (!this.eu) return true; const c = this.le('tfpiloto_conta'); if (c && c.id === this.eu.id) return true;
    if (c) { this.eu = null; location.reload(); return false; } // outra aba trocou de jogador
    this.aplica(this.eu.env || '{}'); this.guardaEu(); this.ultFoto = this.foto(); return !!this.le('tfpiloto_conta'); // dados limpos: põe de volta o último progresso salvo
  },
  sujo() { return !!this.eu && this.foto() !== this.eu.env; },
  mostra(t) { this.est = t; const e = this.eu, s = !e ? 'Sem nick: progresso só neste navegador' : { ok: 'progresso salvo', indo: 'salvando…', fora: 'sem conexão, salvo só neste navegador' }[t] || ''; $('#jogN').textContent = e ? e.nick : ''; $('#jogS').textContent = s; $('#fS').textContent = e ? (t === 'ok' ? 'Progresso salvo. Pode sair e continuar depois.' : t === 'indo' ? 'Salvando o progresso…' : 'Sem conexão. O progresso ficou neste navegador e será enviado depois.') : 'Progresso salvo só neste navegador.'; $('#bJog').textContent = e ? 'Trocar' : 'Entrar'; },
  salva(solto) { if (this.indo) return this.indo; if (!this.confere()) { if (this.eu) this.mostra('fora'); return Promise.resolve(); } if (!this.sujo()) { if (this.eu && this.eu.v) this.mostra('ok'); return Promise.resolve(); } this.ultT = Date.now(); this.mostra('indo'); return this.indo = this.envia(solto).then(() => this.mostra('ok'), () => this.mostra('fora')).then(() => { this.indo = null; }); },
  async envia(solto) {
    const e = this.eu; for (let i = 0; i < 3; i++) { if (i && !this.confere()) return;
      const f = this.foto(), r = await this.pede('/campanhas/' + e.id + (e.v ? '?currentDocument.updateTime=' + encodeURIComponent(e.v) : ''), { fields: this.campos(e.nick, f, e.em || Date.now()) }, 'PATCH', solto); if (this.eu !== e) return;
      if (r.s === 200) { e.v = r.d.updateTime; e.env = f; this.guardaEu(); return; }
      if (r.s !== 400 && r.s !== 404 && r.s !== 409) throw Error('banco ' + r.s); // outro aparelho salvou antes: busca, junta e tenta de novo
      const n = await this.busca(e.id); if (this.eu !== e) return; if (!n) { e.v = null; continue; } if (n.v === e.v) throw Error('recusado'); this.aplica(this.junta(this.foto(), n.dados, (e.em || 0) >= n.em, e.env)); e.v = n.v; e.env = n.dados; this.guardaEu();
    } throw Error('ocupado');
  },
  olha() { // de tempos em tempos vê se o progresso mudou; na luta envia no máximo uma vez por minuto
    if (!this.eu || !this.confere()) return; if (J.modo === 'menu' && !document.hidden && !this.indo && $('#conta').hidden && Date.now() - this.ultB > 45000) { this.traz().then(() => this.mostra(this.est)); return; } const f = this.foto(); if (f !== this.ultFoto) { this.ultFoto = f; if (f !== this.eu.env) { this.eu.em = Date.now(); this.guardaEu(); } }
    if (f !== this.eu.env && Date.now() - this.ultT > (J.modo === 'luta' || J.modo === 'cine' ? 60000 : this.est === 'fora' ? 15000 : 1500)) this.salva();
  },
  // ----- entrar -----
  async inicio() { // na abertura: traz do banco o que foi jogado em outro aparelho
    const e = this.le('tfpiloto_conta'); if (!e || !e.id) return; this.eu = e; await this.traz();
  },
  async traz() { // vê se outro aparelho salvou algo mais novo
    const e = this.eu; if (!e || this.indo) return; this.ultB = Date.now();
    try { const n = await this.busca(e.id); if (this.eu !== e || this.indo || !this.confere()) return; if (n && n.v !== e.v) { if (this.sujo()) this.aplica(this.junta(this.foto(), n.dados, (e.em || 0) >= n.em, e.env)); else this.aplica(n.dados); e.v = n.v; e.env = n.dados; this.guardaEu(); } else if (!n) { e.v = null; e.env = ''; } this.est = 'ok'; } catch (x) { this.est = 'fora'; }
    this.ultFoto = this.foto();
  },
  troca(novo, dados) { // guarda o progresso de quem estava jogando e põe o do novo jogador
    guardaClk(); const P = this.le('tfpiloto_perfis') || {}, a = this.eu; P[a ? a.id : ''] = { dados: this.foto(), em: a ? a.em || 0 : 0, env: a ? a.env : '', sujo: this.sujo() }; if (G.est) G.est = null;
    if (novo && P[novo.id] && P[novo.id].sujo) dados = this.junta(P[novo.id].dados, dados, P[novo.id].em >= novo.em, P[novo.id].env); if (!novo) dados = P[''] ? P[''].dados : '{}'; if (novo && novo.levou) { delete P['']; delete novo.levou; }
    if (novo) delete P[novo.id]; this.poe('tfpiloto_perfis', P); this.eu = novo; this.poe('tfpiloto_conta', novo || { sem: 1 }); this.aplica(dados); this.ultFoto = this.foto(); this.mostra('ok');
  },
  async entra(nick, pin) { // 'ok', 'novo' ou 'pin'
    const { id, nid } = await this.ids(nick, pin); if (this.eu && this.eu.id === id) return 'ok'; const n = await this.busca(id); if (!n) { const r = await this.pede('/nicks/' + nid); if (r.s === 200) return 'pin'; if (r.s === 404) return 'novo'; throw Error('banco ' + r.s); }
    if (this.eu) await this.salva(); this.troca({ id, nick: n.nick || nick, v: n.v, env: n.dados, em: n.em }, n.dados); return 'ok';
  },
  async cria(nick, pin) { // o progresso feito sem nick neste navegador vai junto para o nick novo
    const { id, nid } = await this.ids(nick, pin), levou = !this.eu, dados = levou ? this.foto() : '{}', em = Date.now(); if (this.eu) await this.salva();
    const r = await this.pede(':commit', { writes: [{ update: { name: BANCO.nome + '/nicks/' + nid, fields: { em: { integerValue: String(em) } } }, currentDocument: { exists: false } }, { update: { name: BANCO.nome + '/campanhas/' + id, fields: this.campos(nick, dados, em) }, currentDocument: { exists: false } }] });
    if (r.s === 409) return 'pin'; if (r.s !== 200) throw Error('banco ' + r.s); this.troca({ id, nick, v: r.d.writeResults[1].updateTime || r.d.commitTime, env: dados, em, levou }, dados); return 'ok';
  },
  // ----- trazer a campanha do jogo original (mesmo site, mesmo navegador). Só lê: nunca grava nem apaga nada do original -----
  original() { const o = {}; try { for (const k of this.CH) { const v = localStorage.getItem(k.replace('tfpiloto', 'testefusion')); if (v !== null) o[k] = v; } } catch (e) { } return Object.keys(o).length ? JSON.stringify(o) : ''; },
  vistos() { return this.le('tfpiloto_trouxe') || {}; },
  marca(k) { const v = this.vistos(); v[this.eu ? this.eu.id : ''] = { t: this.original(), k }; this.poe('tfpiloto_trouxe', v); },
  oferece() { // o botão some depois de trazer e volta se a campanha antiga avançar
    const o = this.original(), v = this.vistos()[this.eu ? this.eu.id : ''], ha = !!o && !(v && v.k === 'trouxe' && v.t === o); $('#bTraz').hidden = !ha; if (ha && !v && $('#conta').hidden) this.pergunta();
  },
  pergunta() {
    const o = JSON.parse(this.original() || '{}'), s = this.ob(o.tfpiloto1), n = this.ob(o.tfpiloto_niveis), eq = (s.e || []).map(i => H[i] ? H[i].nome : i).join(', '), L = Object.keys(n).filter(i => H[i] && n[i].xp >= XP_NV).sort((a, b) => n[b].xp - n[a].xp), p = salvo(), t = [];
    t.push(s.e ? `Campanha na fase ${s.f + 1}, com ${eq}.` : 'Nenhuma campanha da história em andamento.'); if (L.length) t.push(`Níveis: ${L.slice(0, 3).map(i => `${H[i].nome} ${Math.min(NV_MAX, 1 + Math.floor(n[i].xp / XP_NV))}`).join(', ')}${L.length > 3 ? ` e mais ${L.length - 3}` : ''}.`); if (o.tfpiloto_void || o.tfpiloto_dlc || o.tfpiloto_dlc2 || o.tfpiloto_dlc3) t.push('As DLCs que você abriu vêm junto.');
    $('#tP').textContent = t.join(' '); $('#tA').textContent = (s.e && p ? `Ela substitui a campanha deste jogo, que está na fase ${p.f + 1}. ` : '') + 'Em cada herói fica o maior nível. O jogo antigo não muda.'; $('#traz').hidden = false; $('#tSim').focus();
  },
  traz1() {
    guardaClk(); if (G.est) G.est = null; const o = this.original(), aqui = this.foto(), a = JSON.parse(o), b = JSON.parse(aqui); this.poe('tfpiloto_antes', aqui); if (!a.tfpiloto1 && b.tfpiloto1) a.tfpiloto1 = b.tfpiloto1; if (b.tfpiloto_guard) a.tfpiloto_guard = b.tfpiloto_guard;
    this.aplica(this.junta(JSON.stringify(a), aqui, true)); this.marca('trouxe'); if (this.eu) { this.eu.em = Date.now(); this.guardaEu(); this.salva(); }
  },
  ob(t) { try { return JSON.parse(t) || {}; } catch (e) { return {}; } },
  abre(primeira) { const c = $('#conta'); this.novo = false; $('#cRep').hidden = true; $('#cT').textContent = 'Quem vai jogar?'; $('#cP').textContent = 'Com o mesmo nick e PIN, você continua a sua campanha em qualquer computador ou celular.'; $('#cE').textContent = ''; $('#cOk').textContent = 'Entrar'; $('#cSem').textContent = this.eu ? 'Jogar sem nick' : primeira ? 'Jogar sem nick' : 'Continuar sem nick'; $('#cX').hidden = !this.eu; $('#cPin').value = $('#cPin2').value = ''; $('#cNick').value = ''; c.hidden = false; $('#cNick').focus(); },
  fecha() { $('#conta').hidden = true; $($('#cfg').hidden ? '#mPf' : '#bJog').focus(); }
};
{
  const erro = t => { $('#cE').textContent = t; }, F = $('#cForm'), trava = b => { $('#cOk').disabled = $('#cSem').disabled = $('#cX').disabled = b; };
  for (const t of ['keydown', 'keyup']) $('#conta').addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape' && Conta.eu && !$('#cOk').disabled) Conta.fecha(); }); // as letras digitadas não podem virar comandos do jogo
  const volta = () => { if (Conta.novo) { Conta.novo = false; $('#cRep').hidden = true; $('#cOk').textContent = 'Entrar'; erro(''); } }; $('#cNick').addEventListener('input', volta); $('#cPin').addEventListener('input', volta);
  F.onsubmit = async e => {
    e.preventDefault(); if ($('#cOk').disabled) return; Som.ligar(); const nick = $('#cNick').value.trim().replace(/\s+/g, ' '), pin = $('#cPin').value;
    if (nick.length < 2) { erro('Escreva um nick com 2 letras ou mais.'); $('#cNick').focus(); return; } if (!/^\d{4,8}$/.test(pin)) { erro('O PIN precisa ter de 4 a 8 números.'); $('#cPin').focus(); return; }
    if (Conta.novo && $('#cPin2').value !== pin) { erro('Os dois PINs estão diferentes.'); $('#cPin2').focus(); return; } Conta.poe('tfpiloto_prova', 1); if (!Conta.le('tfpiloto_prova')) { erro('Este navegador está bloqueando o salvamento. Saia da janela anônima ou jogue sem nick.'); return; } Conta.poe('tfpiloto_prova', null); if (!window.crypto || !crypto.subtle) { erro('Este navegador não permite usar nick. Jogue sem nick.'); return; }
    trava(true); erro('Procurando…'); let r = 'fora'; try { r = await (Conta.novo ? Conta.cria(nick, pin) : Conta.entra(nick, pin)); } catch (x) { } trava(false);
    if (r === 'ok') { erro(''); Som.toca('ok'); Conta.fecha(); menu(); return; }
    if (r === 'novo') { Conta.novo = true; $('#cRep').hidden = false; $('#cOk').textContent = 'Criar nick'; erro('Esse nick ainda não existe. Para criar, repita o PIN. Anote bem: sem ele não dá para recuperar a campanha.'); $('#cPin2').focus(); return; }
    Som.toca('aviso'); erro(r === 'pin' ? 'Esse nick já existe e o PIN não confere. Se não é seu, escolha outro nick.' : 'Não consegui falar com o servidor. Tente de novo ou jogue sem nick.');
  };
  $('#cSem').onclick = async () => { Som.ligar(); if (Conta.eu) { trava(true); await Conta.salva(); trava(false); Conta.troca(null); } else Conta.poe('tfpiloto_conta', { sem: 1 }); Som.toca('ok'); Conta.fecha(); menu(); };
  $('#bTraz').onclick = () => { Som.ligar(); Som.toca('clique'); Conta.pergunta(); }; $('#tNao').onclick = () => { const v = Conta.vistos()[Conta.eu ? Conta.eu.id : '']; if (!v) Conta.marca('depois'); $('#traz').hidden = true; $('#bNovo').focus(); }; $('#tSim').onclick = () => { Som.ligar(); Conta.traz1(); $('#traz').hidden = true; Som.toca('ok'); menu(); $('#bCont').hidden ? $('#bNovo').focus() : $('#bCont').focus(); }; $('#traz').addEventListener('keydown', e => { if (e.key === 'Escape') $('#tNao').click(); });
  $('#cX').onclick = () => Conta.fecha(); $('#bJog').onclick = () => { Som.ligar(); Som.toca('clique'); Conta.abre(); };
  setInterval(() => { if (typeof J !== 'undefined' && J.modo !== 'carga') Conta.olha(); }, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Conta.ultB = 0; if (document.hidden && Conta.eu && Conta.confere() && Conta.sujo()) { Conta.eu.em = Date.now(); Conta.salva(true); } }); addEventListener('online', () => { if (Conta.eu) Conta.salva(); });
  addEventListener('storage', e => { if (e.key !== 'tfpiloto_conta' || !e.newValue) return; const c = Conta.le('tfpiloto_conta') || {}; if ((c.id || '') !== (Conta.eu ? Conta.eu.id : '')) { Conta.eu = null; location.reload(); } });
}
