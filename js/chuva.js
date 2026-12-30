'use strict';
// ===== Chuva nas ruas de Nova York: os pingos vivem em volta da câmera e quem os move é a placa de vídeo (um desenho para os pingos, outro para os respingos) =====
const CHUVAS = { 'Ruas PvP': 1, 'Cidade tomada': .8 }; // força da chuva em cada lugar
const QCHUVA = [[420, 0], [900, 260], [1700, 520]]; // pingos e respingos: Baixa (celular), Média, Alta
function fazChuva(c, k) {
  const [n, m] = QCHUVA[QL] || QCHUVA[2], U = { t: { value: 0 }, k: { value: k }, cor: { value: C('#b9cdf2') }, px: { value: .001 } }, L = [];
  const monta = (n, vs, fs) => { const g = new THREE.InstancedBufferGeometry(), S = new Float32Array(n * 4); for (let i = 0; i < S.length; i++) S[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('sd', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = n; const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; c.g.add(o); (c.semFoto = c.semFoto || []).push(o); L.push(o); };
  monta(n, `attribute vec4 sd;uniform float t,k,px;varying vec2 q;varying float a;
void main(){vec3 B=vec3(24.,13.,24.),v=vec3(1.1,-13.-3.*sd.w,.5),p=mod(sd.xyz*B+v*t-cameraPosition,B)-B*.5+cameraPosition;vec3 d=normalize(v);float L=.42+.34*sd.w,z=distance(p,cameraPosition);vec3 l=normalize(cross(d,p-cameraPosition));
q=position.xy;float w=max(.0042,z*px*.7);a=k*(.26+.26*sd.w)*smoothstep(.8,2.2,z)*(1.-smoothstep(8.,12.,z))*min(1.,.0042/w*1.8);p+=l*position.x*w-d*position.y*L;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `uniform vec3 cor;varying vec2 q;varying float a;void main(){gl_FragColor=vec4(cor*a*(1.-abs(q.x))*q.y*(1.-q.y)*5.,1.);}`);
  if (m) monta(m, `attribute vec4 sd;uniform float t,k;varying vec2 q;varying float a;
void main(){float f=t*(2.2+sd.w)+sd.z*9.,i=floor(f),e=fract(f);vec2 B=vec2(20.),h=fract(sin(vec2(i*12.9898+sd.x*78.233,i*39.346+sd.y*11.135))*437.58);vec2 p=mod(h*B-cameraPosition.xz,B)-B*.5+cameraPosition.xz;q=vec2(position.x,position.y*2.-1.);float r=.025+.10*e,z=distance(vec3(p.x,0.,p.y),cameraPosition);
a=k*.55*(1.-e)*(1.-e)*(1.-smoothstep(6.,10.,z));gl_Position=projectionMatrix*viewMatrix*vec4(p.x+q.x*r,.032,p.y+q.y*r,1.);}`,
  `uniform vec3 cor;varying vec2 q;varying float a;void main(){float d=length(q);gl_FragColor=vec4(cor*a*(smoothstep(.55,.8,d)*(1.-smoothstep(.85,1.,d))),1.);}`);
  const u = c.mat.userData.u; if (u && u.uMo) u.uMo.value = k; let liga = 0; c.anim.push((dt, t) => { if (++liga === 2) for (const o of L) o.visible = true; U.t.value = t % 600; U.px.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (tela.height || 720); });
}
{ const f = Cena.prototype.fim; Cena.prototype.fim = function (o) { const r = f.call(this, o), k = CHUVAS[o.nome]; if (k) fazChuva(this, k); return r; }; }
