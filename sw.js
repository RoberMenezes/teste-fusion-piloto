'use strict';
// ===== Guarda do jogo no aparelho =====
// Os arquivos ficam guardados por tempo indeterminado, cada um com a sua "impressão digital" (versao.json). O jogo abre sempre na versão guardada
// e só troca quando a pessoa clica em Atualizar no menu (js/versao.js). Qualquer falha aqui cai na internet, como um site comum.
const BASE = new URL(self.registration.scope).pathname, COFRE = 'tf-guarda ' + BASE, LISTA = BASE + '__versao', NUCLEO = /\.(html|js|css)$/;
let V = null;
const cofre = () => caches.open(COFRE), chave = h => BASE + '__g/' + h, url = (p, h) => BASE + encodeURI(p) + (h ? '?' + h : '');
async function lista() { if (V) return V; if (!await caches.has(COFRE)) return null; const r = await (await cofre()).match(LISTA); return V = r ? await r.json() : null; }
async function novaLista() { const r = await fetch(url('versao.json', Date.now()), { cache: 'no-store' }); if (!r.ok) throw Error('sem lista'); const v = await r.json(); if (!v.v || !v.arquivos) throw Error('lista ruim'); return v; }
async function digital(b) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', b)); let s = ''; for (let i = 0; i < 8; i++) s += d[i].toString(16).padStart(2, '0'); return s; }
async function guarda(c, r, h) { const t = r.headers.get('content-type') || 'application/octet-stream', b = await r.arrayBuffer(); if (await digital(b) !== h) return false; await c.put(chave(h), new Response(b, { headers: { 'content-type': t, 'content-length': b.byteLength } })); return true; } // só entra o arquivo certo, inteiro
async function traz(c, p, h) { const r = await fetch(url(p, h), { cache: 'no-cache' }); if (!r.ok || !await guarda(c, r, h)) throw Error('arquivo diferente: ' + p); }
const emGrupo = async (L, f) => { L = L.slice(); await Promise.all([0, 1, 2, 3].map(async () => { let x; while (x = L.shift()) await f(x); })); };

addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { if (!await lista()) { const v = await novaLista(); await (await cofre()).put(LISTA, new Response(JSON.stringify(v))); V = v; } })()); });
addEventListener('activate', e => e.waitUntil(self.clients.claim()));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE) || q.headers.has('range')) return;
  let p; try { p = decodeURIComponent(u.pathname.slice(BASE.length)) || 'index.html'; } catch (x) { return; } if (p === 'versao.json' || p === 'sw.js') return;
  e.respondWith((async () => {
    let c, h; try { const v = await lista(), a = v && v.arquivos[p]; if (a) { h = a[0]; c = await cofre(); const g = await c.match(chave(h)); if (g) return g; } } catch (x) { h = null; }
    const r = await fetch(q); if (h && r.ok && r.type === 'basic') { const k = r.clone(); e.waitUntil(guarda(c, k, h).catch(() => { })); } return r;
  })());
});

const FAZ = {
  // emergência: apaga tudo e o jogo volta a ser um site comum
  async fim() { V = { v: null, arquivos: {} }; await caches.delete(COFRE); await self.registration.unregister(); return {}; },
  async qual() { const v = await lista(); return { v: v && v.v }; },
  // primeira visita: guarda também o que a página já tinha baixado antes de este ajudante existir
  async guarda({ L }) { const v = await lista(), c = await cofre(); let n = 0; await emGrupo([...new Set(L)].filter(p => v && v.arquivos[p]), async p => { const h = v.arquivos[p][0]; if (await c.match(chave(h))) return; try { const r = await fetch(url(p), { cache: 'force-cache' }); if (!(r.ok && await guarda(c, r, h))) await traz(c, p, h); n++; } catch (x) { } }); return { n }; },
  // atualizar: baixa só o que mudou; a versão velha continua inteira até a nova estar completa
  async muda({ so }, conta) {
    const n = await novaLista(), v = await lista(), c = await cofre(), L = []; let total = 0, feito = 0; const ja = new Set();
    for (const p in n.arquivos) { const [h, t] = n.arquivos[p], a = v && v.arquivos[p]; if (ja.has(h) || a && a[0] === h && !NUCLEO.test(p) || await c.match(chave(h))) continue; if (NUCLEO.test(p) || a && await c.match(chave(a[0]))) { ja.add(h); L.push([p, h, t]); total += t; } }
    if (so) return { v: n.v, total }; L.sort((a, b) => b[2] - a[2]);
    await emGrupo(L, async ([p, h, t]) => { await traz(c, p, h).catch(() => traz(c, p, h)); feito += t; conta({ feito, total }); });
    await c.put(LISTA, new Response(JSON.stringify(n))); V = n; const vale = new Set(Object.values(n.arquivos).map(a => chave(a[0])).concat(LISTA)); for (const k of await c.keys()) if (!vale.has(new URL(k.url).pathname)) await c.delete(k); return { v: n.v, total };
  },
};
addEventListener('message', e => { const p = e.ports[0], f = p && FAZ[e.data && e.data.t]; if (f) e.waitUntil(f(e.data, x => p.postMessage({ anda: x })).then(r => p.postMessage({ ok: r }), x => p.postMessage({ erro: String(x) }))); });
