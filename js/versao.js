'use strict';
// ===== Jogo guardado no aparelho (sw.js) e aviso "Nova versão do jogo" no menu =====
const VERSAO = { pede: null, tem: null, nova: null, vista: 0, indo: false, pulou: false };
{
  const casa = /^(localhost|127\.|\[::1\])/.test(location.host), pode = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && (!casa || /[?&]sw=1/.test(location.search)); // no computador do autor (arquivos locais) não guarda nada: a mudança aparece na hora
  if (pode) { performance.setResourceTimingBufferSize(1500); addEventListener('DOMContentLoaded', () => { const iv = setInterval(() => { if ($('#menuB').hidden) return; clearInterval(iv); liga().catch(e => console.info('sem guarda:', e.message || e)); }, 400); }); }
  const pede = (d, anda) => new Promise((ok, no) => { const w = VERSAO.w; if (!w) return no(Error('sem ajudante')); const c = new MessageChannel(); c.port1.onmessage = e => { const m = e.data; if (m.anda) return anda && anda(m.anda); c.port1.close(); m.ok ? ok(m.ok) : no(Error(m.erro)); }; w.postMessage(d, [c.port2]); });
  async function liga() {
    const base = new URL('.', location.href), reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), tinha = !!navigator.serviceWorker.controller; await navigator.serviceWorker.ready; VERSAO.w = reg.active; VERSAO.pede = pede;
    if (navigator.userAgentData && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); // pede para o navegador não apagar quando faltar espaço (no Chrome e no Edge não aparece pergunta)
    if (!tinha) { const L = ['index.html']; for (const e of performance.getEntriesByType('resource')) if (e.name.startsWith(base.href)) L.push(decodeURIComponent(new URL(e.name).pathname.slice(base.pathname.length))); await pede({ t: 'guarda', L }); }
    await VERSAO.olha(); setInterval(() => { if (!document.hidden && J.modo === 'menu' && !$('#menu').hidden) VERSAO.olha(); }, 60000);
  }
  // pergunta ao site qual é a versão atual (um arquivo pequeno), no máximo a cada 10 minutos
  VERSAO.olha = async (ja) => {
    if (!VERSAO.w || VERSAO.nova || !ja && performance.now() - VERSAO.vista < 6e5 && VERSAO.vista) return VERSAO.nova; VERSAO.vista = performance.now();
    try { const r = await fetch('versao.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return null; const n = await r.json(); if (n.desliga) { await pede({ t: 'fim' }); VERSAO.w = null; return null; }
      VERSAO.tem = (await pede({ t: 'qual' })).v; if (n.v && n.v !== VERSAO.tem) { const { total } = await pede({ t: 'muda', so: 1 }); VERSAO.nova = n.v; mostra(total); } } catch (e) { } return VERSAO.nova;
  };
  const mb = t => t >= 1e6 ? Math.round(t / 1e6) + ' MB' : 'menos de 1 MB';
  function mostra(total) { let d = $('#nova'); if (!d) { $('#menuB').insertAdjacentHTML('beforeend', '<div id="nova" role="status"><p></p><button type="button">Atualizar</button></div>'); d = $('#nova'); d.querySelector('button').onclick = () => VERSAO.atualiza(); } d.querySelector('p').textContent = 'Nova versão do jogo (' + mb(total) + ')'; }
  const diz = t => { for (const x of [$('#nova p'), $('#pvB').hidden ? null : $('#ntT')]) if (x) x.textContent = t; };
  VERSAO.atualiza = async () => {
    if (VERSAO.indo) return; VERSAO.indo = true; Som.toca('ok'); const B = [$('#nova button'), $('#ntU'), $('#ntV')].filter(Boolean); B.forEach(b => b.disabled = true); diz('Baixando a nova versão…');
    try { await pede({ t: 'muda' }, x => diz('Baixando a nova versão… ' + Math.floor(x.feito / x.total * 100) + '%')); diz('Pronto. Abrindo…'); location.reload(); }
    catch (e) { VERSAO.indo = false; B.forEach(b => b.disabled = false); diz('Não consegui baixar. O jogo continua funcionando na versão atual. Tente de novo daqui a pouco.'); }
  };
  // jogar com amigos: todos precisam da mesma versão
  $('#ntR').insertAdjacentHTML('beforebegin', '<button class="bt pri" id="ntU" hidden>Atualizar</button><button class="bt" id="ntV" hidden>Jogar assim mesmo</button>'); $('#ntU').onclick = () => VERSAO.atualiza();
  { const f = telaRede; telaRede = function (...a) { $('#ntU').hidden = $('#ntV').hidden = true; f(...a); }; }
  { const f = jogaOnline; jogaOnline = async function (rk) { if (VERSAO.w && !VERSAO.pulou) { await Promise.race([VERSAO.olha(performance.now() - VERSAO.vista > 6e4), new Promise(r => setTimeout(r, 1500))]); if (VERSAO.nova) { telaRede('Há uma versão nova do jogo. Atualize antes de jogar online, para todos ficarem na mesma versão.'); $('#ntU').hidden = $('#ntV').hidden = false; $('#ntV').onclick = () => { VERSAO.pulou = true; jogaOnline(rk); }; return; } } return f(rk); }; }
}
