'use strict';
// ===== Visual novo de todas as fases: texturas reais, sombra de canto, reflexo e menos pintura repetida =====
// Só vale nas qualidades Média e Alta (o celular não baixa nada disto). Abrir o jogo com ?antes mostra o visual antigo.
{
const LIGA = !/[?&]antes/.test(location.search), novo = () => LIGA && QL > 0 && R.capabilities.isWebGL2;
const TX = {}, MEDIA = { piso: [74, 69, 58], concreto: [137, 131, 119], grama: [145, 135, 93], lama: [83, 73, 59], casca: [95, 86, 64], rocha: [168, 155, 140], pedra: [135, 119, 99], asfalto: [90, 90, 85], areia: [146, 111, 76], neve: [165, 165, 167] };
function carregaTexturas() { // até a imagem chegar (ou se falhar), vale a cor média dela: nada fica preto
  if (window.TEXTURAS_NOVAS) return; const L = []; for (const n in MEDIA) for (const q of ['cor', 'rel']) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = q === 'cor' ? `rgb(${MEDIA[n]})` : 'rgb(128,128,205)'; x.fillRect(0, 0, 4, 4); const t = TX[n + q] = new THREE.Texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
    L.push(new Promise(ok => new THREE.ImageLoader().load(`texturas/${n}-${q}.jpg`, i => { t.image = i; t.needsUpdate = true; R.initTexture(t); ok(1); }, undefined, () => ok(0)))); }
  window.TEXTURAS_NOVAS = Promise.all(L);
}
const rapido = s => { s.fragmentShader = s.fragmentShader.replace(/texture2D\(tR,(\(i\+f\+\.5\)\/256\.|\(p\+\.5\)\/256\.)\)/g, 'texture2DLodEXT(tR,$1,0.)'); };
const jaPronta = s => { if (!PRONTA) return; s.uniforms.tF = TEX_F; const p = s.fragmentShader.lastIndexOf('void main() {'); s.fragmentShader = s.fragmentShader.slice(0, p) + GLSL_PRONTA + '\n' + s.fragmentShader.slice(p).replace(/\bfbm\((?=(?:uvw|vWp\.xz)\*\.(?:[0-4]|5[05]?\b))/g, 'fbmP('); }; // só as contas de escala grande, que cabem na imagem
const med = n => new THREE.Vector3(...MEDIA[n].map(v => Math.pow(v / 255, 2)));
const TI = (id, c, r, m, e) => { const t = T(c, r, m, e); return { c: t.c, r: t.r + id * 2, m: t.m, e: t.e }; }; // o tipo da superfície vai junto com a aspereza

// ----- material: textura real, relevo, sombra de canto e luz das lâmpadas já gravadas, reflexo da sala -----
const COMUM = `varying vec3 vMt;varying vec3 vWp;varying vec3 vWn;uniform float uT,uF,uC,uMo;uniform sampler2D tL;uniform vec4 uL;uniform samplerCube tCube;uniform vec3 bMin,bMax,bPos;
vec2 gX,gY;
vec2 gota(vec2 p,float s){vec2 i=floor(p),f=fract(p)-.5,h=fract(sin(vec2(dot(i,vec2(127.1,311.7))+s,dot(i,vec2(269.5,183.3))+s))*437.5);float t=fract(uT*1.25+h.x*7.);f-=(h-.5)*.4;float d=length(f)+1e-4;return f/d*smoothstep(.07,0.,abs(d-t*.32))*(1.-t);} // anel que uma gota abre na poça
vec3 cor(sampler2D t,vec2 u,float k,vec3 m){vec3 c=texture2DGradEXT(t,u*k,gX*k,gY*k).rgb;return c*c/m;}
vec3 rel(sampler2D t,vec2 u,float k){vec3 r=texture2DGradEXT(t,u*k,gX*k,gY*k).rgb;r.xy=r.xy*2.-1.;return r;}`;
const OBJ = 'if(vMt.z<.05){vec3 g=cor(tB,uvw,.27,mB);float k=vMt.y>.4?.35:.85;dif*=mix(vec3(1.),g,k);if(vMt.y<.4&&ru>.5){r=rel(tBr,uvw,.27);r.z=ru;r.xy*=1.2;}else{ru=clamp(ru+(1.-min(g.x,1.))*.35,.05,1.);}}';
const ROXO = 'float mk=smoothstep(.62-.2*uF,.75,fbm(vWp.xz*.13+11.));if(uF>0.&&mk>.01){float rk=1.-smoothstep(0.,.05,racha(vWp.xz*.33));brilho=vec3(.42,.06,1.)*rk*mk*uF*2.*(1.3+.5*sin(uT*1.7+vWp.x*.4+vWp.z*.3));dif*=1.-.8*rk*mk;}';
const TEMAS = {
  porto: `
	if(vWn.y>.7&&vWp.y<.12&&vWp.y>-.5&&vMt.z<.01){ // lajes de concreto do cais
	  vec3 t=cor(tB,uvw,.17,mB),t2=cor(tB,uvw.yx+5.3,.045,mB);r=rel(tBr,uvw,.17);vec2 q=fract(uvw/4.)-.5;float ju=smoothstep(.484,.494,max(abs(q.x),abs(q.y))),bd=smoothstep(.4,.5,max(abs(q.x),abs(q.y)));
	  dif*=t*mix(vec3(1.),t2,.75)*(.82+.34*h21(floor(uvw/4.)));float ol=smoothstep(.62,.72,fbm(uvw*.42+23.));dif*=1.-.55*ol;poca=smoothstep(.5,.6,fbm(uvw*.17+2.))*(1.-.4*bd);ru=mix(clamp(r.z*.95-.3*ol,.25,1.),.035,poca);
	  r.xy*=1.5*(1.-.95*poca);r.xy+=sign(q)*smoothstep(.476,.49,abs(q))*.6*(1.-poca);dif*=(1.-.68*ju)*(1.-.12*bd)*(1.-.5*poca);
	  ${ROXO}
	}else if(vMt.y>.3&&vMt.y<.4&&ru>.5){ // contêiner: tinta velha com ferrugem escorrida
	  vec3 g=cor(tB,uvw,.33,mB);float es=fbm(uvw*vec2(2.6,.32)+9.),fe=smoothstep(.6,.72,fbm(uvw*1.1+4.)*.62+es*.4+.2*(1.-smoothstep(0.,.45,vWp.y))+(g.x-1.)*.12);
	  dif*=mix(vec3(1.),g,.55)*mix(1.,.72,smoothstep(.45,.7,es));dif=mix(dif,mix(vec3(.12,.036,.013),vec3(.22,.085,.03),n2(uvw*7.))*g,fe);ru=mix(clamp(.42+.2*(1.-g.x),.2,1.),.93,fe);mt=mix(.12,0.,fe);r=rel(tBr,uvw,.33);r.xy*=.5+fe;
	}else ${OBJ}`,
  predio: `
	if(vWn.y>.7&&vWp.y<.12&&vMt.z<.01&&mt<.2){ // mármore preto polido
	  vec2 q=fract(uvw/3.)-.5,i=floor(uvw/3.);float ju=smoothstep(.4925,.4965,max(abs(q.x),abs(q.y))),h=h21(i+2.);vec2 w=uvw*.55+h*7.;float ve=1.-smoothstep(0.,.045,abs(fbm(w+vec2(n2(w*1.7),n2(w*1.7+4.))*1.4)-.5)),po=cor(tB,uvw,.12,mB).x;
	  dif=vec3(.011,.012,.0145)*(.75+.7*h)+vec3(.10,.115,.12)*ve*.3*smoothstep(.35,.7,fbm(uvw*.5+3.));float su=smoothstep(.95,.55,po);dif+=vec3(.02,.019,.018)*su;ru=.045+.05*h+.26*su;r.xy=(vec2(h,h21(i+9.))-.5)*.022;dif*=1.-.8*ju;ru=mix(ru,.7,ju);
	  ${ROXO}
	}else if(!hz&&vMt.z<.01&&ru<.32&&mt>.3){ // painéis escuros
	  vec2 b=uvw/vec2(1.6,2.375),q=fract(b)-.5;float ju=max(smoothstep(.488,.495,abs(q.x)),smoothstep(.491,.496,abs(q.y))),h=h21(floor(b));vec3 g=cor(tB,uvw,.3,mB);dif*=(.8+.5*h)*mix(vec3(1.),g,.5)*(1.-.85*ju);ru=clamp(.13+.12*h+.3*(1.-min(g.x,1.)),.08,.6);mt=.25;r.xy=(vec2(h,h21(floor(b)+5.))-.5)*.02;
	}else ${OBJ}`,
  rua: `
	if(vWn.y>.7&&vWp.y<.05&&vWp.y>-1.&&vMt.z<.01&&ru>.6){ // asfalto, com a pintura gasta por cima
	  float cl=smoothstep(.1,.2,max(dif.r,dif.g));vec3 t=cor(tA,uvw,.24,mA),g=cor(tB,uvw,.05,mB);r=rel(tAr,uvw,.24);vec2 pq=uvw/vec2(3.4,6.3),pi=floor(pq);pq=abs(fract(pq)-.5);float re=step(.84,h21(pi+4.))*step(max(pq.x,pq.y),.42),rb=re*smoothstep(.405,.42,max(pq.x,pq.y));
	  vec3 asf=vec3(.030,.031,.035)*t*mix(vec3(1.),g,.7)*(.75+.5*n2(uvw*.31))*mix(1.,.55,re)*(1.-.6*rb);float ga=smoothstep(.42,.72,fbm(uvw*2.3)*.75+(1.-min(t.x,1.4))*.3+.12);
	  dif=mix(asf,mix(dif*.8*mix(vec3(1.),t,.5),asf,ga),cl);poca=smoothstep(.55-.07*uMo,.63-.05*uMo,fbm(uvw*.16+3.));ru=mix(clamp(r.z*1.02,.4,1.)*(1.-.42*uMo),.035,poca);r.xy*=1.5*(1.-.96*poca);dif*=(1.-.5*poca)*(1.-.22*uMo);
	  if(uMo>0.&&poca>.05&&length(gX)+length(gY)<.05)r.xy+=(gota(uvw*2.6,0.)+gota(uvw*3.7+4.3,2.))*.30*poca*uMo;
	  ${ROXO}
	}else if(vWn.y>.7&&vWp.y<.3&&vWp.y>0.&&vMt.z<.01&&ru>.8){ // calçada
	  vec2 q=fract(uvw/1.6)-.5;float ju=smoothstep(.478,.492,max(abs(q.x),abs(q.y)));vec3 t=cor(tB,uvw,.22,mB);r=rel(tBr,uvw,.22);dif*=t*(.8+.35*h21(floor(uvw/1.6)))*(1.-.6*ju);float ch=smoothstep(.78,.82,n2(uvw*3.3))*.5;dif*=1.-ch;r.xy=r.xy*1.2+sign(q)*smoothstep(.465,.485,abs(q))*.5;ru=clamp(r.z*.9,.35,1.);
	}else ${OBJ}`,
  espaco: OBJ,
  pedra: `
	if(vMt.y<.01&&vMt.z<.01&&vMt.x>.985&&vMt.x<1.5&&max(dif.r,dif.g)>.03){ // areia pisada
	  vec3 t=cor(tA,uvw,.24,mA),t2=cor(tA,uvw.yx+3.1,.061,mA);r=rel(tAr,uvw,.24);vec3 r2=rel(tAr,uvw.yx+3.1,.061);float on=n2(uvw*.9)-.5;dif*=mix(vec3(1.),t,.85)*mix(vec3(1.),t2,.8)*(1.+.25*on)*.92;r.xy=r.xy*1.5+r2.yx*1.1;ru=.97;
	}else if(vMt.y<.01&&vMt.z<.01&&vMt.x>.9&&vMt.x<.985){ // blocos de pedra
	  vec2 tm=hz?vec2(2.3,1.7):vec2(1.25,.62),b=uvw/tm;float ln=floor(b.y);b.x+=.5*mod(ln,2.)+(hz?0.:.22*h21(vec2(ln,3.)));vec2 i=floor(b),f=(fract(b)-.5)*tm;float h=h21(i+7.),qb=(n2(uvw*5.)-.5)*.045+(n2(uvw*17.)-.5)*.02;vec2 d=tm*.5-abs(f)+qb;float px=max(length(gX),length(gY)),e=min(d.x,d.y),ju=1.-smoothstep(.018,.04+px,e);
	  vec3 g=cor(tC,uvw+h*5.,.31,mC),g2=cor(tB,uvw,.09,mB);r=rel(tCr,uvw+h*5.,.31);dif*=(.66+.55*h)*g*mix(vec3(1.),g2,.8);dif=mix(dif,dif*vec3(1.12,.92,.8),step(.7,h21(i+31.)));dif*=1.-.75*ju;if(!hz)dif*=mix(.72,1.,smoothstep(0.,1.6,vWp.y));
	  vec2 bi=sign(f)*(1.-smoothstep(.02,.11,d))*exp(-px*14.);r.xy=r.xy*1.5+bi*.75+(vec2(h,h21(i+13.))-.5)*.12;ru=.94;
	}else ${OBJ}`,
  gelo: `
	if(vWn.y>.7&&vWp.y<.12&&vMt.z<.01&&ru<.35){ // gelo liso: rachaduras na superfície e outras lá no fundo
	  vec3 vd=cameraPosition-vWp;vec2 fu=uvw-vd.xz/max(vd.y,.6)*.32;float a=fbm(uvw*.3),c1=1.-smoothstep(0.,.018,racha(uvw*.22)),c2=1.-smoothstep(0.,.05,racha(fu*.37+5.)),bo=smoothstep(.79,.86,n2(fu*3.1))*.5,nv=smoothstep(.5,.72,fbm(uvw*.55+3.));vec3 t=cor(tA,uvw,.3,mA);r=rel(tAr,uvw,.3);
	  dif*=mix(.38,.85,a);dif+=vec3(.16,.26,.31)*c2*.32+vec3(.45,.58,.64)*c1*.34+vec3(.2,.32,.38)*bo*.25;dif=mix(dif,vec3(.42,.52,.6)*t,nv*.6);ru=mix(.05+.1*a,.85,nv*.8);ru=mix(ru,.5,c1);r.xy*=nv*1.1;mt=0.;
	}else if(!hz&&vMt.z<.01&&ru>.75&&ru<.9){ // blocos congelados
	  vec2 tm=vec2(2.4,1.2),b=uvw/tm;b.x+=.5*mod(floor(b.y),2.);vec2 i=floor(b),f=(fract(b)-.5)*tm;float h=h21(i+7.),px=max(length(gX),length(gY));vec2 d=tm*.5-abs(f)+(n2(uvw*4.)-.5)*.05;float ju=1.-smoothstep(.015,.045+px,min(d.x,d.y));vec3 g=cor(tB,uvw+h*3.,.28,mB);r=rel(tBr,uvw+h*3.,.28);
	  float nv=smoothstep(.62,.85,fbm(uvw*vec2(.8,.45)+h*.3)+.42*(1.-smoothstep(0.,1.8,vWp.y))+.25*ju);dif*=(.72+.5*h)*g*(1.-.6*ju);dif=mix(dif,vec3(.46,.57,.66),nv*.75);ru=mix(.42+.3*h,.95,nv);vec2 bi=sign(f)*(1.-smoothstep(.02,.1,d))*exp(-px*14.);r.xy=r.xy*1.5*(1.-.5*nv)+bi*.7;
	}else if(vMt.z<.05){vec3 g=cor(tB,uvw,.3,mB);dif*=mix(vec3(1.),g,ru<.3?.3:.8);float nv=smoothstep(.55,.85,vWn.y)*smoothstep(.3,.6,n2(uvw*1.3));if(ru>.4){r=rel(tBr,uvw,.3);r.xy*=1.2;}dif=mix(dif,vec3(.5,.6,.68),nv*.6);ru=mix(ru,.9,nv*.7);}`,
  neve: `
	if(vMt.z<.05&&ru>.93){vec3 t=cor(tA,uvw,.2,mA),t2=cor(tA,uvw.yx+3.7,.047,mA);r=rel(tAr,uvw,.2);vec3 r2=rel(tAr,uvw.yx+3.7,.047);dif*=t*mix(vec3(1.),t2,.7);r.xy=r.xy*1.4+r2.yx*1.2;ru=.9;float l=exp(-length(vViewPosition)*.09);brilho=vec3(.75,.9,1.)*step(.9955,h21(floor(uvw*42.)))*l*(.5+.5*sin(uT*2.+uvw.x*9.+uvw.y*7.))*.8;}
	else if(vMt.z<.05){vec3 g=cor(tB,uvw,.16,mB);dif*=g;if(ru>.4){r=rel(tBr,uvw,.16);r.xy*=1.6;}float nv=smoothstep(.35,.7,vWn.y+(n2(uvw*1.2)-.5)*.5);dif=mix(dif,vec3(.42,.54,.63)*cor(tA,uvw,.2,mA),nv*.9);ru=mix(ru,.92,nv);}`
};
const CHAO = { 0: `
if(id<.5&&vWn.y>.7&&vWp.y<.02){ // piso
  vec3 t=cor(tA,uvw,.2083,mA);r=rel(tAr,uvw,.2083);dif*=mix(vec3(1.),t,.8);
  poca=smoothstep(.5,.6,fbm(uvw*.2+1.));ru=mix(clamp(r.z*.72,.2,1.),.035,poca);r.xy*=1.3*(1.-.93*poca);dif*=1.-.5*poca;
  float mk=smoothstep(.62-.2*uF,.75,fbm(vWp.xz*.13+11.));if(mk>.01){float rk=1.-smoothstep(0.,.05,racha(vWp.xz*.33));brilho=vec3(.42,.06,1.)*rk*mk*uF*2.*(1.3+.5*sin(uT*1.7+vWp.x*.4+vWp.z*.3));dif*=1.-.8*rk*mk;}
}else if(id>.5&&id<1.5&&aw.y<.6){ // azulejo de metrô
  vec3 g=cor(tB,uvw+3.7,.21,mB);vec2 b=uvw/vec2(.44,.22);float ln=floor(b.y);b.x+=.5*mod(ln,2.);vec2 i=floor(b),f=fract(b)-.5;vec2 px=(abs(gX)+abs(gY))/vec2(.44,.22);float lon=smoothstep(.25,.9,max(px.x,px.y));
  vec2 bo=smoothstep(vec2(.455,.41)-px*.5,vec2(.488,.475)+px*.5,abs(f));float jt=max(bo.x,bo.y)*(1.-lon)+lon*.16;float h=h21(i+3.);
  float falta=step(.8,n2(uvw*.45+7.)*.75+h*.3)*step(.68,n2(uvw*.45+7.));
  vec3 az=dif*(.86+.2*h)*mix(vec3(1.),g,.5);float sj=smoothstep(.35,.8,fbm(uvw*vec2(.9,.35)+2.));az*=mix(vec3(1.),vec3(.62,.55,.47),sj*.75);
  dif=mix(az,vec3(.075,.07,.066)*g,jt);ru=mix(.13+.3*sj,.85,jt);r=vec3(sign(f)*bo*vec2(-.55,-.55)*(1.-lon)+(vec2(h,h21(i+9.))-.5)*.07,ru);
  if(falta>.5){dif=vec3(.16,.145,.13)*g;ru=.9;r=rel(tBr,uvw,.21);r.xy*=1.4;}
}else if(id>1.5&&id<2.5){ // faixa tátil
  vec2 f=fract(uvw/.14)-.5;float d=length(f),lon=smoothstep(.2,.7,max(length(gX),length(gY))/.14);float bt=(1.-smoothstep(.2,.34,d))*(1.-lon);vec3 g=cor(tB,uvw,.4,mB);dif*=mix(vec3(.7),vec3(1.12),bt)*mix(vec3(1.),g,.65);if(aw.y>.6)r.xy=-f*smoothstep(.12,.26,d)*(1.-smoothstep(.3,.38,d))*3.*(1.-lon);
}else if(vMt.z<.05){vec3 g=cor(tB,uvw,.27,mB);float k=vMt.y>.4?.35:.85;dif*=mix(vec3(1.),g,k);if(vMt.y<.4&&ru>.5){r=rel(tBr,uvw,.27);r.xy*=1.2;}else{ru=clamp(ru+(1.-min(g.x,1.))*.35,.05,1.);}}
`, 1: `
if(id>.5&&id<1.5){ // terreno
  float nz=fbm(uvw*.6);float gr=smoothstep(.12,.55,vWp.y+(nz-.5)*.7);vec3 a=cor(tA,uvw,.3,mA),b=cor(tB,uvw,.28,mB);vec3 ra=rel(tAr,uvw,.3),rb=rel(tBr,uvw,.28);
  dif=mix(vec3(.085,.06,.04)*b,dif*a*mix(.75,1.3,n2(uvw*.23+4.)),gr);r=mix(rb,ra,gr);r.xy*=1.3;ru=mix(clamp(rb.z*.7+.28,.5,1.),.95,gr);
}else if(id>1.5&&id<2.5){dif*=cor(tC,uvw,.42,mC);r=rel(tCr,uvw,.42);r.xy*=1.5;float mg=smoothstep(.45,.75,vWn.y*.6+n2(uvw*1.7)*.6);dif=mix(dif,vec3(.05,.075,.022)*(.6+.8*n2(uvw*7.)),mg*.75);ru=.85;float um=1.-smoothstep(.1,.38,vWp.y);dif*=1.-.5*um;ru=mix(ru,.25,um);}
else if(id>2.5&&id<3.5){vec2 q=vec2(atan(vWn.x,vWn.z)*.32+vWp.x*.2,vWp.y);dif*=cor(tD,q,.6,mD);r=rel(tDr,q,.6);r.xy*=1.3;ru=.92;}
else if(id>3.5&&id<4.5){dif*=cor(tE,uvw,.5,mE);r=rel(tEr,uvw,.5);r.xy*=1.6;ru=.9;float mg=smoothstep(.55,.8,fbm(uvw*.9+vWp.y));dif=mix(dif,vec3(.05,.07,.025),mg*.6);}
`, ...TEMAS };
const TEXS = { 0: { A: 'piso', B: 'concreto' }, 1: { A: 'grama', B: 'lama', C: 'rocha', D: 'casca', E: 'pedra' }, porto: { B: 'concreto' }, predio: { B: 'concreto' }, rua: { A: 'asfalto', B: 'concreto' }, espaco: { B: 'concreto' }, pedra: { A: 'areia', B: 'concreto', C: 'pedra' }, gelo: { A: 'neve', B: 'rocha' }, neve: { A: 'neve', B: 'rocha' } };
const BRANCO = new THREE.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1, THREE.RGBAFormat); BRANCO.needsUpdate = true;
function matNova(f, forca, rad = 0) {
  carregaTexturas();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide }), U = m.userData.u = { uC: { value: 0 }, tCube: { value: null }, tL: { value: BRANCO }, uL: { value: new THREE.Vector4() }, bMin: { value: v3() }, bMax: { value: v3() }, bPos: { value: v3() }, uF: { value: forca }, uMo: { value: 0 } };
  m.userData.t = { value: 0 }; m.customProgramCacheKey = () => 'nova' + f + rad;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tR: TEX_R, uT: m.userData.t }); let dec = ''; for (const k in TEXS[f]) { const n = TEXS[f][k]; s.uniforms['t' + k] = { value: TX[n + 'cor'] }; s.uniforms['t' + k + 'r'] = { value: TX[n + 'rel'] }; s.uniforms['m' + k] = { value: med(n) }; dec += `uniform sampler2D t${k},t${k}r;uniform vec3 m${k};`; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mat;varying vec3 vMt;varying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMt=mat;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMUM + dec + ruido())
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 aw=abs(vWn);bool hz=aw.y>.6,lx=aw.x>aw.z;vec2 uvw=hz?vWp.xz:(lx?vWp.zy:vWp.xy);vec3 tu=hz||!lx?vec3(1.,0.,0.):vec3(0.,0.,1.),tv=hz?vec3(0.,0.,1.):vec3(0.,1.,0.);
${rad ? `if(!hz){float an=atan(vWp.x,vWp.z);uvw=vec2(an*${rad}.,vWp.y);tu=vec3(cos(an),0.,-sin(an));}` : ''}gX=dFdx(uvw);gY=dFdy(uvw);if(abs(gX.x)+abs(gY.x)>9.)gX=gY=vec2(0.);float mt=vMt.y;float id=floor(vMt.x*.5+.001),ru=vMt.x-2.*id,poca=0.;vec3 dif=diffuseColor.rgb,r=vec3(0.,0.,1.),brilho=vec3(0.);
${CHAO[f]}
diffuseColor.rgb=dif;vec4 lm=texture2D(tL,(vWp.xz+vWn.xz*.55-uL.xy)*uL.zw);float ao=mix(lm.r,1.,smoothstep(.1,1.5,vWp.y));if(!hz)ao*=mix(.5,1.,smoothstep(0.,1.1,vWp.y));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(ru,.03,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{normal=normalize(normal+(viewMatrix*vec4(tu*r.x+tv*r.y,0.)).xyz);}')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vMt.z+brilho+diffuseColor.rgb*(vec3(.72,.86,1.)*lm.g+vec3(1.,.66,.34)*lm.b)*(1.-.6*smoothstep(2.,7.,vWp.y));')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
if(uC>0.&&material.specularRoughness<.6){vec3 rd=inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix);vec3 q=max((bMax-vWp)/rd,(bMin-vWp)/rd);float tt=max(0.,min(min(q.x,q.y),q.z));vec3 rc=min(textureCubeLodEXT(tCube,vWp+rd*tt-bPos,material.specularRoughness*7.).rgb,vec3(5.));radiance=mix(radiance,rc,uC*(1.-smoothstep(.35,.6,material.specularRoughness)));}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.45);'); rapido(s); jaPronta(s);
  };
  return m;
}
function matAguaNova(cor, U) { // água calma, com o reflexo do parque
  const m = new THREE.MeshStandardMaterial({ color: C(cor), roughness: .05, metalness: 0, transparent: true, opacity: .8 }); m.userData.t = { value: 0 }; m.customProgramCacheKey = () => 'aguanova';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tR: TEX_R, uT: m.userData.t }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uT,uC;uniform sampler2D tL;uniform vec4 uL;uniform samplerCube tCube;uniform vec3 bMin,bMax,bPos;' + GLSL_IMAGEM + 'float ond(vec2 w){return n2(w*1.1+uT*.22)+.5*n2(w*2.7-uT*.31)+.22*n2(w*6.3+uT*.5);}')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec2 w=vWp.xz;float a0=ond(w),lj=exp(-length(vViewPosition)*.035);normal=normalize(normal+(viewMatrix*vec4(a0-ond(w+vec2(.1,0.)),0.,a0-ond(w+vec2(0.,.1)),0.)).xyz*(.1+.32*lj));vec4 lm=texture2D(tL,(w-uL.xy)*uL.zw);')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
if(uC>0.){vec3 rd=inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix);rd.y=abs(rd.y)+.01;vec3 q=max((bMax-vWp)/rd,(bMin-vWp)/rd);float tt=min(min(q.x,q.y),q.z);radiance=min(textureCubeLodEXT(tCube,vWp+rd*tt-bPos,.6).rgb,vec3(5.));}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat fr=pow(1.-saturate(dot(geometry.viewDir,normal)),4.);reflectedLight.indirectSpecular*=mix(1.5,1.15,fr)*mix(.55,1.,lm.r);reflectedLight.indirectDiffuse*=lm.r;reflectedLight.directDiffuse+=vec3(1.,.66,.34)*lm.b*.035;diffuseColor.a=mix(.62,.97,fr);');
  };
  return m;
}
// sombra de canto (vermelho), luz fria (verde) e luz quente (azul) calculadas uma vez, vistas de cima
function gravaLuz(U, X, Z, caixas, frias, quentes, ab = .55, raio = 0) {
  const W = Z > X * 3 ? 96 : 192, H = Math.round(W * Z / X), N = W * H, A = new Float32Array(N).fill(1), F = new Float32Array(N), Q = new Float32Array(N), d = new Uint8Array(N * 4), px = i => ((i + .5) / W * 2 - 1) * X, pz = j => ((j + .5) / H * 2 - 1) * Z;
  const area = (x, z, R, fn) => { const i0 = Math.max(0, Math.floor((x - R + X) / (2 * X) * W)), i1 = Math.min(W - 1, Math.ceil((x + R + X) / (2 * X) * W)), j0 = Math.max(0, Math.floor((z - R + Z) / (2 * Z) * H)), j1 = Math.min(H - 1, Math.ceil((z + R + Z) / (2 * Z) * H)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * W + i, px(i) - x, pz(j) - z); }; // só os pontos perto de cada coisa
  for (const o of caixas) area(o.x, o.z, (o.r || Math.hypot(o.hx, o.hz)) + 3, (k, dx, dz) => { let q; if (o.r) q = Math.hypot(dx, dz) - o.r; else { const u = Math.abs(dx * o.c - dz * o.s) - o.hx, v = Math.abs(dx * o.s + dz * o.c) - o.hz; q = Math.hypot(Math.max(u, 0), Math.max(v, 0)); } if (q < 3) A[k] *= 1 - .68 * Math.exp(-Math.max(0, q) / ab); });
  for (const [L, D] of [[frias, F], [quentes, Q]]) for (const [a, b, f, r] of L) area(a, b, r * 3.4, (k, dx, dz) => { D[k] += f * Math.exp(-(dx * dx + dz * dz) / (2 * r * r)); });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = j * W + i, k = n * 4; let a = A[n]; if (raio) a *= 1 - .6 * Math.exp(-Math.max(0, raio - Math.hypot(px(i), pz(j))) / .9); d[k] = 255 * Math.max(.16, a); d[k + 1] = Math.min(255, F[n] * 255); d[k + 2] = Math.min(255, Q[n] * 255); d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.tL.value = t; U.uL.value.set(-X, -Z, 1 / (2 * X), 1 / (2 * Z)); return t;
}
class CenaNova extends Cena {
  constructor(f, forca) { super(f + 1, forca, 'velho'); this.mp = matPredio(); this.mat = matNova(f, forca); this.U = this.mat.userData.u; this.copas = []; }
  arvore(x, z, h = 7, seca = false) {
    const tr = TI(3, '#4a3828', .92), longe = Math.hypot(x, z) > 24, q = longe ? .6 : 1;
    this.S.add(loft([[-.3, .62, .6], [h * .05, .36, .34], [h * .2, .24, .23], [h * .5, .18, .18, .15, .12], [h * .78, .06, .06, .3, .25]], { nu: 12 * q, nv: 10 * q }), tr, { p: [x, 0, z] });
    const n = seca ? 9 : 7; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, y = h * (.3 + i * .065); this.S.add(mecha(v3(x + .08, y, z + .06), v3(Math.cos(a), .75, Math.sin(a)), h * (.46 - i * .025), .1 * h / 8, .12, null, 5), tr); if (seca) this.S.add(mecha(v3(x + Math.cos(a) * h * .14, y + h * .13, z + Math.sin(a) * h * .14), v3(Math.cos(a + .9), .9, Math.sin(a + .9)), h * .2, .04, .1, null, 4), tr); }
    if (!seca) {
      const cy = h * .74, R = h * .36, tons = ['#4d7434', '#5c8439', '#40662f', '#6d8a3c', '#55793a'], base = C(pick(tons)), k = longe ? 9 : 14, m = longe ? 10 : 16;
      for (let i = 0; i < k; i++) { // tufos em volta da copa
        const e = 1 - 2 * (i + .5) / k, a = i * 2.39996 + x, s = Math.sqrt(1 - e * e), bx = Math.cos(a) * s * R * .78, by = e * R * .62, bz = Math.sin(a) * s * R * .78, rb = R * rnd(.36, .5);
        for (let j = 0; j < m; j++) { const e2 = rnd(-1, 1), a2 = rnd(TAU), s2 = Math.sqrt(1 - e2 * e2), f = rnd(.55, 1), px = bx + Math.cos(a2) * s2 * rb * f, py = by + e2 * rb * f, pz = bz + Math.sin(a2) * s2 * rb * f; const N = v3(px * .6 + Math.cos(a2) * s2 * rb, py * .8 + e2 * rb + R * .22, pz * .6 + Math.sin(a2) * s2 * rb).normalize(), fora = clamp(Math.hypot(px, py * 1.25, pz) / R, 0, 1), luz = (.3 + .7 * fora * fora) * (.62 + .38 * (N.y * .5 + .5)) * rnd(.82, 1.18);
          this.copas.push([x + px, cy + py, z + pz, R * rnd(.52, .8) * (longe ? 1.2 : 1), base.clone().multiplyScalar(luz * 1.25), N]); }
      }
    }
    this.oc(x, z, .45, h * .6);
  }
  fim(o) { super.fim(o); if (this.copas.length) this.g.add(malhaCopa(this.copas)); return this; }
}
let TEXF = null;
function desenhoFolhas() {
  if (TEXF) return TEXF; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 190; i++) { const a = rnd(TAU), d = Math.sqrt(Math.random()) * 104, k = lerp(.5, 1, i / 190) * rnd(.85, 1.1); x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(a + rnd(-1, 1)); const g = v => Math.min(255, v * k * 255) | 0; x.fillStyle = `rgb(${g(.96)},${g(1)},${g(.86)})`; const s = rnd(.75, 1.25); x.beginPath(); x.moveTo(-15 * s, 0); x.quadraticCurveTo(-2, -10 * s, 17 * s, 0); x.quadraticCurveTo(-2, 10 * s, -15 * s, 0); x.fill(); x.strokeStyle = `rgba(20,40,10,.35)`; x.lineWidth = 1; x.beginPath(); x.moveTo(-13 * s, 0); x.lineTo(14 * s, 0); x.stroke(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return TEXF = t;
}
function malhaCopa(L) { // folhas: cada recorte recebe a luz como parte de uma copa redonda
  const g = new THREE.PlaneGeometry(1, 1); g.setAttribute('nI', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => [l[5].x, l[5].y, l[5].z])), 3));
  const mt = new THREE.MeshLambertMaterial({ map: desenhoFolhas(), alphaTest: .42, side: THREE.DoubleSide }), t = { value: 0 }; mt.customProgramCacheKey = () => 'copa';
  mt.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 nI;').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize(normalMatrix*nI);'); s.fragmentShader = s.fragmentShader.replace(/\( gl_FrontFacing \) \? vLightFront : vLightBack/g, 'vLightFront').replace(/\( gl_FrontFacing \) \? vIndirectFront : vIndirectBack/g, 'vIndirectFront'); };
  const m = new THREE.InstancedMesh(g, mt, L.length), o = new THREE.Object3D(); L.forEach(([x, y, z, s, c], i) => { o.position.set(x, y, z); o.rotation.set(rnd(-1.1, 1.1), rnd(TAU), rnd(TAU), 'YXZ'); o.scale.set(s, s, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c); }); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: desenhoFolhas(), alphaTest: .42 }); return m;
}

// ----- cartazes do metrô: uma imagem só, uma malha só -----
function cartazes(L) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d'), tx = (s, a, b, f, c, al = 'center') => { x.font = `700 ${f}px Arial, sans-serif`; x.fillStyle = c; x.textAlign = al; x.fillText(s, a, b); };
  x.fillStyle = '#e6e2d6'; x.fillRect(0, 0, 256, 384); tx('MAPA DAS LINHAS', 128, 36, 22, '#222'); x.lineWidth = 9; x.lineJoin = 'round'; for (const [c, p] of [['#c8322c', [[60, 60], [60, 170], [130, 240], [130, 360]]], ['#2a63b0', [[200, 60], [200, 140], [100, 230], [100, 360]]], ['#3b8f4a', [[20, 200], [120, 200], [190, 270], [236, 270]]], ['#e0a020', [[20, 300], [90, 300], [230, 130]]]]) { x.strokeStyle = c; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); x.fillStyle = '#fff'; p.forEach(q => { x.beginPath(); x.arc(q[0], q[1], 6, 0, 7); x.fill(); }); }
  const g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#e7a066'); g.addColorStop(.6, '#5d7d4a'); g.addColorStop(1, '#26402c'); x.fillStyle = g; x.fillRect(256, 0, 256, 384); x.fillStyle = '#1d3323'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(270 + i * 30, 230 + (i % 3) * 14, 30, 0, 7); x.fill(); } tx('CENTRAL', 384, 80, 44, '#fff8e6'); tx('PARK', 384, 126, 44, '#fff8e6'); tx('Linhas 1 2 3', 384, 350, 24, '#fff8e6');
  x.fillStyle = '#17181c'; x.fillRect(512, 0, 256, 384); x.fillStyle = '#e2b21e'; x.fillRect(512, 0, 256, 70); tx('ATENÇÃO', 640, 50, 40, '#17181c'); tx('Fique atrás', 640, 170, 38, '#fff'); tx('da faixa', 640, 215, 38, '#fff'); tx('amarela', 640, 260, 38, '#e2b21e'); x.fillStyle = '#e2b21e'; x.fillRect(540, 310, 200, 16);
  x.fillStyle = '#0e0f12'; x.fillRect(768, 0, 256, 256); tx('42', 896, 130, 120, '#f2f2ee'); tx('St', 896, 210, 66, '#f2f2ee');
  x.globalCompositeOperation = 'multiply'; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(90,75,60,${rnd(.03, .16)})`; x.beginPath(); x.arc(rnd(1024), rnd(400), rnd(3, 34), 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; const p = [], n = [], u = [], ix = [], UV = [[0, 0, 256, 384], [256, 0, 256, 384], [512, 0, 256, 384], [768, 0, 256, 256]];
  for (const [k, X, Y, Z, w, h, ry] of L) { const b = p.length / 3, c = Math.cos(ry), s = Math.sin(ry), [a, d, e, f] = UV[k]; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(X + c * i * w / 2, Y + j * h / 2, Z - s * i * w / 2); n.push(s, 0, c); u.push((a + (i > 0 ? e : 0)) / 1024, 1 - (d + (j < 0 ? f : 0)) / 512); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const q = new THREE.BufferGeometry(); q.setIndex(ix); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, roughness: .35, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .07 })); m.receiveShadow = true; return m;
}

// ===== 1: METRÔ =====
function metroNovo() {
  const c = new CenaNova(0, .35), az = TI(1, '#d3d2c6', .2), azul = TI(1, '#1f5a78', .2), es = T('#565a5e', .88), viga = T('#34433f', .55, .45), am = TI(2, '#e0b32a', .6), mt = T('#8e959c', .26, .85), jan = T('#0a0d12', .08, .4), base = T('#2a2d30', .8), H = 7.2;
  const parede = p => p.y < .32 ? base : Math.abs(p.y - 2.4) < .28 ? azul : az;
  const fatias = (x, z, w, d, ys) => { for (let i = 0; i < ys.length - 1; i++) { const [y, t] = ys[i]; c.cx(x, y, z, w, ys[i + 1][0] - y, d, t); } }; // faixas de cor com corte reto
  const PAR = [[0, base], [.32, az], [2.1, azul], [2.68, az], [5.9, es], [H]];
  c.chao(44, 92, T('#6a6863', .6));
  for (const s of [-1, 1]) { fatias(s * 18.2, 0, .6, 62, PAR); c.cx(s * 12.2, .001, 0, .7, .02, 51, am); c.cx(s * 17.8, 5.82, 0, .3, .16, 52, viga); }
  for (const s of [-1, 1]) { for (const q of [-12, 12]) fatias(q, s * 26, 13, 1.2, PAR); c.cx(0, 5, s * 26, 12, H - 5, 1.2, es); c.cx(0, 4.9, s * 25.2, 12, .3, .3, T('#7a2be0', .3, 0, 2)); for (const q of [-1, 1]) c.cx(q * 5.75, 0, s * 25.3, .5, 5, .3, viga);
    // corredor que continua depois da porta
    for (const q of [-1, 1]) fatias(q * 6.3, s * 35, .6, 17, [[0, base], [.32, az], [2.1, azul], [2.68, az], [5]]); c.cx(0, 5, s * 35, 13, .5, 17, es); c.cx(0, 4.86, s * 31, .35, .12, 4, T('#dff0ff', .4, 0, 3)); fatias(0, s * 43.4, 13, .6, [[0, base], [.32, az], [5]]); }
  for (let i = 0; i < 15; i++) c.cx(0, 0, -34 - i * .42, 9, .3 * (i + 1), .44, T('#8f8d86', .85)); for (const q of [-4.4, 0, 4.4]) c.S.add(caixa(), T('#a9adb0', .25, .9), { p: [q, 3.05, -37], s: [.08, .08, 7.2], r: [.62, 0, 0] });
  c.entulho(0, 37, 46, 4.6, '#77746d'); for (const [x, y, z, r] of [[-2.4, 1.1, 36, .5], [2.2, 1.5, 38, -.6], [.4, 2.4, 39, .25]]) c.S.add(caixa(), T('#7e7c76', .9), { p: [x, y, z], s: [4.4, .35, 3], r: [.35, r, r * .8] });
  // teto com buraco no meio, vigas em I, canos e conduítes
  for (const [x, z, w, d] of [[-11.5, 0, 13, 62], [11.5, 0, 13, 62], [0, -20, 10, 22], [0, 20, 10, 22]]) c.cx(x, H, z, w, .5, d, es);
  const vigaI = (x, z, w) => { c.cx(x, H - .5, z, w, .5, .14, viga); c.cx(x, H - .5, z, w, .07, .5, viga); }; for (let z = -24; z <= 24; z += 6) { if (Math.abs(z) > 8) vigaI(0, z, 36); else for (const s of [-1, 1]) vigaI(s * 11.5, z, 13); }
  for (const [x, r, t] of [[-9.6, .13, T('#7d3a26', .6, .3)], [-9.2, .07, T('#7f858a', .35, .8)], [9.5, .11, T('#7f858a', .35, .8)], [9.9, .07, T('#7d3a26', .6, .3)], [6.1, .06, T('#22262a', .6, .3)], [-6.1, .06, T('#22262a', .6, .3)]]) { c.S.add(cil(8), t, { p: [x, H - .78, 0], s: [r, 51, r], r: [Math.PI / 2, 0, 0] }); for (let z = -21; z <= 21; z += 7) c.cx(x, H - .8 - r, z, r * 3.2, .05, .16, base); }
  for (const s of [-1, 1]) for (const [y, r] of [[4.9, .05], [5.05, .05], [5.25, .08]]) c.S.add(cil(6), T('#1d2023', .55, .3), { p: [s * 17.82, y, 0], s: [r, 51, r], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -8 + i * 1.45; c.S.add(mecha(v3(s * rnd(4.7, 5.05), H + .1, z), v3(-s * .22, -1, rnd(-.2, .2)), rnd(.7, 2.4), .035, 0, null, 6), T(i % 3 ? '#1a1b1e' : '#6d4a35', .7, .3)); } // fios e ferros do buraco
  for (const s of [-1, 1]) for (let z = -8; z < 9; z += 1.7) c.cx(s * 4.86, H - rnd(.05, .3), z, rnd(.3, .9), rnd(.3, .6), 1.6, es, [rnd(-.2, .2), rnd(-.3, .3), 0]);
  // colunas
  const plc = []; for (let z = -21; z <= 21; z += 7) for (const s of [-1, 1]) if (!(z === 7 && s > 0)) { const x = s * 7.6; fatias(x, z, .75, .75, [[0, base], [.3, azul], [1.3, az], [H - .85]]); c.ob(x, z, .375, .375, 0, H); c.cx(x, H - .85, z, 1.05, .35, 1.05, viga); for (const a of [-1, 1]) for (const b of [-1, 1]) c.cx(x + a * .365, .3, z + b * .365, .07, 2.2, .07, viga); for (const b of [-1, 1]) plc.push([3, x, 3.1, z + b * .392, .56, .56, b > 0 ? 0 : Math.PI]); }
  c.cx(8.4, .1, 6.2, .75, 5.6, .75, az, [1.35, .5, .1]); c.ob(8.6, 7.6, .8, 2.6, .5, 1);
  // trens
  const tn = typeof FINAIS !== 'undefined' && FINAIS.tremEst(); /* o trem da cutscene; sem ele, o antigo */ const trem = (x, z, r, inc) => { if (tn) return tn(c, x, z, r, inc); const m = new Molde(), fx = T('#6f767d', .3, .85), pr = T('#141518', .5, .3); m.add(caixa(), mt, { p: [0, 1.6, 0], s: [2.5, 2.9, 14] }); for (const s of [-1, 1]) { for (let i = -3; i <= 3; i++) m.add(caixa(), i % 2 ? jan : fx, { p: [s * 1.27, i % 2 ? 2 : 1.6, i * 1.95], s: [.04, i % 2 ? .95 : 2.3, 1.35] }); for (const i of [-2, 0, 2]) { m.add(caixa(), jan, { p: [s * 1.295, 2.05, i * 1.95], s: [.02, .8, .95] }); m.add(caixa(), pr, { p: [s * 1.3, 1.6, i * 1.95], s: [.02, 2.3, .05] }); } for (let k = 0; k < 6; k++) m.add(caixa(), fx, { p: [s * 1.255, .95 + k * .09, 0], s: [.03, .03, 13.9] }); m.add(caixa(), T('#17181a', .8), { p: [s * 1.1, 3.02, 0], s: [.35, .14, 14] }); } m.add(caixa(), T('#14489c', .35, .2), { p: [0, .75, 0], s: [2.6, .2, 14.03] }); m.add(caixa(), T('#7c8288', .5, .7), { p: [0, 3.12, 0], s: [1.9, .16, 13.6] }); m.add(caixa(), jan, { p: [0, 2.1, 7.02], s: [1.9, 1, .05] }); for (const s of [-1, 1]) m.add(cil(12), T('#ffd9a0', .3, 0, 1.6), { p: [s * .8, 1, 7.04], s: [.16, .08, .16], r: [Math.PI / 2, 0, 0] }); m.add(caixa(), T('#17181a', .8), { p: [0, .1, 0], s: [2.1, .4, 12.5] }); for (const s of [-1, 1]) for (const w of [-5, -3.6, 3.6, 5]) m.add(cil(14), T('#3a342f', .5, .7), { p: [s * .75, .28, w], s: [.4, .12, .4], r: [0, 0, Math.PI / 2] }); c.junta(m, x, .15, z, [0, r, inc]); c.ob(x, z, 1.35, 7.1, r, 3.2); };
  trem(-14.4, 4, .12, .12); trem(13.6, -9, -.35, -.2); trem(14.9, 14, .05, 0);
  for (const s of [-1, 1]) for (const k of [-1, 1]) c.cx(s * 14.5 + k * .72, .03, 0, .1, .12, 51, T('#8a7f76', .28, .9)); for (let z = -25; z < 25.4; z += 1.1) for (const s of [-1, 1]) c.cx(s * 14.5, .021, z, 2.3, .05, .3, T('#3a2c22', .95));
  // bancos de ripa, lixeiras, cones
  for (const [x, z] of [[-9, -9], [-9.4, 14]]) { for (const k of [-.36, -.12, .12, .36]) c.cx(x + k, .42, z, .2, .07, 3.2, T('#7a5030', .6)); c.ob(x, z, .5, 1.6, 0, .52); for (const w of [-1.3, 0, 1.3]) { c.cx(x, 0, z + w, .86, .42, .08, viga); } }
  for (const [x, z] of [[-6.6, -14], [6.6, 14], [-6.7, 7]]) { c.S.add(cil(14, 1.08), T('#2f4a3f', .5, .4), { p: [x, .45, z], s: [.3, .9, .3] }); c.S.add(cil(14), T('#111214', .9), { p: [x, .91, z], s: [.27, .03, .27] }); c.oc(x, z, .34, 1); }
  for (const [x, z, t] of [[3.9, -9.5, 0], [-3.6, 8.2, 0], [5, 9.4, 1]]) { const o = T('#d9541e', .6), b = T('#e8e4da', .6); c.cx(x, .001, z, .42, .05, .42, o); if (t) c.S.add(cone(12), o, { p: [x + .3, .16, z], s: [.16, .62, .16], r: [0, .4, 1.5] }); else { c.S.add(cone(12), p => p.y > .28 && p.y < .42 ? b : o, { p: [x, .34, z], s: [.17, .6, .17] }); c.S.add(cil(12, .78), b, { p: [x, .33, z], s: [.115, .12, .115] }); } }
  c.cristal(10.4, 2, 1.1); c.cristal(-10.6, -16, 1.4); c.cristal(6.2, -21.5, .9); c.entulho(-4.4, -15.5, 14, 1.8, '#8a877f', true); c.entulho(6, 14.8, 14, 1.7, '#8a877f', true); c.entulho(0, 1, 7, 4, '#8a877f'); c.entulho(-10, 8, 6, 1.5, '#8a877f'); for (const [x, z, n, r] of [[-3, -7, 16, 3], [3.5, 5, 16, 3], [-1, 12, 10, 3]]) { const t = T('#8a877f', .95), g = geo('pd', () => new THREE.DodecahedronGeometry(1, 0)); for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(r), s = rnd(.03, .1); c.S.add(g, t, { p: [x + Math.cos(a) * q, s * .5, z + Math.sin(a) * q], s: [s * 1.4, s, s], r: [rnd(3), rnd(3), 0] }); } }
  // placas e cartazes
  for (const z of [-15, -2, 12]) for (const s of [-1, 1]) { const p = placa('42 St – Times Sq', 5, .8); p.position.set(s * 17.85, 3.5, z); p.rotation.y = -s * Math.PI / 2; c.g.add(p); } const pl = placa('SAÍDA   CENTRAL PARK', 4.6, .7, { luz: .6 }); pl.position.set(-1, 5.4, 17); pl.rotation.set(0, Math.PI, .12); c.g.add(pl); const p2 = placa('LINHA  1 2 3  FORA DE SERVIÇO', 5, .7, { cor: '#ff8a4a', luz: .8 }); p2.position.set(0, 5.5, -15); c.g.add(p2); for (const [x, z] of [[-2.2, -15.03], [2.2, -15.03], [-3, 17.03], [1, 17.03]]) c.cx(x, 5.8, z, .05, H - 5.8, .05, viga); c.cx(0, 5.1, -15.06, 5.14, .8, .06, base);
  for (const s of [-1, 1]) for (const [i, x] of [[0, 8.2], [2, 10.4], [1, 12.6]]) for (const q of [-1, 1]) plc.push([(i + (q > 0 ? 1 : 0)) % 3, q * x, 3.98 - .1, s * 25.37, 1.35, 2, s > 0 ? Math.PI : 0]); for (const s of [-1, 1]) for (const z of [-19, -8, 5, 19]) plc.push([(Math.abs(z) + (s > 0 ? 1 : 0)) % 3, s * 17.87, 4.05, z, 1.2, 1.7, -s * Math.PI / 2]); c.g.add(cartazes(plc));
  for (const [x, z, w, h, d] of [[-34, -6, 16, 62, 15], [-33, 12, 15, 48, 18], [33, -12, 17, 70, 18], [34, 9, 15, 52, 16], [-12, -56, 17, 74, 15], [8, -58, 18, 60, 15], [26, -54, 15, 84, 15], [-31, -34, 16, 90, 16], [-8, 58, 18, 66, 15], [13, 57, 17, 80, 15]]) c.predio(x, z, w, h, d, pick(['#5a5550', '#4c4d53', '#6b5148', '#66615c']));
  const lamp = [[-10.5, -12, 1], [10.5, -12, 0], [-10.5, 12, 0], [10.5, 12, 1], [0, -18, 0], [0, 19, 0]]; for (const [x, z, k] of lamp) { c.cx(x, H - .52, z, .5, .1, 3.6, T('#c9ccca', .5)); for (const q of [-.12, .12]) c.cx(x + q, H - .62, z, .1, .1, 3.4, T('#dff0ff', .4, 0, k ? .15 : 4)); }
  c.luz(0, 5.6, -17, '#b47bff', 1.5, 22); c.luz(-10, 5.6, 10, '#d6e8ff', 1.4, 20, 1); c.luz(10, 5.6, -8, '#cfe4ff', 1.3, 20);
  const P = (x, z, hx, hz) => ({ x, z, hx, hz, c: 1, s: 0 }); gravaLuz(c.U, 22, 46, [...c.obst, P(-20, 0, 2.1, 46), P(20, 0, 2.1, 46), P(-12, 26, 6.2, .6), P(12, 26, 6.2, .6), P(-12, -26, 6.2, .6), P(12, -26, 6.2, .6), P(-14, 35, 7.8, 9), P(14, 35, 7.8, 9), P(-14, -35, 7.8, 9), P(14, -35, 7.8, 9)], [...lamp.filter(l => !l[2]).map(l => [l[0], l[1], .8, 3.4]), [0, 31, .5, 3], [0, -31, .6, 3.4]], []);
  c.foto = { p: [0, 2.2, 0], a: [-17.9, 0, -25.6], b: [17.9, H, 25.6] };
  if (c.feixesSol) c.feixesSol([4, 22, 3], [[-2.6, -5, 1.5, .5], [1.2, -2, 2.2, .8], [-1, 2.6, 1.7, .6], [3, 5, 1.3, .5]], '#cbb6ff', .009);
  c.folga = [.65, .15]; return c.fim({ nome: 'Estação de metrô', ceu: ['#5a5f78', '#a58fa6', .5, 0, [.2, .9, .2]], nevoa: ['#262635', 20, 100], sol: ['#e9d9ff', 2.2, [4, 22, 3]], amb: ['#a7b2cc', '#5a5260', .95], teto: H - .7, poeira: '#b9b4c4', env: .75 });
}

// ===== 2: CENTRAL PARK ALAGADO =====
function parqueNovo() {
  const c = new CenaNova(1, .45), pd = TI(4, '#8b8375', .9), topo = TI(2, '#8d877b', .9), rc = TI(2, '#7d7a74', .9), fe = T('#23332b', .5, .5), md = T('#6b4d33', .7);
  const alt = (x, z) => { const d = Math.max(0, Math.max(Math.abs(x) - 16, Math.abs(z) - 24)); return -.05 + Math.min(d * .12, 3.4) * (.6 + .4 * Math.sin(x * .17 + z * .13)) + Math.sin(x * .5) * Math.sin(z * .4) * .05; };
  const g = new THREE.PlaneGeometry(130, 130, 90, 90).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, alt(P.getX(i), P.getZ(i))); g.computeVertexNormals(); c.S.add(g, TI(1, '#53702f', .95));
  for (let i = 0; i < 9000; i++) { const x = rnd(-46, 46), z = rnd(-52, 52), y = alt(x, z); if (y > .2) c.capim.push([x, y - .05, z, rnd(.35, .75), C(pick(['#5c7f36', '#6b8a3b', '#51722f', '#7f8c45', '#64803a']))]); }
  const ma = matAguaNova('#12201f', c.U), agua = new THREE.Mesh(new THREE.PlaneGeometry(128, 128).rotateX(-Math.PI / 2), ma); agua.position.y = .1; agua.receiveShadow = true; c.g.add(agua); c.anim.push((dt, t) => ma.userData.t.value = t); c.semFoto = [agua];
  for (const [x, z, h] of [[-12, -14, 8], [13, -17, 9], [-14, 3, 8], [14.5, 8, 7.5], [-11, 19, 8], [9.5, 21, 8.5]]) c.arvore(x, z, h, h === 7.5); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; c.arvore(Math.sin(a) * rnd(25, 40), Math.cos(a) * rnd(33, 48), rnd(7, 12), i % 6 === 0); } c.obst = c.obst.filter(o => Math.abs(o.x) < 18 && Math.abs(o.z) < 26);
  // árvore caída, com raiz e galhos
  const casca = TI(3, '#4a3828', .92); c.S.add(loft([[-.1, .75, .7], [.35, .5, .5], [2, .38, .38], [7, .24, .24], [8, .05, .05]], { nu: 14, nv: 14 }), casca, { p: [-11.5, .2, -4], r: [Math.PI / 2, 0, -.9] }); c.ob(-8.4, -1.5, .5, 3.7, .9, 1); for (let i = 0; i < 9; i++) { const a = i * .7; c.S.add(mecha(v3(-11.5, .5, -4), v3(-.5 + Math.cos(a) * .5, Math.sin(a) * .9 + .2, -.4 + Math.cos(a) * -.5), rnd(.8, 1.4), .09, .2, null, 5), casca); }
  // ponte de pedra quebrada
  for (let i = 0; i < 11; i++) { const k = i - 5, X = k * 1.6, y = Math.cos(k / 6) * 1.7 + .5; if (i === 5 || i === 6) continue; const arco = Math.sqrt(Math.max(0, 1 - (X / 5.6) ** 2)) * 1.5 - .1, h = Math.max(.3, y + .1 - arco), inc = -Math.sin(k / 6) * .3; c.S.add(caixa(), pd, { p: [X, arco + h / 2, -29], s: [1.62, h, 4] }); c.S.add(caixa(), topo, { p: [X, y, -29], s: [1.7, .3, 4.5], r: [0, 0, inc] }); for (const s of [-1, 1]) { c.S.add(caixa(), pd, { p: [X, y + .3, -29 + s * 2], s: [1.66, 1.3, .4], r: [0, 0, inc] }); c.S.add(caixa(), topo, { p: [X, y + .95, -29 + s * 2], s: [1.7, .14, .52], r: [0, 0, inc] }); } }
  for (const s of [-1, 1]) { c.S.add(caixa(), pd, { p: [s * 9.2, 1, -29], s: [1.3, 3.6, 5] }); c.S.add(caixa(), topo, { p: [s * 9.2, 2.9, -29], s: [1.6, .25, 5.3] }); } c.entulho(1, -28.2, 16, 2.2, '#8d877b'); for (const [x, y, z, r] of [[.2, .35, -26.6, .4], [2, .3, -27.3, -.5], [1.1, .5, -29, .9]]) c.S.add(caixa(), pd, { p: [x, y, z], s: [1.3, .7, .9], r: [r, r * 2, .3] });
  for (const [x, z, r] of [[-7.5, 9, .6], [8, -4, -1], [10.5, 14, 2]]) { const cr = Math.cos(r), sr = Math.sin(r), em = (a, b) => [x + a * cr + b * sr, z - a * sr + b * cr]; for (const b of [-.2, 0, .2]) { const [X, Z] = em(0, b); c.cx(X, .5, Z, 2, .06, .17, md, r); } for (const y of [.68, .88, 1.08]) { const [X, Z] = em(0, -.3); c.cx(X, y, Z, 2, .14, .05, md, r); } for (const a of [-.88, .88]) { let [X, Z] = em(a, 0); c.cx(X, 0, Z, .07, .5, .5, fe, r); [X, Z] = em(a, -.34); c.cx(X, .4, Z, .07, .85, .06, fe, r); [X, Z] = em(a, 0); c.cx(X, .74, Z, .07, .06, .55, fe, r); } c.ob(x, z, 1.05, .45, r, 1.1); }
  c.poste(-6.8, -11, 0, true); c.poste(7, 9.5, .12, true); c.poste(-15, 12, -.2, false); c.poste(15, -3, 0, true); for (const [x, z] of [[-6.8, -11], [15, -3]]) { c.S.add(cone(8), fe, { p: [x, 5.62, z], s: [.3, .28, .3] }); c.S.add(cil(8), fe, { p: [x, 4.9, z], s: [.2, .08, .2] }); }
  c.cristal(10.5, -11, 1.3); c.cristal(-13.4, -20, 1.6); c.cristal(6.5, 17, .9); c.cristal(-9.6, 14.4, 1); for (const [x, z, s] of [[7.4, -15, 1.3], [-7.6, -19, 1.1], [13.4, 2.6, 1.4], [-15.6, 8, 1.2], [6.6, 3, .85]]) { c.S.add(pedraReal(), rc, { p: [x, .3, z], s: [s * 1.2, s, s] }); c.oc(x, z, s * 1.1, s + .3); for (let i = 0; i < 4; i++) { const a = rnd(TAU), q = s * rnd(.2, .34); c.S.add(pedraReal(), rc, { p: [x + Math.cos(a) * s * 1.35, .1, z + Math.sin(a) * s * 1.35], s: [q * 1.3, q, q], r: [0, rnd(6), 0] }); } }
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, e = Math.max(Math.abs(Math.sin(a)) / 17.6, Math.abs(Math.cos(a)) / 25.8), x = Math.sin(a) / e + rnd(-.6, .6), z = Math.cos(a) / e + rnd(-.6, .6), s = rnd(.22, .6); c.S.add(pedraReal(), rc, { p: [x, .08, z], s: [s * 1.4, s * .8, s], r: [0, rnd(6), 0] }); } // margem de pedras
  c.cidade(63, 68, 34, 3); c.luz(0, 5, -16, '#a45cff', 1.2, 24);
  for (let i = 0; i < 40; i++) { const x = rnd(-16, 16), z = rnd(-24, 24); if (Math.abs(x) < 6.5) continue; for (let k = 0; k < 6; k++) c.S.add(mecha(v3(x + rnd(-.25, .25), 0, z + rnd(-.25, .25)), v3(rnd(-.3, .3), 1, rnd(-.3, .3)), rnd(.5, 1.15), .022, .3), T(pick(['#6b8438', '#7d8a45', '#56702f']), .9)); }
  gravaLuz(c.U, 65, 65, c.obst.concat([{ x: 0, z: -29, hx: 9.5, hz: 2, c: 1, s: 0 }]), [], [[-6.8, -11, .8, 2.6], [7.6, 9.5, .8, 2.6], [15, -3, .6, 2.6]], .8);
  c.foto = { p: [0, 1.4, 0], a: [-34, -1, -38], b: [34, 40, 38] };
  return c.fim({ nome: 'Central Park alagado', ceu: ['#46549a', '#e0a58e', .55, 0, [-.5, .25, -1]], nevoa: ['#8f7f96', 26, 250], sol: ['#ffcf9c', 3.3, [-14, 17, -12]], amb: ['#bcc6ea', '#5c5a42', 1.1], poeira: '#c8b8a8', molhado: true, env: .9 });
}

// ----- as outras fases usam o cenário do jogo com o material novo; aqui entram a sombra de canto, o reflexo e os detalhes -----
const POR_PISO = { 0: ['rua'], 3: ['porto'], 4: ['predio'], 9: ['espaco'], 10: ['pedra'], 11: ['pedra', 29] }, POR_TEMA = { gelo: ['gelo'], trono: ['gelo', 29], neve: ['neve'] };
const FOTO = { porto: { p: [0, 2.4, 2], a: [-70, -1.6, -110], b: [70, 80, 60] }, predio: { p: [0, 2.4, 0], a: [-18.1, 0, -26.1], b: [18.1, 9.5, 26] }, rua: { p: [0, 2.4, 0], a: [-26.4, 0, -54], b: [26.4, 60, 58] }, trono: { p: [0, 2.4, 4], a: [-27.5, 0, -27.5], b: [27.5, 13, 27.5] } };
let fotoRT = null, luzTx = null;
function fotografa(c, cena) { // uma foto em volta, tirada ao montar a fase, serve de reflexo o tempo todo
  const p = c.foto || FOTO[c.mat.userData.foto], U = c.mat.userData.u; if (!p) return; const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), k = new THREE.CubeCamera(.1, 700, rt); k.position.set(...p.p);
  const some = c.semFoto || [], telas = c.telas || [], cores = telas.map(o => o.material.color.clone()); some.forEach(x => x.visible = false); telas.forEach((o, i) => o.material.color.set(['#6a34c8', '#a03aa0', '#4a48d0'][i % 3])); U.uC.value = 0; U.tCube.value = null; k.update(R, cena); some.forEach(x => x.visible = true); telas.forEach((o, i) => o.material.color.copy(cores[i]));
  U.tCube.value = rt.texture; U.bMin.value.set(...p.a); U.bMax.value.set(...p.b); U.bPos.value.set(...p.p); U.uC.value = 1; if (fotoRT) fotoRT.dispose(); fotoRT = rt;
}
function prepara(c, cena) {
  const U = c.mat.userData.u; if (!U || c.pronta) return; c.pronta = 1; if (luzTx) { luzTx.dispose(); luzTx = null; }
  if (U.tL.value === BRANCO && (c.obst.length || c.raio) && c.mat.userData.tema !== 'espaco') { const q = c.quentes || []; luzTx = gravaLuz(U, c.lim[0] + 7, c.lim[1] + 7, c.obst, c.frias || [], q, .6, c.raio ? 28.4 : 0); } else if (U.tL.value !== BRANCO) luzTx = U.tL.value;
  // primeiro só a profundidade: o que está escondido atrás de outra parede não é pintado (na Iris Xe, 41 para 26 ms por quadro no metrô)
  for (const o of [...c.g.children]) if (o.isMesh && !o.isInstancedMesh && (o.material.userData.u || o.material.userData.uP) && !o.material.transparent && o.position.lengthSq() === 0 && o.scale.y === 1 && !o.rotation.y) { const pre = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, side: o.material.side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })); pre.renderOrder = -20; pre.userData.pre = 1; c.g.add(pre); }
  fotografa(c, cena);
}
// detalhes de cada lugar, sem barrar o caminho de ninguém
const solta = (c, n, X, Z, cores, a = .03, b = .1) => { const g = geo('pd', () => new THREE.DodecahedronGeometry(1, 0)); for (let i = 0; i < n; i++) { const s = rnd(a, b); c.S.add(g, T(pick(cores), .95), { p: [rnd(-X, X), s * .45, rnd(-Z, Z)], s: [s * 1.4, s, s], r: [rnd(3), rnd(3), 0] }); } };
const EXTRA = {
  'Porto do Brooklyn': c => {
    const am = T('#c99a1c', .8), fe = T('#24272b', .5, .7), md = T('#6e5237', .9), co = T('#8a744e', .95), aco = T('#5a5e63', .4, .85);
    for (const s of [-1, 1]) { for (let z = -25; z < 25; z += 2.4) c.cx(s * 18.2, .001, z, .16, .014, 1.7, am); c.cx(s * 20.6, 0, 0, .5, .3, 57, T('#3f342a', .95)); }
    for (const [x, z] of [[-2.6, -9], [3, 9.5], [-3.4, 21]]) { c.cx(x, .001, z, 1, .03, 1, fe); for (let i = -2; i <= 2; i++) c.cx(x + i * .17, .025, z, .06, .02, .86, aco); }
    for (const [x, z, r] of [[-17.6, -13, .2], [17.9, 14, -.3], [17.7, -4, .1], [-17.8, 7, 1.5]]) for (let k = 0; k < 3; k++) { for (let i = -2; i <= 2; i++) c.cx(x + Math.cos(r) * i * .26, k * .16 + .11, z - Math.sin(r) * i * .26, .2, .03, 1.2, md, r); for (const j of [-.5, 0, .5]) c.cx(x + Math.sin(r) * j, k * .16, z + Math.cos(r) * j, 1.25, .1, .1, md, r); }
    for (const [x, z] of [[-18.4, 2], [18.5, -15], [18.4, 6]]) for (let k = 0; k < 4; k++) c.S.add(toro(.13, 22), co, { p: [x, .07 + k * .11, z], s: [.5 - k * .03, .5 - k * .03, .6], r: [Math.PI / 2, 0, k] });
    solta(c, 70, 17, 25, ['#6a665f', '#4c4945', '#7d776c']); c.quentes = [[17, -10, .5, 2.4], [-17, 12, .5, 2.4], [-10, -4, .22, 3]];
  },
  "Harry's Company": c => {
    const ci = T('#3a3e44', .35, .7), cl = T('#cfe8dc', .4, 0, 1.5); for (let x = -16; x <= 16; x += 4) for (let z = -24; z <= 24; z += 6) c.cx(x + 2, 9.36, z, 3.3, .12, .1, ci); for (const x of [-6, 6]) for (const z of [-20, -9, 5, 18]) c.cx(x, 9.3, z, .5, .08, 2.6, z === 5 ? T('#cfe8dc', .4, 0, .1) : cl);
    for (const s of [-1, 1]) { c.cx(s * 17.95, 0, 0, .3, .22, 52, ci); c.cx(s * 17.95, 9.1, 0, .3, .3, 52, ci); } c.cx(0, 0, -25.95, 36, .22, .3, ci);
    for (let i = 0; i < 26; i++) c.cx(rnd(-15, 15), .004 + i * .0004, rnd(-22, 22), .21, .004, .3, T(pick(['#d9d9d2', '#c8c9c0', '#e6e4da']), .9), rnd(6)); solta(c, 40, 15, 23, ['#4a4c52', '#2e3036']);
    c.frias = [[-6, -20, .1, 3], [6, -20, .1, 3], [-6, -9, .1, 3], [6, -9, .1, 3], [-6, 18, .1, 3], [6, 18, .1, 3]];
  },
  'Times Square': c => {
    const fe = T('#2a2b2e', .45, .8), gr = T('#8d8a84', .7), vm = T('#a3231c', .45, .1), sc = T('#101114', .32), az = T('#1f4f86', .5, .2), am = T('#c99a1c', .5, .2);
    for (const s of [-1, 1]) c.cx(s * 16.9, 0, 0, .3, .2, 260, gr);
    for (const [x, z] of [[-2.2, -8], [2.6, 7], [-5, 16], [5.2, -17]]) { c.S.add(cil(28), fe, { p: [x, .008, z], s: [.46, .016, .46] }); c.S.add(toro(.08, 28), T('#4a4b4e', .4, .8), { p: [x, .012, z], s: [.42, .42, .1], r: [Math.PI / 2, 0, 0] }); for (let i = -2; i <= 2; i++) c.cx(x + i * .13, .017, z, .05, .006, .5, T('#4a4b4e', .4, .8)); }
    for (const [x, z] of [[-18.2, -12], [18.2, 5], [-18.3, 17]]) { c.S.add(cil(14), vm, { p: [x, .53, z], s: [.17, .7, .17] }); c.S.add(esfera(12), vm, { p: [x, .9, z], s: [.17, .14, .17] }); c.S.add(cil(10), vm, { p: [x, .62, z], s: [.08, .5, .08], r: [0, 0, Math.PI / 2] }); c.S.add(cil(14), vm, { p: [x, .22, z], s: [.23, .08, .23] }); }
    for (const [x, z] of [[-19.3, -5], [19.2, -9], [19.4, 14], [-19.2, 8]]) for (let i = 0; i < 5; i++) { const q = rnd(.24, .38); c.S.add(folha(), sc, { p: [x + rnd(-.6, .6), .18 + q * .7, z + rnd(-.8, .8)], s: [q, q * .95, q], r: [rnd(.4), rnd(6), 0] }); }
    for (const [x, z, t] of [[-18.4, 3, az], [-18.4, 3.8, am], [18.4, 12, vm], [18.4, 19, az]]) { c.cx(x, .18, z, .5, 1.1, .55, t); c.cx(x, .9, z, .52, .26, .4, T('#0c0e12', .1, .3)); }
    for (let i = 0; i < 44; i++) c.cx(rnd(-16, 16), .016 + i * .0004, rnd(-26, 26), .22, .004, .31, T(pick(['#b9b6aa', '#a09c90', '#c9c4b4', '#8f7a6a']), .9), rnd(6)); solta(c, 60, 16, 26, ['#57535a', '#3e3c42', '#6a666c']);
    c.quentes = [-26, -6, 14, 34].flatMap(z => [[-24, z, .26, 3.4], [24, z, .26, 3.4]]);
  },
  'Arena do coliseu': c => { const t = ['#8f6d42', '#a8854f', '#7d5e38']; for (let i = 0; i < 150; i++) { const a = rnd(TAU), r = Math.sqrt(Math.random()) * 27, s = rnd(.025, .1); c.S.add(geo('pd', () => 0), T(pick(t), .95), { p: [Math.sin(a) * r, .03 + s * .4, Math.cos(a) * r], s: [s * 1.4, s, s], r: [rnd(3), rnd(3), 0] }); } }
};
// rocha das pedras flutuantes: a mesma pintura, com textura e relevo reais por cima
window.rochaNova = (m, tema) => {
  if (!novo()) return m; carregaTexturas(); const f = m.onBeforeCompile, a = ['rocha', 'areia', 'pedra', 'rocha'][tema]; m.userData.u = m.userData.u || null; m.customProgramCacheKey = () => 'rochanova' + tema; m.userData.uP = 1;
  m.onBeforeCompile = s => { f(s); Object.assign(s.uniforms, { tA: { value: TX[a + 'cor'] }, tAr: { value: TX[a + 'rel'] }, mA: { value: med(a) }, tB: { value: TX.rochacor }, tBr: { value: TX.rocharel }, mB: { value: med('rocha') } });
    s.fragmentShader = s.fragmentShader.replace('uniform float uT;', 'uniform float uT;uniform sampler2D tA,tAr,tB,tBr;uniform vec3 mA,mB;').replace('float roughnessFactor=', 'vec3 ga=texture2D(tA,q*.27).rgb,gb=texture2D(tB,q*.21).rgb,gc=texture2D(tB,q.yx*.047+.4).rgb;ga=ga*ga/mA;gb=gb*gb/mB;gc=gc*gc/mB;diffuseColor.rgb*=mix(vec3(1.),mix(gb,ga,topo)*mix(vec3(1.),gc,.5),.85);\nfloat roughnessFactor=')
      .replace('totalEmissiveRadiance+=luz;', '{vec3 ra=texture2D(tAr,q*.27).rgb,rb=texture2D(tBr,q*.21).rgb;vec2 rq=(mix(rb.xy,ra.xy,topo)*2.-1.)*1.1;vec3 tu=aw.y>.6||aw.x<=aw.z?vec3(1.,0.,0.):vec3(0.,0.,1.),tv=aw.y>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);normal=normalize(normal+(viewMatrix*vec4(tu*rq.x+tv*rq.y,0.)).xyz);}totalEmissiveRadiance+=luz;'); rapido(s); };
  return m;
};
addEventListener('load', () => setTimeout(() => { if (novo()) carregaTexturas(); }, 1500)); // depois do menu, sem disputar com os heróis
if (LIGA) {
  const velhas = [FASES[0], FASES[1]]; FASES[0] = (...a) => novo() ? metroNovo() : velhas[0](...a); FASES[1] = (...a) => novo() ? parqueNovo() : velhas[1](...a);
  const mc = matCena, mp = matPredio, fim = Cena.prototype.fim, ini = FX.iniciar;
  matCena = (piso = 0, forca = .5, tema) => { const q = tema === 'velho' || !novo() ? null : POR_TEMA[tema] || POR_PISO[piso]; if (!q) return mc(piso, forca); const m = matNova(q[0], forca, q[1]); m.userData.tema = q[0]; m.userData.foto = tema || q[0]; return m; };
  matPredio = (o = {}) => { const m = mp(o); if (o.velho || o.ace || !novo()) return m; carregaTexturas(); m.userData.uP = 1; m.customProgramCacheKey = () => 'predionovo'; const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.uniforms.tB = { value: TX.concretocor }; s.uniforms.mB = { value: med('concreto') }; s.fragmentShader = s.fragmentShader.replace('uniform float uT;', 'uniform float uT;uniform sampler2D tB;uniform vec3 mB;').replace('float roughnessFactor=', 'if(vMt.z<.05){vec3 g=texture2D(tB,uw*.19).rgb,g2=texture2D(tB,uw.yx*.037+.3).rgb;g=g*g/mB;g2=g2*g2/mB;float es=fbm(uw*vec2(.9,.1)+7.);diffuseColor.rgb*=mix(vec3(1.),g*mix(vec3(1.),g2,.8)*mix(1.12,.72,smoothstep(.35,.7,es)),.9*(1.-jan));}\nfloat roughnessFactor='); rapido(s); }; return m; };
  Cena.prototype.fim = function (o) { if (this.mat.userData.u && !this.capim.length) { const e = EXTRA[(o && o.nome) || this.nome]; if (e) e(this); } return fim.call(this, o); };
  FX.iniciar = function (cena, ...r) { const v = ini.call(this, cena, ...r); if (G.cena && G.cena.mat && G.cena.g.parent === cena) prepara(G.cena, cena); return v; }; // depois das luzes dos efeitos: assim a foto e a luta usam os mesmos programas
}
}
