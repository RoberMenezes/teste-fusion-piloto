'use strict';
// ===== Junta: menos ordens para a placa de vídeo, com a mesma imagem =====
// 1) as peças duras de um personagem (ombreiras, cauda, armas) viram uma malha só; cada peça continua se mexendo e sumindo sozinha
const _jV = new THREE.Vector3(), CAM_J = 7; // camada que a câmera não desenha: é onde ficam as peças já juntadas
function malhaJunta(P) {
  const g0 = P[0].geometry, k = P.map(o => o.geometry.uuid).join(), D = g0.userData.junto || (g0.userData.junto = {}); if (D[k]) return D[k]; let nv = 0, ni = 0; for (const o of P) { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; }
  const g = new THREE.BufferGeometry(), A = {}, SI = new Uint16Array(nv * 4), SW = new Float32Array(nv * 4), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); for (const n of ['position', 'normal', 'color', 'mat']) A[n] = new Float32Array(nv * 3); let v = 0, i = 0;
  P.forEach((o, b) => { const q = o.geometry, n = q.attributes.position.count; for (const a in A) A[a].set(q.attributes[a].array, v * 3); for (let j = 0; j < n; j++) { SI[(v + j) * 4] = b; SW[(v + j) * 4] = 1; } for (const x of q.index.array) I[i++] = x + v; v += n; });
  for (const a in A) g.setAttribute(a, new THREE.BufferAttribute(A[a], 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 4); return D[k] = g;
}
function juntaPecasRig(r) {
  r.juntado = 1; const M = new Map(), serve = g => g && g.index && g.index.count && !g.groups.length && ['position', 'normal', 'color', 'mat'].every(k => g.attributes[k] && g.attributes[k].itemSize === 3 && g.attributes[k].array instanceof Float32Array);
  r.g.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !o.material.userData || !o.material.userData.flash || !serve(o.geometry) || o.renderOrder || o.layers.mask !== 1) return; const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!M.has(k)) M.set(k, []); M.get(k).push(o); });
  for (const P of M.values()) {
    if (P.length < 3 || P.length > 120) continue; const m0 = P[0].material, m = m0.clone(); m.userData = m0.userData; m.onBeforeCompile = m0.onBeforeCompile; m.defines = { ...m0.defines }; m.skinning = true;
    const s = new THREE.SkinnedMesh(malhaJunta(P), m), e = new THREE.Skeleton(P, P.map(() => new THREE.Matrix4())); s.userData.junto = 1; s.castShadow = P[0].castShadow; s.receiveShadow = P[0].receiveShadow; r.g.add(s); s.bind(e, new THREE.Matrix4()); for (const o of P) o.layers.set(CAM_J);
    const up = e.update; e.update = function () { // peça escondida, ou que trocou de pintura, sai da malha juntada
      m.transparent = m0.transparent; m.opacity = m0.opacity; m.depthWrite = m0.depthWrite; const some = []; P.forEach((o, i) => { let v = o.material === m0, z = o; if (!v) o.layers.set(0); else if (o.layers.mask === 1) o.layers.set(CAM_J); while (v && z && z !== r.g) { v = z.visible; z = z.parent; } if (!v || !z) some.push(i); });
      e.zera = some; up.call(e);
    };
  }
}
{ const f = visual; visual = function (u, dt) { const r = u.rig; if (r && !r.juntado && !r.leve && r.g && J.modo === 'luta' && !J.semJunta) juntaPecasRig(r); f(u, dt); }; }
// 2) o esqueleto vai para a placa pelo caminho curto: só atualiza a imagem que já está lá, e só as linhas usadas
{ const M = new THREE.Matrix4(), ID = new THREE.Matrix4();
  THREE.Skeleton.prototype.update = function () {
    const B = this.bones, V = this.boneInverses, A = this.boneMatrices, t = this.boneTexture; for (let i = 0; i < B.length; i++) { M.multiplyMatrices(B[i] ? B[i].matrixWorld : ID, V[i]); M.toArray(A, i * 16); } if (this.zera) for (const i of this.zera) A.fill(0, i * 16, i * 16 + 16);
    if (!t) return; const p = R.properties.get(t), gl = R.getContext(), w = t.image.width; if (!p.__webglTexture || !p.enviado || J.semJunta) { t.needsUpdate = true; p.enviado = 1; return; }
    R.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, Math.min(w, Math.ceil(B.length * 4 / w)), gl.RGBA, gl.FLOAT, A);
  };
}
// 3) poses da multidão sem ninguém não mandam ordem nenhuma
{ const f = passoTropa; passoTropa = function (dt) { f(dt); for (const k in TROPAS) { const T = TROPAS[k]; for (const p of T.P) for (const m of p) m.visible = m.count > 0 || !!J.semJunta; T.sombra.visible = T.sombra.count > 0; } }; }
