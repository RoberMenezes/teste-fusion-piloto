'use strict';
// ===== Capim que abre caminho para quem passa =====
const PES = { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, 1)) };
{ const f = malhaVerde; malhaVerde = function (L, capim) {
  const m = f(L, capim); if (!capim) return m; m.material.customProgramCacheKey = () => 'capim'; m.material.onBeforeCompile = s => { s.uniforms.uPes = PES; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uPes[6];').replace('#include <project_vertex>', `vec4 cp=modelMatrix*instanceMatrix*vec4(transformed,1.);
    if(uv.y>.5){vec3 cb=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;for(int i=0;i<6;i++){vec2 q=cb.xz-uPes[i].xz;float d=length(q),k=(1.-smoothstep(uPes[i].w*.35,uPes[i].w,d))*step(abs(cb.y-uPes[i].y),1.2);cp.xz+=q/max(d,.05)*k*.5;cp.y-=k*.6*(cp.y-cb.y);}}
    vec4 mvPosition=viewMatrix*cp;gl_Position=projectionMatrix*mvPosition;`); }; return m;
}; }
{ const f = FX.sombras; FX.sombras = function () { f.call(this); const c = G.cena; if (!c || !c.capim || !c.capim.length) return; const V = PES.value, p = cam.position, L = []; for (const u of G.us) if (!u.fora && !u.some && u.pos.y < 1) L.push([u.pos.distanceToSquared(p), u]); L.sort((a, b) => a[0] - b[0]); for (let i = 0; i < 6; i++) { const u = L[i] && L[i][1]; if (u) V[i].set(u.pos.x, u.pos.y, u.pos.z, u.r + .65); else V[i].y = -99; } }; }
