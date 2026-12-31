'use strict';
// ===== Carga: imagens e formas leves preparadas em paralelo, atrás da tela "Carregando a fase…" =====
// Nada aqui muda a imagem: é o mesmo trabalho de antes, feito pelo navegador fora do caminho do jogo. Se algo falhar, o jogo faz do jeito antigo, na hora.
const PREPARO = { liga: !/[?&]semcarga/.test(location.search), ops: [] };
// 1) imagens dos personagens: abertas em paralelo e já enviadas à placa de vídeo. A imagem original continua guardada na textura:
//    se a placa precisar dela de novo, tudo segue como sempre
const imgPesada = t => t && t.arq && t.image && t.image.width >= 512 && !(R.properties.get(t).__webglTexture && R.properties.get(t).__version === t.version);
async function sobeImagens(L) {
  if (!PREPARO.liga || QL < 1 || !window.createImageBitmap) return; /* só no computador: medido no modo celular, as imagens menores sobem mais rápido do jeito comum */ const F = [...new Set(L)].filter(imgPesada);
  const um = async () => { let t; while (t = F.shift()) { let b; try { b = await createImageBitmap(t.arq, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { return; } const im = t.image; try { if (b.width === im.width && b.height === im.height && imgPesada(t)) { t.image = b; R.initTexture(t); } } finally { t.image = im; b.close(); } } };
  await Promise.all([um(), um(), um(), um()]); // de quatro em quatro, para não ocupar memória demais
}
const texDe = (o, L) => o.traverse(x => { for (const m of Array.isArray(x.material) ? x.material : x.material ? [x.material] : []) for (const k of ['map', 'normalMap', 'emissiveMap', 'roughnessMap']) if (m[k]) L.push(m[k]); });
const texFormas = L => L.flatMap(id => (id === 'light' ? ['light', ...FORMAS3D.megafire()] : id === 'cientista' || id === 'megafire' || id === 'reverso' ? FORMAS3D[id]() : []).flatMap(k => M3D[k] ? [M3D[k].tex.cor, M3D[k].tex.rel] : []));
// 2) formas leves (js/leveza.js): a mesma conta, dividida entre os núcleos do processador
let OPERARIOS = null; const JOBS = new Map(); let jobN = 0;
function operarios() {
  if (OPERARIOS) return OPERARIOS; const cod = `'use strict';const THREE={BufferGeometry:class{constructor(){this.attributes={}}setAttribute(n,a){this.attributes[n]=a}setIndex(i){this.index=i}},BufferAttribute:class{constructor(array,itemSize,normalized){this.array=array;this.itemSize=itemSize;this.normalized=normalized}}};const TABH=${TABH};${distante}
onmessage=e=>{const{n,A,ix,osso,bb,C}=e.data,at={};for(const k in A)at[k]={array:A[k][0],itemSize:A[k][1],normalized:A[k][2],count:A[k][0].length/A[k][1]};const g={attributes:at,index:{array:ix,count:ix.length},userData:{osso},boundingSphere:1,boundingBox:bb&&{min:bb},computeBoundingBox(){const p=at.position,a=p.array,s=p.itemSize,m={x:Infinity,y:Infinity,z:Infinity};for(let i=0;i<a.length;i+=s){if(a[i]<m.x)m.x=a[i];if(a[i+1]<m.y)m.y=a[i+1];if(a[i+2]<m.z)m.z=a[i+2]}this.boundingBox={min:m}}};
const O=[],T=[];try{for(const c of C){const s=distante(g,c);if(s===g){O.push([c,0]);continue}const B={};for(const k in s.attributes){const q=s.attributes[k];B[k]=[q.array,q.itemSize,q.normalized];T.push(q.array.buffer)}T.push(s.index.array.buffer);O.push([c,B,s.index.array])}postMessage({n,O},[...new Set(T)])}catch(x){postMessage({n,O:null})}};`;
  const u = URL.createObjectURL(new Blob([cod], { type: 'text/javascript' })), q = clamp((navigator.hardwareConcurrency || 2) - 1, 1, 3); OPERARIOS = [];
  for (let i = 0; i < q; i++) { const w = new Worker(u); w.onmessage = e => { const f = JOBS.get(e.data.n); JOBS.delete(e.data.n); if (f) f(e.data.O); }; w.onerror = e => { PREPARO.ops.push('operario ' + e.message); for (const f of JOBS.values()) f(null); JOBS.clear(); OPERARIOS = []; }; OPERARIOS.push(w); } return OPERARIOS;
}
async function formasEmParalelo() {
  if (!PREPARO.liga || !window.Worker) return; for (const u of G.us || []) if (u.rig && temLeve(u.rig)) pecasLeves(u.rig); for (const O of [RESERVA, MATRIZ]) for (const k in O) for (const r of Array.isArray(O[k]) ? O[k] : [O[k]]) if (temLeve(r)) pecasLeves(r);
  const P = new Map(); for (const [, q, , c] of FILA_L) { const g = q[1], D = g.userData.magro; if (D && D['d' + Math.round(c * 1000)] || !g.index || g.index.count < 1200 || Object.values(g.attributes).some(a => !a.array)) continue; if (!P.has(g)) P.set(g, new Set()); P.get(g).add(c); }
  const W = operarios(); if (!W.length) return; const L = [...P].sort((a, b) => b[0].index.count - a[0].index.count);
  await Promise.all(W.map(async w => { let x; while (x = L.shift()) { const [g, C] = x, A = {}, T = []; for (const k in g.attributes) { const a = g.attributes[k], v = a.array.slice(); A[k] = [v, a.itemSize, a.normalized]; T.push(v.buffer); } const ix = g.index.array.slice(); T.push(ix.buffer); const n = ++jobN, bb = g.boundingBox && g.boundingBox.min;
    const O = await new Promise(ok => { JOBS.set(n, ok); w.postMessage({ n, A, ix, osso: g.userData.osso, bb: bb && { x: bb.x, y: bb.y, z: bb.z }, C: [...C] }, T); }); if (!O) return; if (!g.boundingSphere) g.computeBoundingSphere(); const D = g.userData.magro || (g.userData.magro = {});
    for (const [c, B, I] of O) { const k = 'd' + Math.round(c * 1000); if (D[k]) continue; if (!B) { D[k] = g; continue; } const s = new THREE.BufferGeometry(); for (const m in B) s.setAttribute(m, new THREE.BufferAttribute(...B[m])); s.setIndex(new THREE.BufferAttribute(I, 1)); s.boundingSphere = g.boundingSphere; D[k] = s; } } }));
}
// chamada pela tela de carga, com o jogo parado: nem a cena de abertura nem a luta andam enquanto isto trabalha
const ate = (p, ms) => Promise.race([p.catch(e => { PREPARO.ops.push(String(e)); }), new Promise(r => setTimeout(r, ms))]);
async function preparaCarga(ids, aquece) { const t = J.travado; J.travado = true; try { await ate(sobeImagens(texFormas(ids)), 6000); aquece(); formasEl(); const L = []; texDe(cena, L); for (const k in RESERVA) for (const r of RESERVA[k]) if (r.g) texDe(r.g, L); await ate(Promise.all([sobeImagens(L), formasEmParalelo()]), 6000); } finally { J.travado = t; } }
