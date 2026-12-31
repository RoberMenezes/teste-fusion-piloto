'use strict';
// ===== Portais: um anel de faíscas é riscado no ar, gira e solta fagulhas; dentro, a energia roda ou aparece a outra dimensão =====
// Todos os portais do jogo saem daqui (campanha, DLCs, PvP, poderes e finais). O movimento das faíscas é todo da placa de vídeo: 1 desenho por anel.
const FOGO_P = '#ff8f24', CLARO_P = '#fff3d6', PX_P = { value: .001 }, _qp = new THREE.Quaternion(), _vp = v3(), _sp = v3(), _tp = new THREE.Vector2(), CONTA_P = CELULAR ? 420 : 760;
let nAnel = 1;
const relogioP = () => performance.now() / 1000 % 900;
// tamanho do portal na tela, em pontos: longe, menos faíscas; muito longe, só o aro
const telaP = (o, c = cam) => _sp.setFromMatrixScale(o.matrixWorld).x / Math.max(1e-4, _vp.setFromMatrixPosition(o.matrixWorld).distanceTo(c.position) * PX_P.value);
const geoFagulhas = () => geo('ptf', () => { const N = CONTA_P, q = new THREE.InstancedBufferGeometry(), S = new Float32Array(N * 4); let sm = 7; const al = () => (sm = sm * 16807 % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { S[i * 4] = al(); S[i * 4 + 1] = al(); S[i * 4 + 2] = al(); S[i * 4 + 3] = i * .61803 % 1; } q.setAttribute('position', new THREE.Float32BufferAttribute([0, -.5, 0, 1, -.5, 0, 1, .5, 0, 0, .5, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('s', new THREE.InstancedBufferAttribute(S, 4)); q.instanceCount = N; q.boundingSphere = new THREE.Sphere(v3(), 2.3); return q; });
function anelFogo(cor, fogo = FOGO_P, peso = .66) { // peso: quanto do anel é fogo; o resto leva a cor do portal
  const U = { t: { value: 0 }, R: { value: 1 }, arc: { value: 1 }, k: { value: 1 }, fl: { value: 1 }, gv: { value: v3(0, -4.4, 0) }, sz: { value: 0 }, ps: { value: peso }, A: { value: C(fogo).clone() }, B: { value: C(cor).clone() }, W: { value: C(CLARO_P).clone() }, px: PX_P };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `attribute vec4 s;uniform float t,R,arc,k,fl,sz,px,ps;uniform vec3 A,B,W,gv;varying vec3 c;varying vec2 u;
float h(float n){return fract(sin(n*91.345+s.z*47.7)*43758.5453);}
void main(){u=position.xy;vec3 a,b;float w,br;vec3 cr=h(3.)<ps?A:B;
if(s.w<.26){ // fios de fogo correndo no anel
 float an=s.x*6.2832-t*(7.+5.*s.y),lg=.10+.34*s.z*s.z,r=R*(1.+(h(1.)-.5)*.085+.02*sin(an*5.+t*23.+s.y*9.)),z=(h(2.)-.5)*.10;float on=step(fract(1.25-an/6.2832),arc);
 a=vec3(cos(an)*r,sin(an)*r,z);an+=lg;r*=1.+.03*(s.y-.5);b=vec3(cos(an)*r,sin(an)*r,z);w=.009+.013*s.z;br=on*(.22+.75*h(5.))*k;c=mix(cr,W,.5*step(.86,h(6.)));
}else{ // fagulhas que escapam pela tangente e caem
 float cy=t*(1.1+1.5*s.y)+s.x,l=fract(cy),n=floor(cy),q=h(n),an=(.25-q)*6.2832,vi=.28+.5*h(n+2.),ta=l*vi;vec2 T=vec2(sin(an),-cos(an)),Nn=vec2(cos(an),sin(an));float vt=2.2+5.*h(n+3.),vr=(h(n+4.)*2.6-.35)*fl,vz=(h(n+5.)-.5)*2.6*(1.-min(sz,1.))+sz*h(n+5.)*3.4;float rr=R*(1.+(h(n+6.)-.5)*.05),t0=max(0.,ta-.05);
 a=vec3(Nn*rr+(T*vt+Nn*vr)*ta,vz*ta);a+=gv*ta*ta;b=vec3(Nn*rr+(T*vt+Nn*vr)*t0,vz*t0);b+=gv*t0*t0;w=.006+.009*s.z;br=step(q,arc)*pow(1.-l,1.4)*1.7*k*fl;c=mix(W,cr,smoothstep(0.,.3,l));}
float es=length(modelMatrix[0].xyz);if(es>1.)es=pow(es,.6);vec4 va=modelViewMatrix*vec4(a,1.),vb=modelViewMatrix*vec4(b,1.);float w0=w*es,wp=max(w0,-va.z*px*.62);br*=max(.3,w0/wp); // nunca mais fina que um ponto da tela: não pisca de longe
vec3 d=normalize(va.xyz-vb.xyz+1e-5),e=normalize(cross(d,normalize(va.xyz)));vec3 p=mix(vb.xyz,va.xyz,position.x)+e*position.y*wp*2.;c*=br*2.4;gl_Position=br<.004?vec4(2.,2.,2.,1.):projectionMatrix*vec4(p,1.);}`, fragmentShader: 'varying vec3 c;varying vec2 u;void main(){float f=1.-abs(u.y)*2.;gl_FragColor=vec4(c*f*smoothstep(0.,.55,u.x),1.);}' });
  const o = new THREE.Mesh(geoFagulhas(), m); o.renderOrder = 8; o.U = U; o.auto = 1; o.fase = (nAnel = nAnel * 1.618 + 3.7) % 60; nAnel %= 1000; o.cheio = 1;
  o.onBeforeRender = (r, _, c) => { PX_P.value = 2 * Math.tan(c.fov * Math.PI / 360) / Math.max(200, r.getDrawingBufferSize(_tp).y); if (o.auto) { U.t.value = relogioP() + o.fase; U.gv.value.set(0, -4.4, 0).applyQuaternion(o.getWorldQuaternion(_qp).invert()); } o.geometry.instanceCount = Math.round(CONTA_P * clamp(telaP(o, c) * U.R.value / 260, .1, 1) * o.cheio); m.uniformsNeedUpdate = true; };
  return o;
}
const ruidoP = () => ruido().replace('texture2D(tR,(i+f+.5)/256.)', 'texture2DLodEXT(tR,(i+f+.5)/256.,0.)');
const mioloGL = se => `float r=length(u),a0=atan(u.y,u.x),an=a0+2.6*(1.-r)+t*.9;vec2 q=vec2(cos(an),sin(an))*r;float f=.45,g=.45;${se}{f=fbm(q*2.6+t*.25);g=fbm(q*5.5-t*.4+f*2.);}vec3 c=vec3(.012,.003,.03)+B*pow(f*g*2.6,2.2)*(.25+1.1*r*r)+B*1.6*pow(min(r,1.),16.);`;
// o corpo do anel: fogo que corre em volta, pintado no mesmo desenho do redemoinho (sai mais barato do que empilhar faíscas); li = quanto do anel já foi riscado
const FOGO_GL = `float fogoP(vec2 u,float r,float a0,float t,float li,out vec3 k){float e=r-1.;if(e<-.16||e>.13){k=vec3(0.);return 0.;}float z=a0+t*5.;vec2 q=vec2(cos(z),sin(z));float n=fbm(q*2.3+r*21.),m=fbm(q*7.-r*34.+t*.7);float d=e-(n-.45)*.05,b=exp(-d*d*1900.)*(.35+1.7*m)+exp(-abs(d)*17.)*.34*(.4+m);b*=smoothstep(.13,.07,e)*step(fract(1.25-a0/6.2832),li);k=mix(mix(B,F,smoothstep(.3,.46,n)),vec3(1.,.86,.62),smoothstep(.75,1.5,b))*b*2.3;return b;}`;
function mioloP(cor, fogo = FOGO_P) { // a energia escura que roda dentro do anel
  const U = { t: { value: 0 }, k: { value: 1 }, ol: { value: 0 }, tR: TEX_R, B: { value: C(cor).clone() }, F: { value: C(fogo).clone() }, li: { value: 1 } };
  const o = new THREE.Mesh(geo('ptd', () => new THREE.CircleGeometry(1.13, 64)), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,k,ol,li;uniform vec3 B,F;' + ruidoP() + FOGO_GL + 'void main(){' + mioloGL('') + `if(ol>0.){vec2 o=vec2(abs(u.x)-.17,u.y-.16-abs(u.x)*.28);c+=vec3(1.6,.5,3.)*ol*exp(-pow(length(o*vec2(1.,2.6))*17.,2.));}float ed=smoothstep(1.,.975,r)*k;vec3 h;float b=fogoP(u,r,a0,t,li,h);gl_FragColor=vec4(c*ed+h,max(ed,min(1.,b*1.2)));}` })); o.renderOrder = 7; o.U = U; return o;
}
// portal dos poderes e das cenas: o anel é riscado assim que ele aparece na tela
function discoPortal(r = 1, cor = '#b04cff', miolo = 1) { // miolo: quanto o centro tapa a vista
  const g = new THREE.Group(), d = mioloP(cor), a = anelFogo(cor), f = a.onBeforeRender; let t0 = 0; d.scale.setScalar(.985); g.add(d, a); g.scale.setScalar(r);
  const passo = () => { const n = performance.now() / 1000; if (!t0) t0 = n; const i = n - t0; a.U.arc.value = d.U.li.value = suave(clamp(i / .28)); d.U.k.value = miolo * suave(clamp((i - .08) / .2)); d.U.t.value = relogioP() + a.fase; d.material.uniformsNeedUpdate = true; };
  d.onBeforeRender = passo; a.onBeforeRender = (...q) => { passo(); f(...q); }; return g;
}
// janela para outra dimensão: a mesma borda de fogo, com a cena do outro lado (mapa) acompanhando quem olha
function portalDim(r, cor, mapa, escuro = 0, peso = .66, cheio = 1) {
  const Q = r * 1.08, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { tR: TEX_R, t: { value: rnd(20) }, ab: { value: 0 }, B: { value: C(cor).clone() }, F: { value: C(FOGO_P).clone().lerp(C(cor), 1 - peso) }, map: { value: mapa || null }, tm: { value: mapa ? 1 : 0 }, es: { value: escuro } },
    vertexShader: `varying vec2 u;varying vec3 vd;void main(){u=position.xy/${Q.toFixed(4)};vec4 w=modelMatrix*vec4(position,1.);vd=transpose(mat3(modelMatrix))*(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: 'varying vec2 u;varying vec3 vd;uniform float t,ab,tm,es;uniform vec3 B,F;uniform sampler2D map;' + ruidoP() + FOGO_GL + `void main(){vec2 U=u;float R=max(.001,ab),rr=length(U),e=rr-R;if(e>.13*R)discard;vec2 u=U/R;` + mioloGL('if(tm<.5||e>-.31)') + `
float bo=smoothstep(-.3,0.,e);if(tm>.5){vec2 pr=vd.xy/max(abs(vd.z),.35)*.16,v=U*mat2(cos(bo*.7),sin(bo*.7),-sin(bo*.7),cos(bo*.7));vec2 k=clamp(.5+v/max(ab,.2)*.42+clamp(pr,-.14,.14)+(vec2(f,g)-.45)*.05*bo,.01,.99);c=mix(texture2D(map,k).rgb*1.15*(1.-.55*bo),c,bo*bo*.7);}
float ed=smoothstep(1.,.975,r);vec3 h;float b=fogoP(u,r,a0,t,min(1.,ab*1.6),h);gl_FragColor=vec4(c*ed+h,max(ed,min(1.,b*1.2))*smoothstep(0.,.08,ab));}` });
  const o = new THREE.Mesh(new THREE.CircleGeometry(Q * 1.13, 64), m), a = anelFogo(cor, FOGO_P, peso), U = m.uniforms; o.renderOrder = 4; a.scale.setScalar(Q); a.renderOrder = 5; a.cheio = cheio; o.add(a);
  o.userData = { ab: 1, r, passo(dt) { U.t.value += dt; const k = U.ab.value = damp(U.ab.value, o.userData.ab, 3.4, dt); o.visible = k > .01; if (!o.visible) return; a.U.R.value = k; a.U.arc.value = Math.min(1, k * 1.6); a.U.k.value = Math.min(1, k * 4); a.visible = telaP(a) > (CELULAR ? 40 : 22); } }; return o;
}
const PORTAIS_PRONTOS = () => geo('ptg', () => { const g = new THREE.Group(), p = portalDim(1, '#ffffff', null); p.userData.passo(9); g.add(discoPortal(1), p); g.dispose = () => { }; return g; }); // entra no ensaio da tela de carga: o primeiro portal da luta não trava
