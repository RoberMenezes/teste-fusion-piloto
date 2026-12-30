'use strict';
// ===== Menu principal: um cartão por modo e por DLC =====
// Os botões guardam os mesmos nomes de antes; aqui ficam só a abertura dos cartões, os textos e as configurações.
const M_CAR = [...document.querySelectorAll('.m-car')], REP_MS = 350; let mAb = 0, mVolta = 0;
function abreCar(i) { mAb = i; M_CAR.forEach((c, k) => { c.classList.toggle('ab', k === i); c.classList.remove('dob'); c.querySelector('.m-tt').setAttribute('aria-expanded', k === i); }); }
const M_DLC = [
  [() => dlcLivre(), () => dlcSalva(), () => vezesDlc(), 'Vença o Void para desbloquear', '#bDlc'],
  [() => geloLivre(), () => salvaG(), () => vezesG(), 'Zere a DLC do Imperador', '#bDlc2'],
  [() => mutLivre(), () => salvaM(), () => vezesM(), 'Zere a Ameaça Criogênica', '#bDlc3']];
function pintaMenu() { // textos dos cartões, conforme o progresso de quem joga
  const s = salvo(); $('#bCont').hidden = !s; $('#bCont').textContent = 'Continuar'; $('#bNovo').classList.toggle('pri', !s);
  $('#mCamp').textContent = s ? `Fase ${s.f + 1} de 5: ${LUG[s.f]}` : dlcLivre() ? 'Você venceu o Void. Jogue de novo em outra dificuldade.' : 'Monte sua equipe e enfrente The Five Purples em Nova York.';
  M_DLC.forEach(([livre, meio, vezes, falta, b], i) => { const c = M_CAR[i + 1], ok = livre(), m = ok && meio(), t = !ok ? falta : m ? `DLC ${i + 1}. Você está na fase ${m.f + 1}` : `DLC ${i + 1}. ${vezes() ? 'Zerada' : 'Liberada'}`; c.classList.toggle('tranc', !ok); c.querySelector('.m-pl p span').textContent = t; $(b).textContent = m ? 'Continuar' : 'Jogar'; c.querySelector('.m-tt').setAttribute('aria-label', c.querySelector('h2').textContent + (ok ? '' : ', bloqueada. ' + falta)); });
  pintaDif(); pintaPerfil();
}
function pintaPerfil() { const r = Rank.le(), v = Rank.ver(r), cl = r.n < RK.classe, e = Conta.eu; $('#mPf').innerHTML = `${emblema(v.t, v.d)}<span><b>${e ? escPv(e.nick) : 'Entrar'}</b><span>${e || r.n ? v.nome : 'Sem nick'}</span></span>`; $('#mPvp').textContent = cl ? r.n ? `Classificação: ${r.n} de ${RK.classe} partidas` : '4 contra 4, online ou com amigos' : v.t > 7 ? `${v.nome}. ${nBR(r.p)} pontos` : `${v.nome}. ${v.falta === 1 ? 'Falta 1 ponto' : `Faltam ${v.falta} pontos`} para subir`; }
function pintaDif() { for (const d of document.querySelectorAll('.m-dif')) d.innerHTML = NIVEIS.map(([n], i) => `<button type="button" data-i="${i}" aria-pressed="${i === nivel}" title="${NIVEIS[i][3]}">${n}</button>`).join(''); }
$('#menu').addEventListener('click', e => {
  const t = e.target.closest('.m-tt'), d = e.target.closest('.m-dif button');
  if (t) { const i = M_CAR.indexOf(t.parentNode), c = M_CAR[i]; Som.ligar(); abreCar(i); if (c.classList.contains('tranc')) { Som.toca('aviso'); c.classList.remove('nega'); void c.offsetWidth; c.classList.add('nega'); } else Som.toca('clique'); return; }
  if (d) { const k = [...document.querySelectorAll('.m-dif')].indexOf(d.parentNode); nivel = +d.dataset.i; try { localStorage.setItem('tfpiloto_dificuldade', nivel); } catch (x) { } Som.ligar(); Som.toca('clique'); pintaDif(); document.querySelectorAll('.m-dif')[k].children[nivel].focus({ preventScroll: true }); return; }
  if (!e.target.closest('button,.m-car') && mAb) abreCar(0);
});
$('#menu').addEventListener('keydown', e => { if (e.key === 'Escape' && mAb) { abreCar(0); M_CAR[0].querySelector('.m-tt').focus({ preventScroll: true }); } });
if (matchMedia('(hover:hover)').matches) { // a Campanha começa aberta e se recolhe enquanto o mouse está em outro cartão
  M_CAR.forEach((c, i) => c.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; clearTimeout(mVolta); M_CAR.forEach((x, k) => x.classList.toggle('dob', k === mAb && k !== i && k === 0)); }));
  $('.m-fila').addEventListener('pointerleave', () => { clearTimeout(mVolta); mVolta = setTimeout(() => M_CAR.forEach(x => x.classList.remove('dob')), REP_MS); });
  for (const c of M_CAR) c.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.m-car'))) { clearTimeout(mVolta); mVolta = setTimeout(() => M_CAR.forEach(x => x.classList.remove('dob')), REP_MS); } });
}
// jogador contra jogador direto do menu. Na primeira vez abre a tela do grupo, que explica o que as outras pessoas veem
const redeDireta = rk => { Som.ligar(); Som.toca('ok'); let viu = 0; try { viu = localStorage.getItem('tfpiloto_rede') === '1'; } catch (e) { } if (!viu) return abreGrupo(); Rank.confereFuga(); Rank.aviso = ''; jogaOnline(rk); };
{ const f = abreGrupo; abreGrupo = function () { try { localStorage.setItem('tfpiloto_rede', '1'); } catch (e) { } f(); }; }
$('#bRk').onclick = () => redeDireta(true); $('#bOn').onclick = () => redeDireta(false);
$('#mPf').onclick = () => { Som.ligar(); Som.toca('clique'); Conta.abre(); };
// configurações
const fechaCfg = () => { $('#cfg').hidden = true; $('#bCfg').focus({ preventScroll: true }); }, txtCfg = () => { $('#bFundo3').textContent = 'Som de fundo: ' + FD_NOMES[Som.fundo]; $('#bSom2').textContent = $('#bSom').textContent; $('#bVoz2').textContent = $('#bVoz').textContent; };
$('#bCfg').onclick = () => { Som.ligar(); Som.toca('clique'); txtSom(); txtCfg(); $('#cfg').hidden = false; $('#bCfgF').focus(); }; $('#bCfgF').onclick = fechaCfg;
$('#cfg').addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fechaCfg(); } }); $('#cfg').onclick = e => { if (e.target.id === 'cfg') fechaCfg(); };
$('#bSom2').onclick = () => { $('#bSom').click(); txtCfg(); }; $('#bVoz2').onclick = () => { $('#bVoz').click(); txtCfg(); }; $('#bFundo3').onclick = () => { $('#bFundo').click(); txtCfg(); };
{ const f = Conta.mostra; Conta.mostra = function (t) { f.call(this, t); if (J.modo === 'menu') pintaPerfil(); }; }
// volta ao menu com o fundo certo: se atrás ainda houver uma luta, monta a cena do menu de novo
const mostraMenu = () => { if (J.modo === 'menu' && !G.pvp && MENU3D && cena === MENU3D.s) { $('#menu').hidden = false; pintaMenu(); } else menu(); };
