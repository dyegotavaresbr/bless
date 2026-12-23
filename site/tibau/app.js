{
const WA='558421425316',RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wa=t=>`https://api.whatsapp.com/send?l=pt&phone=${WA}&text=${encodeURIComponent(t)}`;
document.querySelectorAll('a.wa').forEach(a=>{a.href=wa('Olá! Quero saber mais sobre o Tibau Paradise.');a.target='_blank';a.rel='noopener'});
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');

/* ---------- imagens: só entram as que existem na pasta img ---------- */
const probe=k=>new Promise(r=>{const i=new Image();i.onload=()=>r(true);i.onerror=()=>r(false);i.src=`img/${k}.jpg`});
const avail=async L=>{const ok=await Promise.all(L.map(([k])=>probe(k)));return L.filter((_,i)=>ok[i])};

/* lightbox com sequência */
const lb=$('lb'),lbI=$('lbI'),lbC=$('lbC');let seq=[],si=0;
function lbShow(){const [k,c]=seq[si];lbI.src=`img/${k}.jpg`;lbI.alt=c;lbC.textContent=c;$('lbP').hidden=$('lbN').hidden=seq.length<2}
function openLB(list,i){seq=list;si=i;lbShow();if(!lb.open)lb.showModal()}
$('lbP').onclick=()=>{si=(si+seq.length-1)%seq.length;lbShow()};$('lbN').onclick=()=>{si=(si+1)%seq.length;lbShow()};$('lbX').onclick=()=>lb.close();
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')$('lbN').click();if(e.key==='ArrowLeft')$('lbP').click()});

/* carrossel */
function car(id,L,auto){const root=$(id);if(!root||!L.length)return;root.hidden=false;
 root.innerHTML=`<div class="ctr" tabindex="0" aria-label="Carrossel de imagens, use as setas">${L.map(([k,c],i)=>`<figure><button data-i="${i}" aria-label="Ampliar: ${c}"><img src="img/${k}.jpg" alt="${c}" loading="lazy"></button><figcaption>${c}</figcaption></figure>`).join('')}</div><div class="cbar"><div class="dots">${L.map((_,i)=>`<button data-d="${i}" aria-label="Ir para a imagem ${i+1}"></button>`).join('')}</div><div class="gnav"><button class="cp" aria-label="Anterior">‹</button><button class="cn" aria-label="Próxima">›</button></div></div>`;
 const tr=root.querySelector('.ctr'),ds=[...root.querySelectorAll('.dots button')],sw=()=>tr.firstElementChild.getBoundingClientRect().width+16;
 const cur=()=>Math.round(tr.scrollLeft/sw()),go=i=>{const n=L.length;i=(i+n)%n;tr.scrollTo({left:i*sw(),behavior:RM?'auto':'smooth'})};
 const end=()=>tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4;
 const mark=()=>{const c=Math.min(L.length-1,cur());ds.forEach((d,i)=>d.setAttribute('aria-current',end()?i===L.length-1:i===c))};
 tr.addEventListener('scroll',()=>requestAnimationFrame(mark),{passive:true});mark();
 root.querySelector('.cp').onclick=()=>go(cur()-1);root.querySelector('.cn').onclick=()=>go(end()?0:cur()+1);
 ds.forEach((d,i)=>d.onclick=()=>go(i));
 tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur()+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur()-1)}});
 tr.onclick=e=>{const b=e.target.closest('button[data-i]');if(b)openLB(L,+b.dataset.i)};
 if(auto&&!RM){let hold=false,seen=false;root.addEventListener('pointerenter',()=>hold=true);root.addEventListener('pointerleave',()=>hold=false);root.addEventListener('focusin',()=>hold=true);
  new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(root);setInterval(()=>{if(!hold&&seen&&!document.hidden&&root.offsetParent)root.querySelector('.cn').click()},5500)}}

/* conteúdo das galerias. As perspectivas do decorado (i-*) entram quando os arquivos estiverem em img/ */
const INT=[['r-suite1','Suíte do casal decorada, renderizada a partir do projeto'],['r-suite2','Suíte vista da varanda, com painel ripado e espelho orgânico'],['r-corte-sup','Pavimento superior em corte: suíte, banheiros e quartos'],['r-corte-ter','Térreo em corte: garagem, cozinha, jantar, sala e varanda'],['r-sala','Sala de estar com parede de pedra e sofá curvo'],['r-cozinha','Jantar e cozinha integrados'],['r-quarto','Quarto com duas camas de solteiro'],['i-sala1','Sala de estar com a parede de pedra e o sofá curvo'],['i-cozinha1','Cozinha integrada ao jantar, com porta de vidro para a garagem'],['i-suite','Suíte do casal'],['i-quarto','Quarto com duas camas de solteiro'],['i-quarto2','Quarto de solteiro com bicama'],['i-varanda','Varanda dos fundos']];
const CHALE=[['m-garagens','Maquete 3D: garagens com os carros e as sacadas'],['m-fileira','Maquete 3D a partir do projeto: fundos com as sacadas'],['m-rua','Maquete 3D: rua interna e garagens'],['p-fachada','Portaria e chalés vistos da rua'],['d-fachada','Fachada com as varandas do superior'],['d-fileira','Fileira de chalés'],['b-garagens','Garagens individualizadas'],['b-fundos','Fundos, com a varanda térrea e o jardim'],['s-fundos','Varandas dos quartos']];
const LAZ=[['m-lazer','Maquete 3D: piscina e área gourmet na posição do projeto'],['p-lazer','Piscina, deck e mesas ao lado dos chalés'],['d-lazer','Piscina e área gourmet'],['b-lazer','Piscina com a ilha, perspectiva'],['d-ilha','A ilha da piscina vista do drone'],['s-piscina','Deck, bar molhado e gourmet'],['b-playground','Playground']];
const SEG=[['m-portaria','Maquete 3D: portaria com a torre da guarita'],['p-fachada','Guarita elevada, portões e gradil da rua'],['r-guarita','Guarita elevada com pórtico'],['r-guarita2','Portaria ao entardecer'],['r-portao','Portão de veículos e pedestres'],['b-guarita','Entrada do condomínio, perspectiva do folder'],['r-rua','Muro e fachada da rua']];
const LOC=[['m-earth','O terreno no mapa real de Tibau, como no Google Earth'],['m-mar','O condomínio e o mar, a leste'],['p-local','Tibau Paradise e o centro de Tibau'],['p-praia','A orla de Tibau'],['d-local','Ao lado do Brisa Mall e do Posto Tibau'],['d-mar','O mar visto do condomínio'],['b-falesia','Falésias de Tibau']];
const OBRA=[['m-aerea','Maquete 3D sobre a imagem de satélite'],['d-aerea','As duas fileiras e a piscina'],['d-aerea2','Vista aérea dos chalés'],['d-curva','A rua interna em curva'],['d-ilha','A ilha da piscina']];
avail(CHALE).then(L=>car('carChale',L,true));avail(INT).then(L=>car('carInt',L));
car('carLazer',LAZ);car('carSeg',SEG);car('carLocal',LOC);car('carObra',OBRA);

/* ---------- abas das especificações ---------- */
const tabs=[...document.querySelectorAll('#tabs [role=tab]')];
function selTab(t,focus){tabs.forEach(b=>{const on=b===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$(b.getAttribute('aria-controls')).hidden=!on});if(focus)t.focus();
 t.scrollIntoView({block:'nearest',inline:'nearest'});$(t.getAttribute('aria-controls')).querySelectorAll('.rv').forEach(d=>d.classList.add('in'))}
tabs.forEach((b,i)=>{b.onclick=()=>selTab(b);b.onkeydown=e=>{let j=null;if(e.key==='ArrowRight')j=(i+1)%tabs.length;if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;if(e.key==='Home')j=0;if(e.key==='End')j=tabs.length-1;if(j!==null){e.preventDefault();selTab(tabs[j],true)}}});
document.querySelectorAll('[data-tab]').forEach(a=>a.addEventListener('click',()=>selTab($('t-'+a.dataset.tab))));

/* ---------- entrada suave ---------- */
document.querySelectorAll('.nums>div,.steps .st').forEach((d,i)=>d.style.transitionDelay=(i%5)*70+'ms');
if('IntersectionObserver' in window&&!RM){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.rv').forEach(d=>io.observe(d))}
else document.querySelectorAll('.rv').forEach(d=>d.classList.add('in'));

/* ---------- estado: chalé escolhido ---------- */
const NU=22,hero=$('topo');let usel=0,fsel=0,lastFocus=null;
const rowOf=u=>u<11?'A':'B';
/* etapas da apresentação: bloco A em jul/2026; no bloco B, os 7 perto da portaria em dez/2027 e os 4 perto da piscina em jan/2027 */
const etapa=u=>u<11?'entrega jul/2026':u<18?'entrega dez/2027':'entrega jan/2027';
$('keysA').innerHTML=Array.from({length:11},(_,i)=>`<button data-u="${i}" aria-label="Abrir o chalé ${pad(i+1)}">${i+1}</button>`).join('');
$('keysB').innerHTML=Array.from({length:11},(_,i)=>`<button data-u="${i+11}" aria-label="Abrir o chalé ${pad(i+12)}">${i+12}</button>`).join('');
const pick=$('pick');function setPick(o){pick.classList.toggle('open',o);$('ptg').setAttribute('aria-expanded',o)}
$('ptg').onclick=()=>setPick(!pick.classList.contains('open'));
let onSel=()=>{},onFloor=()=>{};
function openFP(u){usel=(u+NU)%NU;const n=pad(usel+1),r=rowOf(usel);
 $('fpT').textContent='Chalé '+n;$('fpB').textContent=`Bloco ${r} · ${etapa(usel)}`;$('cutT').textContent='Chalé '+n;$('cutB').textContent=`Bloco ${r} · duplex de 111 m²`;
 const m=wa(`Olá! Tenho interesse no chalé ${n} (bloco ${r}) do Tibau Paradise.`);$('fpWa').href=m;$('cutWa').href=m;$('fpWa').target=$('cutWa').target='_blank';
 document.querySelectorAll('.keys button').forEach(k=>k.classList.toggle('on',+k.dataset.u===usel));hero.classList.add('fpon');setPick(false);onSel(usel)}
function closeFP(){hero.classList.remove('fpon');document.querySelectorAll('.keys .on').forEach(k=>k.classList.remove('on'));onSel(-1)}
document.querySelectorAll('.keys').forEach(k=>k.onclick=e=>{const b=e.target.closest('button');if(b)openFP(+b.dataset.u)});
$('fpP').onclick=()=>openFP(usel-1);$('fpN').onclick=()=>openFP(usel+1);$('fpX').onclick=closeFP;
document.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{fsel=+b.dataset.fl;document.querySelectorAll('[data-fl]').forEach(x=>x.setAttribute('aria-pressed',x===b));onFloor(fsel)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.body.classList.contains('v3d')&&hero.classList.contains('fpon'))closeFP()});

/* interface da capa: aparece com mouse, toque ou foco */
{const hd=document.querySelector('.hd');let tmo=0;
 const show=()=>{hero.classList.add('ui');hd.classList.add('ui')};
 const hide=()=>{if(hero.classList.contains('fpon')||hero.matches(':focus-within'))return;hero.classList.remove('ui');setPick(false);document.querySelectorAll('#hss .open').forEach(x=>x.classList.remove('open'));if(scrollY<innerHeight*.5)hd.classList.remove('ui')};
 hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()});
 hero.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()});
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!hero.classList.contains('ui'))show()});
 hd.addEventListener('pointerenter',show);
 hero.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){show();clearTimeout(tmo);tmo=setTimeout(hide,7000)}});
 hero.addEventListener('focusin',show);hero.addEventListener('focusout',()=>setTimeout(hide,50));
 addEventListener('scroll',()=>hd.classList.toggle('solid',scrollY>innerHeight*.6),{passive:true})}

/* ---------- WebGL ---------- */
let ok=!!window.THREE;
if(ok){try{const t=document.createElement('canvas');ok=!!(t.getContext('webgl2')||t.getContext('webgl'))}catch(e){ok=false}}
if(!ok){hero.classList.add('nogl');$('hload').textContent='';document.querySelectorAll('[data-3d]').forEach(b=>b.hidden=true)}
else{
const FH=2.9,WH=2.7,DW=5.2,LEN=14.3;
const T=THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0},o));
/* espelhos dos chalés: reflexo planar real (câmera espelhada renderiza a cena numa textura), só nos 2 mais próximos e visíveis */
function mkMirror(m,clip){const rt=new T.WebGLRenderTarget(512,512),tm=new T.Matrix4(),g=m.geometry;g.computeBoundingBox();const bb=g.boundingBox,sz=bb.getSize(new T.Vector3());
 const ax=sz.x<sz.y&&sz.x<sz.z?'x':sz.y<sz.z?'y':'z',n0=new T.Vector3();n0[ax]=1;const c0=bb.getCenter(new T.Vector3());
 const mat=new T.ShaderMaterial({uniforms:{tD:{value:rt.texture},tm:{value:tm}},clipping:true,
  vertexShader:'uniform mat4 tm;varying vec4 vU;\n#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){vU=tm*vec4(position,1.0);\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\n}',
  fragmentShader:'uniform sampler2D tD;varying vec4 vU;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nvec3 c=texture2DProj(tD,vU).rgb*vec3(.9,.93,.94);gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
 if(clip){mat.clippingPlanes=clip;mat.clipShadows=true}mat.side=T.DoubleSide;m.material=mat;m.castShadow=false;
 return {m,rt,tm,n0,c0,vc:new T.PerspectiveCamera(),P:new T.Vector3(),N:new T.Vector3(),d:0}}
const _mv=new T.Vector3(),_mc=new T.Vector3(),_mt=new T.Vector3(),_ml=new T.Vector3(),_mr=new T.Matrix4(),_mp=new T.Plane(),_mq=new T.Vector4(),_m4=new T.Vector4(),_mf=new T.Frustum(),_mpm=new T.Matrix4(),_mb=new T.Sphere();
function updMirrors(L,R,S,cam){if(!L||!L.length)return;cam.updateMatrixWorld();_mc.setFromMatrixPosition(cam.matrixWorld);_mf.setFromProjectionMatrix(_mpm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const vis=[];for(const r of L){const m=r.m;let p=m,ok=true;while(p){if(!p.visible){ok=false;break}p=p.parent}if(!ok)continue;
  r.P.copy(r.c0).applyMatrix4(m.matrixWorld);_mr.extractRotation(m.matrixWorld);r.N.copy(r.n0).applyMatrix4(_mr).normalize();
  if(_mv.subVectors(_mc,r.P).dot(r.N)<0)r.N.negate();r.d=_mc.distanceTo(r.P);m.geometry.computeBoundingSphere();_mb.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
  if(r.d<30&&_mf.intersectsSphere(_mb))vis.push(r);else r.tm.makeScale(0,0,0)}
 vis.sort((a,b)=>a.d-b.d);const cur=R.getRenderTarget(),sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
 vis.slice(0,2).forEach(r=>{const vc=r.vc,N=r.N,P=r.P;_mv.subVectors(P,_mc).reflect(N).negate().add(P);_mr.extractRotation(cam.matrixWorld);
  _ml.set(0,0,-1).applyMatrix4(_mr).add(_mc);_mt.subVectors(P,_ml).reflect(N).negate().add(P);vc.position.copy(_mv);vc.up.set(0,1,0).applyMatrix4(_mr).reflect(N);vc.lookAt(_mt);
  vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  r.tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse).multiply(r.m.matrixWorld);
  _mp.setFromNormalAndCoplanarPoint(N,P).applyMatrix4(vc.matrixWorldInverse);_m4.set(_mp.normal.x,_mp.normal.y,_mp.normal.z,_mp.constant);const e=vc.projectionMatrix.elements;
  _mq.set((Math.sign(_m4.x)+e[8])/e[0],(Math.sign(_m4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);_m4.multiplyScalar(2/_m4.dot(_mq));e[2]=_m4.x;e[6]=_m4.y;e[10]=_m4.z+1;e[14]=_m4.w;
  r.m.visible=false;R.setRenderTarget(r.rt);R.clear();R.render(S,vc);r.m.visible=true});
 R.setRenderTarget(cur);R.shadowMap.autoUpdate=sh}
function mkR(cv){const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;return R}
function ctex(w,h,draw,R){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;if(R)t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
function orbit(o){return Object.assign({az:.6,po:1.1,dist:100,tgt:new T.Vector3()},o)}
function place(cam,o){cam.position.set(o.tgt.x+o.dist*Math.sin(o.po)*Math.cos(o.az),o.tgt.y+o.dist*Math.cos(o.po),o.tgt.z+o.dist*Math.sin(o.po)*Math.sin(o.az));cam.lookAt(o.tgt)}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tween(o,to,ms=1100){const f={az:o.az,po:o.po,dist:o.dist,tgt:o.tgt.clone()};const da=to.az!==undefined?((to.az-f.az+Math.PI*3)%(Math.PI*2))-Math.PI:0;o._tw={f,to,da,t0:performance.now(),ms:RM?1:ms}}
function stepTween(o,now){const w=o._tw;if(!w)return false;const k=ease(Math.min(1,(now-w.t0)/w.ms));
 if(w.to.az!==undefined)o.az=w.f.az+w.da*k;if(w.to.po!==undefined)o.po=w.f.po+(w.to.po-w.f.po)*k;if(w.to.dist!==undefined)o.dist=w.f.dist+(w.to.dist-w.f.dist)*k;if(w.to.tgt)o.tgt.lerpVectors(w.f.tgt,w.to.tgt,k);
 if(k>=1)o._tw=null;return true}
/* controles de órbita compartilhados: arrastar gira, botão direito/Shift/dois dedos move, roda/pinça aproxima */
function controls(cv,o,lim,onTap,onHover){const P=new Map();let drag=null,moved=0;
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;o._tw=null;o.idle=0;
  drag={pan:e.button===2||e.shiftKey,x:e.clientX,y:e.clientY};if(P.size===2){const [a,b]=[...P.values()];drag.d=Math.hypot(a.x-b.x,a.y-b.y);drag.pan=true}});
 cv.addEventListener('pointermove',e=>{if(!drag){onHover&&onHover(e);return}const p=P.get(e.pointerId);if(!p)return;
  if(P.size===2){const q=[...P.entries()].find(([k])=>k!==e.pointerId)[1],d=Math.hypot(e.clientX-q.x,e.clientY-q.y);if(drag.d){o.dist=clamp(o.dist*drag.d/d,lim.min,lim.max)}drag.d=d}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(e.pointerType==='touch'&&P.size===1&&lim.touchPage&&Math.abs(dy)>Math.abs(dx)*1.2&&moved<12)return;
  if(drag.pan){const s=o.dist/900,ca=Math.cos(o.az),sa=Math.sin(o.az);o.tgt.x+=(sa*dx-ca*dy)*s;o.tgt.z+=(-ca*dx-sa*dy)*s;if(lim.box){o.tgt.x=clamp(o.tgt.x,-lim.box,lim.box);o.tgt.z=clamp(o.tgt.z,-lim.box,lim.box)}}
  else{o.az+=dx*.006;o.po=clamp(o.po-dy*.005,lim.poMin,lim.poMax)}});
 const up=e=>{if(P.has(e.pointerId)){P.delete(e.pointerId);if(!P.size){if(moved<6&&onTap)onTap(e);drag=null}}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();o._tw=null;o.idle=0;o.dist=clamp(o.dist*Math.pow(1.0015,e.deltaY),lim.min,lim.max)},{passive:false})}
const env=R=>{const pm=new T.PMREMGenerator(R),es=new T.Scene(),eb=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:new T.Color(0x8fb4cc).multiplyScalar(.45),side:T.BackSide}));eb.scale.set(40,20,40);es.add(eb);
 [[0,9.5,0,22,.3,22,0xffffff,1.1],[-19.5,5,0,.3,6,30,0xfff0d8,.7],[19.5,5,0,.3,6,30,0xd8e6ff,.7],[0,-9.5,0,40,.3,40,0xb8a27e,.4]].forEach(([x,y,z,w,h,d,c,i])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);es.add(m)});
 const t=pm.fromScene(es,.04).texture;pm.dispose();return t};

/* =========================================================
   CAPA: o condomínio, a cidade e o mar
   coordenadas em metros a partir da implantação do folder: x leste, z sul; o mar fica a leste/nordeste
   ========================================================= */
{
const cv=$('hg'),R=mkR(cv),S=new T.Scene();S.environment=env(R);
const cam=new T.PerspectiveCamera(34,1,1,9000);
S.fog=new T.Fog(0xcfe6f2,800,3600);
const hemi=new T.HemisphereLight(0xd6ecff,0xb59c74,.7);S.add(hemi);
const sun=new T.DirectionalLight(0xfff1dc,1.7);S.add(sun);S.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
{const c=sun.shadow.camera;c.left=-75;c.right=75;c.top=75;c.bottom=-75;c.near=1;c.far=500;c.updateProjectionMatrix()}
const add=(geo,mat,x,y,z,sh=true,par=S)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;par.add(m);return m};
const BX=(w,h,d)=>new T.BoxGeometry(w,h,d);
/* implantação real: DXF da prancha encaixado na quadra da imagem de satélite (Esri) no ponto do Google Earth, girado 13,5°.
   O modelo vem do Blender (img/tibau.glb): x leste, z sul (norte = -z); o mar fica a leste/nordeste */
const UP=[[-2.926,21.141,4],[-6.563,17.183,4],[-10.194,13.205,4],[-13.819,9.239,4],[-17.453,5.271,4],[-18.902,-.342,4],[-17.684,-5.716,3],[-16.426,-10.957,3],[-15.172,-16.179,3],[-13.916,-21.41,3],[-12.66,-26.642,3],[14.124,25.471,3],[15.38,20.24,3],[16.636,15.008,3],[15.705,11.432,3],[12.036,7.312,2],[8.414,3.336,2],[4.78,-.632,2],[3.33,-6.245,2],[4.548,-11.619,1],[5.802,-16.841,1],[7.058,-22.072,1]];
/* frente (garagem) de todos os chalés virada para oés-noroeste (165,5° no plano) */
const UNITS=UP.map(([x,y,z])=>({c:new T.Vector3(x,z+3,-y),front:new T.Vector3(x-9.7,z+2,-y-2.5),parts:[],wm:null}));
const pickable=[];
/* além da imagem de satélite (4 km): mar no nível 0 (cota local -30,4) */
const groundT=ctex(512,512,(g,w,h)=>{g.fillStyle='#cdb892';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const c=170+rnd()*50|0;g.fillStyle=`rgba(${c},${c-20|0},${c-55|0},.25)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*3,1+rnd()*2)}},R);
groundT.wrapS=groundT.wrapT=T.RepeatWrapping;groundT.repeat.set(120,120);
const ground=new T.Mesh(new T.PlaneGeometry(12000,12000),M(0x356a70,{roughness:.4,envMapIntensity:.5}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-33,0);ground.receiveShadow=true;S.add(ground);
/* materiais trocados no modelo: vidros acendem no pôr do sol, água brilha */
const glass=M(0x2b3d4a,{roughness:.08,metalness:.4,emissive:0xffc27a,emissiveIntensity:0,envMapIntensity:1.4});
/* água e coqueiros animados: ondas na normal e cáusticas no fundo (sem UV, pela posição no mundo); coqueiros balançam com o vento */
const WT={value:0};
function waterM(c,e,amp){const m=new T.MeshPhysicalMaterial({color:c,roughness:.03,metalness:0,clearcoat:1,clearcoatRoughness:.04,emissive:e,emissiveIntensity:.35,envMapIntensity:1.5,transparent:true,opacity:.9});
 m.onBeforeCompile=sh=>{sh.uniforms.uT=WT;sh.uniforms.uA={value:amp};
  sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='uniform float uT;uniform float uA;varying vec3 vWP;\n'+sh.fragmentShader
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {vec2 p=vWP.xz;float t=uT;
     float dx=sin(p.x*1.7+t*1.3)+.6*sin(p.x*3.1+p.y*2.3-t*1.9)+.35*sin(p.x*6.3-p.y*4.1+t*2.7);
     float dz=cos(p.y*1.9-t*1.1)+.6*cos(p.x*2.7-p.y*3.3+t*1.7)+.35*cos(p.x*5.2+p.y*6.7-t*2.3);
     normal=normalize((viewMatrix*vec4(normalize(vec3(uA*dx,1.,uA*dz)),0.)).xyz);}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {vec2 p=vWP.xz*1.15;float t=uT*.8;
     float c=abs(sin(p.x*2.3+t)+sin(p.y*2.9-t*1.2)+sin((p.x+p.y)*1.7+t*.7)+sin((p.x-p.y)*3.1-t*1.4))/4.;
     c=pow(1.-c,6.);totalEmissiveRadiance+=vec3(.55,.85,.95)*c*.55;}`)};
 return m}
const water=waterM(0x1b86c4,0x07344f,.075);
const water2=waterM(0x3cb8e4,0x0a4a66,.05);
const palmMats=new Set();
function palmM(src){if(src.userData.palm)return src;const m=src.clone();m.userData.palm=1;
 m.onBeforeCompile=sh=>{sh.uniforms.uT=WT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec4 wp=modelMatrix*vec4(transformed,1.);float h=max(0.,wp.y-2.5);float ph=wp.x*.21+wp.z*.17;
   float s=sin(uT*1.1+ph)*.6+sin(uT*2.3+ph*1.7)*.25;float k=h*h*.0016;
   vec3 d=vec3(.8,0.,.45)*s*k+vec3(.3,0.,.6)*0.035*h;
   d.y+=sin(uT*3.3+ph*3.+wp.x*1.3)*.04*step(6.,h);
   wp.xyz+=d;transformed=(inverse(modelMatrix)*wp).xyz;}`)};
 return m}
const railM=M(0xb8c4c8,{roughness:.1,metalness:.2,transparent:true,opacity:.38,depthWrite:false});
/* carrega o modelo */
const loaded=new Promise(res=>{if(!T.GLTFLoader){res(false);return}
 new T.GLTFLoader().load('img/tibau.glb',gl=>{const root=gl.scene;S.add(root);root.updateMatrixWorld(true);const v=new T.Vector3();
  root.traverse(m=>{if(!m.isMesh)return;const top=(n=>{while(n.parent&&n.parent!==root)n=n.parent;return n})(m).name,nm=m.material.name||'';
   m.receiveShadow=true;m.castShadow=!/terreno|entorno|muros/.test(top);
   if(/entorno/.test(top)&&m.material.map){m.material.map.anisotropy=R.capabilities.getMaxAnisotropy();m.material.map.needsUpdate=true}
   if(top==='coqueiros'){m.material=palmM(m.material);m.frustumCulled=false}
   if(nm.startsWith('vidro'))m.material=glass;else if(nm.startsWith('agua2'))m.material=water2;else if(nm.startsWith('agua'))m.material=water;else if(nm.startsWith('guarda'))m.material=railM;
   const k=/^chale_(\d+)/.exec(top);if(k){const U=UNITS[+k[1]-1];if(!U)return;
    if(nm.startsWith('branco')){if(!U.wm)U.wm=m.material.clone();m.material=U.wm}
    m.userData.u=+k[1]-1;U.parts.push(m);pickable.push(m)}});
  need=1;res(true)},undefined,()=>res(false))});

/* hotspots (posições tiradas da implantação) */
const HS=[['Portaria com guarita e reservatório',[-19.1,15,-26],'guarita'],['Piscina com prainha',[26.3,3,8.8],'lazer'],['Área gourmet com churrasqueira',[29.5,6,19.3],'lazer'],['Jardim dos fundos com coqueiros',[20,4,-.2],'chales'],['Bloco A · 11 chalés',[-13.2,10,1.4],'chales'],['Bloco B · 11 chalés',[9.8,9,-2.3],'chales']];
const hss=$('hss');hss.innerHTML=HS.map(([n],i)=>`<button class="hs" data-h="${i}" aria-label="${n}"><span class="hn">${n}</span></button>`).join('');
const hsEls=[...hss.children],hsV=HS.map(([,p])=>new T.Vector3(...p));

/* câmera e vistas */
const o=orbit({az:2.18,po:1.12,dist:620,tgt:new T.Vector3(40,2,-60)});o.idle=0;
const VIEWS={geral:{az:2.18,po:1.12,dist:620,tgt:new T.Vector3(40,2,-60)},chales:{az:2.9,po:.95,dist:85,tgt:new T.Vector3(-3,4,0)},lazer:{az:.25,po:1.0,dist:48,tgt:new T.Vector3(27,2,10)},guarita:{az:-1.25,po:1.2,dist:30,tgt:new T.Vector3(-22,6,-25)},mar:{az:2.36,po:1.25,dist:420,tgt:new T.Vector3(260,4,-160)}};
const vt=[...document.querySelectorAll('#vtabs [role=tab]')];
function setView(k){const v=VIEWS[k];tween(o,{az:v.az,po:v.po,dist:v.dist,tgt:v.tgt.clone()},1400);vt.forEach(b=>b.setAttribute('aria-selected',b.dataset.v===k));o.idle=-4}
vt.forEach((b,i)=>{b.onclick=()=>setView(b.dataset.v);b.onkeydown=e=>{const j=e.key==='ArrowRight'?(i+1)%vt.length:e.key==='ArrowLeft'?(i+vt.length-1)%vt.length:-1;if(j>=0){e.preventDefault();vt[j].focus();setView(vt[j].dataset.v)}}});
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{scrollTo({top:0,behavior:RM?'auto':'smooth'});hero.classList.add('ui');setView(b.dataset.goto)});
hss.onclick=e=>{const b=e.target.closest('.hs');if(!b)return;const was=b.classList.contains('open');hsEls.forEach(x=>x.classList.remove('open'));if(!was){b.classList.add('open');const k=HS[+b.dataset.h][2];if(k==='lazer'||k==='guarita'){const p=hsV[+b.dataset.h];tween(o,{tgt:new T.Vector3(p.x,0,p.z),dist:Math.min(o.dist,k==='guarita'?40:46)},1000);o.idle=-4}}};
$('hzi').onclick=()=>{tween(o,{dist:clamp(o.dist*.72,22,900)},500)};$('hzo').onclick=()=>{tween(o,{dist:clamp(o.dist*1.35,22,900)},500)};

/* dia e pôr do sol */
let dusk=0;
function tod(d){dusk=d;hero.classList.toggle('dusk',!!d);document.querySelectorAll('[data-tod]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.tod==='dusk')===!!d));
 sun.color.setHex(d?0xffa65e:0xfff1dc);sun.intensity=d?1.05:1.7;sun.position.set(d?-120:70,d?45:130,d?-40:60);sun.target.position.set(0,0,0);
 hemi.intensity=d?.4:.7;hemi.color.setHex(d?0xffc0a0:0xd6ecff);S.fog.color.setHex(d?0xe8a07a:0xcfe6f2);glass.emissiveIntensity=d?1.1:0;water.emissiveIntensity=d?.7:.35;R.toneMappingExposure=d?.82:.8}
document.querySelectorAll('[data-tod]').forEach(b=>b.onclick=()=>tod(b.dataset.tod==='dusk'?1:0));tod(0);

/* seleção e destaque */
let hov=-1;const tip=$('tip');
function paint(){UNITS.forEach((U,i)=>{if(!U.wm)return;if(!U.c0)U.c0=U.wm.color.clone();const on=i===usel&&hero.classList.contains('fpon'),h=i===hov;U.wm.color.copy(U.c0);if(on||h)U.wm.color.lerp(new T.Color(on?0xf29a1f:0xf4c46a),on?.75:.5);U.wm.emissive.setHex(on?0x8a4a00:h?0x6a4a10:0);U.wm.emissiveIntensity=on||h?.35:0})}
/* chalé aberto na maquete: o modelo decorado (img/chale_int.glb, coordenadas da planta) entra no lugar da casa, cortado no pavimento escolhido */
R.localClippingEnabled=true;
const UANG=2.8894,UW0=-1.92,UN0=6.81,KX=.895,KZ=4.75/5.2,KY=2.95/2.9,CUT=1.35;
const cutT=new T.Plane(new T.Vector3(0,-1,0),0),cutS=new T.Plane(new T.Vector3(0,-1,0),0);
let intP=null,intG=null,intU=-1;
function unitM(u){const [px,py,z0]=UP[u],n0=Math.cos(UANG),n1=Math.sin(UANG),w0=-n1,w1=n0;
 return new T.Matrix4().set(-KX*n0,0,KZ*w0,px+UN0*n0+UW0*w0, 0,KY,0,z0, KX*n1,0,-KZ*w1,-(py+UN0*n1+UW0*w1), 0,0,0,1)}
const intMir=[];function loadInt(){if(!intP)intP=new Promise(res=>{if(!T.GLTFLoader){res(null);return}
 new T.GLTFLoader().load('img/chale_int.glb',gl=>{const g=gl.scene;g.matrixAutoUpdate=false;g.visible=false;S.add(g);
  const gl2=M(0xcfe3ea,{roughness:.05,metalness:0,transparent:true,opacity:.28,depthWrite:false});
  g.traverse(m=>{if(!m.isMesh)return;let n=m.name,p=m;while(p&&!/^[TS]_/.test(p.name))p=p.parent;n=p?p.name:n;const up=n.startsWith('S_');
   m.userData.up=up;if((m.material.name||'').startsWith('espelho')){intMir.push(mkMirror(m,[up?cutS:cutT]));return}const mm=(m.material.name||'').startsWith('vidro')?gl2.clone():m.material.clone();mm.clippingPlanes=[up?cutS:cutT];mm.clipShadows=true;mm.side=T.DoubleSide;m.material=mm;m.castShadow=m.receiveShadow=true});
  intG=g;res(g)},undefined,()=>res(null))});return intP}
function showInt(u){if(intU>=0&&intU!==u)UNITS[intU].parts.forEach(m=>m.visible=true);intU=u;
 if(u<0){if(intG)intG.visible=false;need=1;return}
 loadInt().then(g=>{if(!g||intU!==u)return;UNITS[u].parts.forEach(m=>m.visible=false);g.matrix.copy(unitM(u));g.matrixWorldNeedsUpdate=true;g.visible=true;setCut(fsel);need=1})}
function setCut(f){if(intU<0||!intG)return;const z0=UP[intU][2];
 cutT.constant=f?z0+100:z0+CUT;cutS.constant=z0+2.95+CUT;intG.traverse(m=>{if(m.isMesh&&m.userData.up)m.visible=!!f});need=1}
onSel=u=>{paint();showInt(u);if(u<0){tween(o,{dist:Math.max(o.dist,120)},900);return}const U=UNITS[u];
 const a=Math.atan2(U.front.z-U.c.z,U.front.x-U.c.x);tween(o,{tgt:U.c.clone().setY(UP[u][2]+(fsel?3.5:.8)),dist:27,po:fsel?.62:.48,az:a+.75},1100);o.idle=-6};
onFloor=f=>{setCut(f);if(usel>=0&&hero.classList.contains('fpon'))tween(o,{tgt:UNITS[usel].c.clone().setY(UP[usel][2]+(f?3.5:.8)),po:f?.62:.48},700)};
const ray=new T.Raycaster(),mv=new T.Vector2();
function hit(e){const b=cv.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,cam);const h=ray.intersectObjects(pickable,false)[0];return h?h.object.userData.u:-1}
controls(cv,o,{min:22,max:900,poMin:.25,poMax:1.42,box:160,touchPage:true},e=>{const u=hit(e);if(u>=0){lastFocus=cv;openFP(u)}},
 e=>{if(e.pointerType!=='mouse')return;const u=hit(e);if(u!==hov){hov=u;paint();cv.classList.toggle('hov',u>=0)}
  if(u>=0){tip.innerHTML=`<b>Chalé ${pad(u+1)}</b><span>Bloco ${rowOf(u)} · 111 m² · ${etapa(u)}</span>`;const b=cv.getBoundingClientRect();tip.style.left=e.clientX-b.left+'px';tip.style.top=e.clientY-b.top+'px';tip.style.opacity=1}else tip.style.opacity=0});
cv.addEventListener('pointerleave',()=>{hov=-1;paint();tip.style.opacity=0});
cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')o.az-=.1;if(e.key==='ArrowRight')o.az+=.1;if(e.key==='ArrowUp')o.dist=clamp(o.dist*.9,22,900);if(e.key==='ArrowDown')o.dist=clamp(o.dist*1.1,22,900);if(e.key==='Enter')openFP(usel)});

/* laço */
let W0=0,H0=0,vis=true,need=1,vo=0;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);
const v3=new T.Vector3();let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!vis||document.body.classList.contains('v3d'))return;
 const w=cv.clientWidth,h=cv.clientHeight;if(w!==W0||h!==H0){W0=w;H0=h;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<700?48:34;cam.updateProjectionMatrix()}
 if(!stepTween(o,now)){o.idle+=dt;if(!RM&&o.idle>3&&!hero.classList.contains('fpon'))o.az+=dt*.035}
 const vt_=hero.classList.contains('fpon')&&w>900?.17:0;if(Math.abs(vt_-vo)>.001){vo+=(vt_-vo)*Math.min(1,dt*5);cam.setViewOffset(w,h,vo*w,0,w,h)}
 place(cam,o);sun.target.position.copy(o.tgt).setY(0);sun.position.copy(o.tgt).add(dusk?new T.Vector3(-120,45,-40):new T.Vector3(70,130,60));
 WT.value=RM?0:now/1000;if(intG&&intG.visible)updMirrors(intMir,R,S,cam);R.render(S,cam);

 hsEls.forEach((el,i)=>{v3.copy(hsV[i]).project(cam);const vis_=v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05;el.style.display=vis_?'':'none';if(vis_){el.style.left=(v3.x+1)/2*w+'px';el.style.top=(1-v3.y)/2*h+'px'}})}
requestAnimationFrame(frame);loaded.then(()=>{const l=$('hload');if(l)l.remove()});
}

/* =========================================================
   CHALÉ EM 3D: térreo e superior em corte, a partir da planta do folder
   x = profundidade (0 garagem → 14,6 jardim), z = largura (0 → 5,2)
   ========================================================= */
/* medidas tiradas da planta humanizada da apresentação (escala pela largura do chalé, 5,2 m).
   x = profundidade (0 na frente da garagem → 14,3 nos fundos), z = largura (0 → 5,2). rs: um ou mais retângulos do piso */
const ROOMS=[
 /* térreo */
 {k:'garagem',f:0,n:'Garagem',rs:[[0,1.45,4.57,5.2],[0,0,3.45,1.45]],c:0xc9c4ba,d:'Vaga coberta na frente da casa, sob os quartos do superior, com porta de vidro direto para a cozinha.',img:[['b-garagens','Garagens individualizadas'],['p-fachada','Chalés vistos da rua']]},
 {k:'servico',f:0,n:'Área de serviço',rs:[[3.45,0,5.33,1.45]],c:0xe7e3dc,d:'Com tanque e lugar para a máquina de lavar, separada da cozinha e com acesso pela garagem.'},
 {k:'lavabo',f:0,n:'Lavabo',rs:[[3.45,1.45,5.33,2.75]],c:0xe7e3dc,d:'Banheiro de visitas do térreo, entre a garagem e o jantar.'},
 {k:'cozinha',f:0,n:'Cozinha',rs:[[4.57,2.75,7.7,5.2]],c:0xeadcc2,d:'Bancada em linha com geladeira, pia e cooktop, aberta para o jantar e com porta de vidro para a garagem.',img:[['i-cozinha1','Cozinha integrada ao jantar']]},
 {k:'jantar',f:0,n:'Jantar',rs:[[5.33,0,8.7,2.75],[7.7,2.75,8.7,5.2]],c:0xeadcc2,d:'Mesa para seis no meio da casa, entre a cozinha e a sala.',img:[['r-cozinha','Jantar com cadeiras verdes e a cozinha ao fundo'],['i-cozinha1','Jantar ao lado da cozinha']]},
 {k:'estar',f:0,n:'Sala de estar',rs:[[8.7,0,11.3,3.3],[8.7,3.3,9.5,5.2]],c:0xeadcc2,d:'Sala com parede de pedra para a TV, aberta para a varanda por uma porta de vidro de correr.',img:[['r-sala','Sala decorada com parede de pedra, rack suspenso e sofá curvo'],['i-sala1','Sala de estar com o sofá curvo']]},
 {k:'escada',f:0,n:'Escada e adega',rs:[[9.5,3.3,12.65,5.2]],c:0xd9c9aa,d:'Escada em U ao lado da sala. Embaixo do segundo lance fica o nicho da adega, virado para a sala.'},
 {k:'varanda',f:0,n:'Varanda térrea',rs:[[11.3,0,14.3,3.3]],c:0xdccdb2,d:'Varanda dos fundos, com mesa e poltronas, aberta para o jardim.',img:[['i-varanda','Varanda dos fundos'],['b-fundos','Fundos com a varanda e o jardim']]},
 /* superior */
 {k:'quarto2',f:1,n:'Quarto 2',rs:[[0,1.45,3.55,5.2]],c:0xe5d9c3,d:'Quarto da frente, sobre a garagem, com duas camas de solteiro, armário e porta para a varanda.',img:[['i-quarto2','Quarto de solteiro']]},
 {k:'varq2',f:1,n:'Varanda do quarto 2',rs:[[1.45,0,3.45,1.35]],c:0xdccdb2,d:'Varanda lateral do quarto da frente.'},
 {k:'quarto3',f:1,n:'Quarto 3',rs:[[3.55,0,6.55,4.04]],c:0xe5d9c3,d:'Quarto do meio, com duas camas de solteiro e armário.',img:[['r-quarto','Quarto com duas camas e cabeceiras em arco'],['i-quarto','Quarto com duas camas']]},
 {k:'bsoc',f:1,n:'Banheiro social',rs:[[6.55,1.95,8.6,4.04]],c:0xe7e3dc,d:'Banheiro do corredor, para os dois quartos.'},
 {k:'bsui',f:1,n:'Banheiro da suíte',rs:[[6.55,0,8.6,1.95]],c:0xe7e3dc,d:'Banheiro privativo da suíte.'},
 {k:'suite',f:1,n:'Suíte',rs:[[8.6,0,12.7,3.2]],c:0xe5d9c3,d:'Suíte do casal nos fundos, com cama de casal, painel de TV, closet, banheiro e varanda para o jardim.',img:[['r-suite1','Suíte do casal decorada: cabeceira em arco de madeira, cama estofada e cortinas de linho'],['r-suite2','Suíte vista da porta da varanda, com painel ripado da TV e espelho orgânico'],['i-suite','Suíte do casal (perspectiva do projeto)']]},
 {k:'varsui',f:1,n:'Varanda da suíte',rs:[[12.7,0,14.3,3.2]],c:0xdccdb2,d:'Varanda dos fundos do pavimento superior, sobre a varanda térrea.',img:[['s-fundos','Varandas dos quartos']]},
 {k:'circ',f:1,n:'Corredor',rs:[[3.55,4.04,9.5,5.2],[8.6,3.2,9.5,4.04]],c:0xe5d9c3,d:'Corredor que liga a escada aos dois quartos, ao banheiro social e à suíte.'}
];
ROOMS.forEach(r=>{const xs=r.rs.flatMap(q=>[q[0],q[2]]),zs=r.rs.flatMap(q=>[q[1],q[3]]);r.r=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];r.c0=r.rs[0]});
/* paredes [x0,z0,x1,z1]; vãos [x0,z0,x1,z1,tipo]: d porta, v vidro, j janela (peitoril 1,1 m) */
const WALLS=[
 [[1.45,0,11.3,0],[0,DW,12.65,DW],[11.3,0,11.3,.8],[11.3,2.5,11.3,3.3],[11.3,3.3,12.65,3.3],[12.65,3.3,12.65,DW],[9.5,4.25,11.3,4.25],
  [4.57,4.5,4.57,DW],[4.57,2.75,4.57,2.9],[3.45,0,3.45,1.45],[3.45,1.45,3.45,2.75],[3.45,2.75,5.33,2.75],[5.33,0,5.33,.3],[5.33,1.0,5.33,1.75],[5.33,2.45,5.33,2.75]],
 [[3.45,0,12.7,0],[0,DW,12.7,DW],[0,1.45,0,1.9],[0,4.7,0,DW],[0,1.4,1.45,1.4],[1.45,1.35,1.45,1.4],[1.45,1.4,3.45,1.4],[3.55,1.4,3.55,3.0],[3.55,3.7,3.55,4.04],
  [3.55,4.04,5.8,4.04],[6.5,4.04,7.6,4.04],[8.2,4.04,8.6,4.04],[6.55,0,6.55,4.04],[6.55,1.95,8.6,1.95],[8.6,0,8.6,1.0],[8.6,1.6,8.6,3.2],
  [9.5,3.2,12.7,3.2],[12.7,0,12.7,.7],[12.7,2.4,12.7,DW],[3.45,0,3.45,.6]]];
const OPEN=[
 [[11.3,.8,11.3,2.5,'v'],[4.57,2.9,4.57,4.5,'v'],[5.33,.3,5.33,1.0,'d'],[5.33,1.75,5.33,2.45,'d'],[0,0,0,0,'n']],
 [[0,1.9,0,4.7,'j'],[3.45,.6,3.45,1.35,'d'],[3.55,3.0,3.55,3.7,'d'],[5.8,4.04,6.5,4.04,'d'],[7.6,4.04,8.2,4.04,'d'],[8.6,1.0,8.6,1.6,'d'],[12.7,.7,12.7,2.4,'v'],[12.7,3.6,12.7,4.8,'j'],[6.55,4.04,6.55,4.04,'n']]];
/* móveis [x0,z0,x1,z1,altura,cor,y0] */
const FURN=[
 [[9.0,.15,10.9,1.0,.8,0xe8e1d4],[8.9,1.25,10.9,2.85,.02,0x8d8d8d],[9.55,3.3,11.25,4.2,1.55,0xa8743f],[11.35,.08,12.6,.5,1.0,0x8f6b48],
  [6.45,1.35,7.4,3.2,.76,0x8a8a8a],[6.8,4.35,7.55,5.1,1.85,0x6d7175],[4.65,4.5,6.8,5.15,.9,0xc9a06a],[11.7,.4,12.9,1.7,.75,0x7a5a3a],
  [4.75,.1,5.25,.65,.9,0xdedede],[3.55,.1,4.2,.75,.9,0xefefef],[4.9,1.6,5.25,2.05,.42,0xffffff],[3.55,2.25,4.05,2.7,.85,0xefefef]],
 [[.2,2.75,2.35,3.65,.5,0xe4dccf],[.2,4.1,2.35,5.0,.5,0xe4dccf],[.15,1.55,3.35,2.1,2.1,0xa8743f],[4.3,.15,6.45,1.07,.5,0xe4dccf],[4.3,1.73,6.45,2.64,.5,0xe4dccf],[3.6,3.4,5.7,3.95,2.1,0xa8743f],
  [10.5,.1,12.45,1.95,.55,0xf2efe8],[10.4,2.6,12.65,3.1,2.1,0xa8743f],[8.65,.1,9.8,1.1,2.1,0xa8743f],[12.95,.4,13.6,1.05,.7,0xb98a56],[12.95,1.9,13.6,2.55,.7,0xb98a56],[1.6,.1,2.25,.7,.7,0xb98a56],[2.6,.1,3.25,.7,.7,0xb98a56],
  [6.6,.1,7.1,.55,.42,0xffffff],[7.8,.1,8.55,.6,.85,0xefefef],[6.6,3.5,7.1,4.0,.42,0xffffff],[7.8,3.4,8.55,4.0,.85,0xefefef]]];
let open3D=()=>{};
{
const st=$('stage'),cv=$('ag');let R=null,S,cam,o,built=false,vMir=[],floorG=[],floorMeshes=[],clipP=[],labsEl=$('labs'),labEls=[],vf=0,lift=0,liftT=0,room=null;
const clipH=()=>+$('cutH').value;
function build(){R=mkR(cv);R.localClippingEnabled=true;S=new T.Scene();S.environment=env(R);cam=new T.PerspectiveCamera(40,1,.1,500);
 S.add(new T.HemisphereLight(0xffffff,0xc9b69a,.65));const d=new T.DirectionalLight(0xfff4e6,1.3);d.position.set(10,18,8);d.castShadow=true;d.shadow.mapSize.set(2048,2048);{const c=d.shadow.camera;c.left=-12;c.right=12;c.top=12;c.bottom=-12;c.updateProjectionMatrix()}S.add(d);
 const base=new T.Mesh(new T.CircleGeometry(16,64),M(0x7aa05a,{roughness:1}));base.rotation.x=-Math.PI/2;base.position.y=-.03;base.receiveShadow=true;S.add(base);
 /* a planta da apresentação foi medida com 5,2 m de largura; o DXF dá 4,75 m entre eixos: escala horizontal */
 const KD=4.75/DW,H=new T.Group();H.scale.set(KD,1,KD);H.position.set(-LEN/2*KD,0,-DW/2*KD);S.add(H);
 [0,1].forEach(f=>{const G=new T.Group();H.add(G);floorG.push(G);const P=new T.Plane(new T.Vector3(0,-1,0),f*FH+1.5);clipP.push(P);
  const wallM=M(0xf7f3ec,{roughness:.8,clippingPlanes:[P],clipShadows:true,side:T.DoubleSide}),capM=M(0x0f3550,{roughness:.6});
  const glassM=new T.MeshPhysicalMaterial({color:0xbfe3f2,roughness:.05,transparent:true,opacity:.28,clippingPlanes:[P]});
  const y0=f*FH,box=(x0,z0,x1,z1,h,mat,yb=0,cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(Math.max(.15,x1-x0),h,Math.max(.15,z1-z0)),mat);m.position.set((x0+x1)/2,y0+yb+h/2,(z0+z1)/2);m.castShadow=cast;m.receiveShadow=true;G.add(m);return m};
  /* laje e pisos dos ambientes */
  if(f===1){const sl=M(0xe9e4da);[[0,1.35,9.5,DW],[1.45,0,9.5,1.35],[9.5,0,12.7,3.2],[12.7,0,14.3,3.2]].forEach(([a,b,c,d])=>box(a,b,c,d,.18,sl,-.2))}
  ROOMS.filter(R_=>R_.f===f).forEach(rm=>{const ft=ctex(128,128,(g,w,h)=>{g.fillStyle='#'+rm.c.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.08)';for(let i=0;i<=w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},R);
   ft.wrapS=ft.wrapT=T.RepeatWrapping;const mat=M(0xffffff,{map:ft,roughness:.5,emissive:0xf4a11d,emissiveIntensity:0});rm.G=G;
   rm.rs.forEach(([x0,z0,x1,z1])=>{const t=ft.clone();t.needsUpdate=true;t.repeat.set((x1-x0)/1.2,(z1-z0)/1.2);const pl=new T.Mesh(new T.PlaneGeometry(x1-x0-.02,z1-z0-.02),mat.clone());pl.material.map=t;pl.userData.fb=pl.material;pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,y0+.02,(z0+z1)/2);pl.receiveShadow=true;pl.userData.rm=rm;G.add(pl);floorMeshes.push(pl)})});
  WALLS[f].forEach(([x0,z0,x1,z1])=>box(x0-.07,z0-.07,x1+.07,z1+.07,WH,wallM));
  OPEN[f].forEach(([x0,z0,x1,z1,t])=>{if(t==='n')return;box(x0-.07,z0-.07,x1+.07,z1+.07,WH-2.15,wallM,2.15,false);if(t==='v')box(x0-.03,z0-.03,x1+.03,z1+.03,2.1,glassM,0,false);
   if(t==='j'){box(x0-.07,z0-.07,x1+.07,z1+.07,1.1,wallM,0,false);box(x0-.03,z0-.03,x1+.03,z1+.03,1.05,glassM,1.1,false)}});
  /* guarda-corpos das varandas */
  if(f===1){box(1.45,-.03,3.45,.03,1.05,glassM);box(14.27,0,14.33,3.2,1.05,glassM);box(12.7,3.17,14.3,3.23,1.05,glassM)}
  if(f===0){box(14.27,0,14.33,3.3,.12,wallM)}
  FURN[f].forEach(([x0,z0,x1,z1,h,c])=>box(x0,z0,x1,z1,h,M(c,{roughness:.7,clippingPlanes:[P]})));
  /* camas: travesseiros */
  if(f===1)[[.3,2.85,.75,3.55],[.3,4.2,.75,4.9],[6.0,.25,6.4,.97],[6.0,1.83,6.4,2.54],[10.6,.2,11.05,.9],[10.6,1.15,11.05,1.85]].forEach(([x0,z0,x1,z1])=>box(x0,z0,x1,z1,.14,M(0xffffff),.5));
  if(f===1){const lc=M(0x9cc9df);box(10.7,.1,12.45,1.95,.06,lc,.55)}
  /* sofá, mesa e cadeiras do térreo, carro na garagem */
  if(f===0){const ch=M(0x9a2a2a);[[6.65,1.05],[7.2,1.05],[6.65,3.5],[7.2,3.5],[6.2,2.27],[7.65,2.27]].forEach(([x,z])=>box(x-.2,z-.2,x+.2,z+.2,.85,ch));
   const car=new T.Group();car.position.set(1.9,0,3.8);G.add(car);const cm=new T.MeshPhysicalMaterial({color:0xe9e9e9,roughness:.3,metalness:.5,clearcoat:1});
   const cb=(w,h,d,y,mat,x=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,0);m.castShadow=true;car.add(m)};cb(4.2,.62,1.78,.6,cm);cb(2.1,.52,1.58,1.16,M(0x1d2a33,{roughness:.1}),.2)}
  /* escada em U: 1º lance junto à parede (sobe para os fundos), patamar, 2º lance volta para a frente por cima da adega */
  if(f===0){const sm=M(0xd8c9a8,{roughness:.6,clippingPlanes:[clipP[0]]}),rs=FH/17;
   for(let i=0;i<8;i++){const xa=9.6+i*.27;box(xa,4.3,xa+.27,5.15,(i+1)*rs,sm)}
   box(11.76,3.35,12.6,5.15,9*rs,sm);
   for(let i=0;i<8;i++){const xa=11.76-(i+1)*.27;box(xa,3.35,xa+.27,4.25,.18,sm,(10+i)*rs-.18)}}
 });
 const lb=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({visible:false}));S.add(lb);
 o=orbit({az:-2.2,po:.85,dist:24,tgt:new T.Vector3(0,1,0)});
 controls(cv,o,{min:4,max:46,poMin:.05,poMax:1.45,box:12},e=>{const m=hitR(e);if(m)focusRoom(m.k)},e=>{const m=hitR(e);cv.classList.toggle('hov',!!m);floorMeshes.forEach(p=>p.material.emissiveIntensity=p.userData.rm===room?.35:p.userData.rm===m?.2:0)});
 labsEl.innerHTML=ROOMS.map(rm=>`<span class="lab" hidden>${rm.n}</span>`).join('');labEls=[...labsEl.children];
 $('amb').innerHTML=['Térreo','Superior'].map((t,f)=>`<small>${t}</small>`+ROOMS.filter(r_=>r_.f===f).map(rm=>`<button data-k="${rm.k}" aria-pressed="false">${rm.n}</button>`).join('')).join('');
 built=true;$('aload').remove();requestAnimationFrame(loop)
 /* modelo renderizado e decorado (o mesmo do Blender): substitui as caixas quando carrega */
 if(T.GLTFLoader)new T.GLTFLoader().load('img/chale_int.glb',gl=>{const gl2=M(0xcfe3ea,{roughness:.05,metalness:0,transparent:true,opacity:.28,depthWrite:false});
  floorG.forEach(G=>G.children.forEach(c=>{if(!c.userData.rm)c.visible=false}));
  floorMeshes.forEach(p=>{const hm=new T.MeshBasicMaterial({color:0xf4a11d,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
   Object.defineProperty(hm,'emissiveIntensity',{get(){return this.opacity/1.3},set(v){this.opacity=v*1.3}});p.material=hm;p.position.y+=.03});
  [...gl.scene.children].forEach(n=>{const up=/^S_/.test(n.name)?1:0;floorG[up].add(n);
   n.traverse(m=>{if(!m.isMesh)return;if((m.material.name||'').startsWith('espelho')){vMir.push(mkMirror(m,[clipP[up]]));return}const mm=(m.material.name||'').startsWith('vidro')?gl2.clone():m.material.clone();mm.clippingPlanes=[clipP[up]];mm.clipShadows=true;mm.side=T.DoubleSide;m.material=mm;m.castShadow=m.receiveShadow=true})})})}
const ray=new T.Raycaster(),mv=new T.Vector2();
function hitR(e){const b=cv.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,cam);const vis=floorMeshes.filter(p=>p.userData.rm.G.visible);const h=ray.intersectObjects(vis,false)[0];return h?h.object.userData.rm:null}
function setVF(v,keepCam){vf=v;document.querySelectorAll('[data-vf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.vf===v));liftT=v===2?3.4:0;floorG[1].visible=v>0;
 if(!keepCam)tween(o,{tgt:new T.Vector3(0,v===2?4:v*FH+.8,0),dist:v===2?28:22},800)}
async function focusRoom(k){const rm=ROOMS.find(x=>x.k===k);if(!rm)return;room=rm;if(rm.f===0&&vf===1)setVF(0,true);if(rm.f===1&&vf===0)setVF(1,true);
 const [x0,z0,x1,z1]=rm.r,y=rm.f*FH+(rm.f&&vf===2?3.4:0);tween(o,{tgt:new T.Vector3((x0+x1)/2-LEN/2,y+.6,(z0+z1)/2-DW/2),dist:clamp(Math.max(x1-x0,z1-z0)*2.4,6,14),po:.72},900);
 st.classList.add('inroom');$('rpL').textContent=rm.f?'Pavimento superior':'Térreo';$('rpT').textContent=rm.n;$('rpD').textContent=rm.d;
 document.querySelectorAll('#amb [data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));floorMeshes.forEach(p=>p.material.emissiveIntensity=p.userData.rm===rm?.35:0);
 const L=rm.img?await avail(rm.img):[];$('rpI').innerHTML=L.map(([kk,c],i)=>`<button data-i="${i}" aria-label="Ampliar: ${c}"><img src="img/${kk}.jpg" alt="${c}"></button>`).join('');$('rpC').hidden=!L.length;$('rpI').onclick=e=>{const b=e.target.closest('[data-i]');if(b)openLB(L,+b.dataset.i)}}
function whole(){room=null;st.classList.remove('inroom');document.querySelectorAll('#amb [data-k]').forEach(b=>b.setAttribute('aria-pressed',false));floorMeshes.forEach(p=>p.material.emissiveIntensity=0);setVF(vf)}
$('amb').onclick=e=>{const b=e.target.closest('[data-k]');if(b)focusRoom(b.dataset.k)};$('rpB').onclick=whole;
document.querySelectorAll('[data-vf]').forEach(b=>b.onclick=()=>{room=null;st.classList.remove('inroom');setVF(+b.dataset.vf)});
$('cutH').oninput=()=>{$('cutO').textContent=clipH().toFixed(2).replace('.',',')+' m'};
let names=false;$('nm').onclick=()=>{names=!names;$('nm').setAttribute('aria-pressed',names)};
$('zIn').onclick=()=>tween(o,{dist:clamp(o.dist*.75,4,46)},400);$('zOut').onclick=()=>tween(o,{dist:clamp(o.dist*1.3,4,46)},400);$('zTop').onclick=()=>{tween(o,{po:.06,dist:22},700);names=true;$('nm').setAttribute('aria-pressed',true)};
$('cutTg').onclick=()=>{const c=$('cut'),op=!c.classList.contains('open');c.classList.toggle('open',op);$('cutTg').setAttribute('aria-expanded',op)};
const v3=new T.Vector3();let W0=0,H0=0;
function loop(now){if(!document.body.classList.contains('v3d'))return;requestAnimationFrame(loop);
 const w=cv.clientWidth,h=cv.clientHeight;if(w!==W0||h!==H0){W0=w;H0=h;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<700?52:40;cam.updateProjectionMatrix()}
 lift+=(liftT-lift)*.12;floorG[1].position.y=lift;clipP[0].constant=clipH();clipP[1].constant=FH+lift+clipH();
 stepTween(o,now);place(cam,o);updMirrors(vMir,R,S,cam);R.render(S,cam);
 ROOMS.forEach((rm,i)=>{const el=labEls[i],show=names&&rm.G.visible&&(vf!==1||rm.f===1);el.hidden=!show;if(!show)return;const [x0,z0,x1,z1]=rm.c0;v3.set((x0+x1)/2-LEN/2,rm.f*FH+(rm.f?lift:0)+.3,(z0+z1)/2-DW/2).project(cam);el.style.left=(v3.x+1)/2*w+'px';el.style.top=(1-v3.y)/2*h+'px'})}
open3D=(f=fsel)=>{lastFocus=lastFocus||document.activeElement;document.body.classList.add('v3d');if(!built)build();setVF(f);room=null;st.classList.remove('inroom');requestAnimationFrame(loop);$('vX').focus()};
function close3D(){document.body.classList.remove('v3d');labEls.forEach(l=>l.hidden=true);if(lastFocus&&lastFocus.focus)lastFocus.focus();lastFocus=null}
$('vX').onclick=close3D;addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('v3d')&&!lb.open)close3D()});
}
document.querySelectorAll('[data-3d]').forEach(b=>b.addEventListener('click',()=>{lastFocus=b;open3D(b.id==='fp3d'?fsel:0)}));
}
}

/* rodapé: logos dos realizadores (substituem o nome quando o arquivo existe) e botão de voltar ao topo */
document.querySelectorAll('[data-logo]').forEach(el=>{const i=new Image();i.onload=()=>{i.alt=el.textContent;el.textContent='';el.appendChild(i)};i.src=el.dataset.logo});
{const tt=document.getElementById('totop');if(tt){const f=()=>tt.classList.toggle('on',scrollY>innerHeight*.8);addEventListener('scroll',f,{passive:true});f();
 tt.onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});const l=document.querySelector('.hd .logo');if(l)l.focus({preventScroll:true})}}}
