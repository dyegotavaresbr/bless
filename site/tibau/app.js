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
const INT=[['i-sala1','Sala de estar com a parede de pedra e o sofá curvo'],['i-cozinha1','Cozinha integrada ao jantar, com porta de vidro para a garagem'],['i-suite','Suíte do casal'],['i-quarto','Quarto com duas camas de solteiro'],['i-quarto2','Quarto de solteiro com bicama'],['i-varanda','Varanda dos fundos']];
const CHALE=[['p-fachada','Portaria e chalés vistos da rua'],['d-fachada','Fachada com as varandas do superior'],['d-fileira','Fileira de chalés'],['b-garagens','Garagens individualizadas'],['b-fundos','Fundos, com a varanda térrea e o jardim'],['s-fundos','Varandas dos quartos']];
const LAZ=[['p-lazer','Piscina, deck e mesas ao lado dos chalés'],['d-lazer','Piscina e área gourmet'],['b-lazer','Piscina com a ilha, perspectiva'],['d-ilha','A ilha da piscina vista do drone'],['s-piscina','Deck, bar molhado e gourmet'],['b-playground','Playground']];
const SEG=[['p-fachada','Guarita elevada, portões e gradil da rua'],['r-guarita','Guarita elevada com pórtico'],['r-guarita2','Portaria ao entardecer'],['r-portao','Portão de veículos e pedestres'],['b-guarita','Entrada do condomínio, perspectiva do folder'],['r-rua','Muro e fachada da rua']];
const LOC=[['p-local','Tibau Paradise e o centro de Tibau'],['p-praia','A orla de Tibau'],['d-local','Ao lado do Brisa Mall e do Posto Tibau'],['d-mar','O mar visto do condomínio'],['b-falesia','Falésias de Tibau']];
const OBRA=[['d-aerea','As duas fileiras e a piscina'],['d-aerea2','Vista aérea dos chalés'],['d-curva','A rua interna em curva'],['d-ilha','A ilha da piscina']];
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
/* palmeiras */
function palmKit(R){const frondT=ctex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#5d7a2c';g.lineWidth=3;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
 for(let x=6;x<w-4;x+=4){const l=(h/2-2)*Math.sin(Math.PI*Math.min(1,x/w*1.15))+3;g.strokeStyle=['#4f7a2a','#6a8e34','#5a8530'][x%3];g.lineWidth=2;g.beginPath();g.moveTo(x,h/2);g.lineTo(x+8,h/2-l);g.moveTo(x,h/2);g.lineTo(x+8,h/2+l);g.stroke()}},R);
 const frondM=new T.MeshStandardMaterial({map:frondT,transparent:true,alphaTest:.4,side:T.DoubleSide,roughness:.8});
 const frondG=(()=>{const g=new T.PlaneGeometry(3.2,1.1,10,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+1.6;p.setZ(i,-.12*x*x);p.setX(i,x)}g.rotateX(-Math.PI/2);g.computeVertexNormals();return g})();
 const trunkG=new T.CylinderGeometry(.14,.22,1,8),palmT=M(0x8a7a62,{roughness:.95});
 return (S,x,z,h=6.5,y0=0)=>{const t=new T.Mesh(trunkG,palmT);t.scale.y=h;t.position.set(x,y0+h/2,z);t.castShadow=true;S.add(t);
  for(let k=0;k<11;k++){const f=new T.Mesh(frondG,frondM);f.position.set(x,y0+h,z);f.rotation.set(0,k/11*6.283+rnd()*.3,0);f.rotateZ(.25+rnd()*.35);f.castShadow=true;S.add(f)}}}

/* =========================================================
   CAPA: o condomínio, a cidade e o mar
   coordenadas em metros a partir da implantação do folder: x leste, z sul; o mar fica ao norte (-z)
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
const palm=palmKit(R);
const LX0=-42,LX1=42,LZ0=-43,LZ1=42;
/* chão de areia, ruas da cidade, praia e mar */
const groundT=ctex(512,512,(g,w,h)=>{g.fillStyle='#d6c29a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const c=180+rnd()*50|0;g.fillStyle=`rgba(${c},${c-20|0},${c-55|0},.25)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*3,1+rnd()*2)}},R);
groundT.wrapS=groundT.wrapT=T.RepeatWrapping;groundT.repeat.set(120,120);
const ground=new T.Mesh(new T.PlaneGeometry(6000,6000),M(0xffffff,{map:groundT,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.05,0);ground.receiveShadow=true;S.add(ground);
const sea=new T.Mesh(new T.PlaneGeometry(9000,4000),M(0x1f86c2,{roughness:.18,metalness:.1,envMapIntensity:1.2}));sea.rotation.x=-Math.PI/2;sea.position.set(0,.02,-430-2000);S.add(sea);
const beach=new T.Mesh(new T.PlaneGeometry(9000,40),M(0xeedfb8,{roughness:1}));beach.rotation.x=-Math.PI/2;beach.position.set(0,.01,-415);S.add(beach);
const foam=new T.Mesh(new T.PlaneGeometry(9000,5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));foam.rotation.x=-Math.PI/2;foam.position.set(0,.04,-432);S.add(foam);
/* ruas em grade e casas de telhado de barro, como no drone */
const streetM=M(0x9e978b,{roughness:1});const GRID=46;
for(let k=-8;k<=8;k++){const p=k*GRID+GRID/2;add(new T.PlaneGeometry(8,800),streetM,p,.02,-10,false).rotation.x=-Math.PI/2;if(p>-400)add(new T.PlaneGeometry(800,8),streetM,0,.02,p,false).rotation.x=-Math.PI/2}
add(new T.PlaneGeometry(800,9),streetM,0,.025,LZ0-6.5,false).rotation.x=-Math.PI/2;
{const H=[];for(let bx=-8;bx<8;bx++)for(let bz=-9;bz<8;bz++){const x0=bx*GRID+GRID/2+4,z0=bz*GRID+GRID/2+4;
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=x0+3.8+i*7.6,z=z0+9.5+j*19;if(z<-392)continue;
   if(x>LX0-14&&x<LX1+14&&z>LZ0-16&&z<LZ1+14)continue;if(rnd()<.14)continue;H.push([x+rnd()*.6,z,5.5+rnd()*1.5,8+rnd()*4,rnd()<.15?6:3+rnd()*.6])}}
 const n=H.length,wallG=BX(1,1,1),roofG=new T.ConeGeometry(.75,1,4,1);roofG.rotateY(Math.PI/4);
 const iw=new T.InstancedMesh(wallG,M(0xffffff,{roughness:.9}),n),ir=new T.InstancedMesh(roofG,M(0xffffff,{roughness:.85}),n),m4=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();
 const WC=[0xf2ede4,0xf4e6c8,0xe8eef0,0xf1d9c0,0xdfe8d8,0xf6f3ee],RC=[0xb5562e,0xc0663a,0xa84a2a,0x9a5a3a,0xc87a4a];
 H.forEach(([x,z,w,d,h],i)=>{m4.compose(new T.Vector3(x,h/2,z),q,new T.Vector3(w,h,d));iw.setMatrixAt(i,m4);iw.setColorAt(i,c.setHex(WC[i%WC.length]));
  m4.compose(new T.Vector3(x,h+.9,z),q,new T.Vector3(w*1.12,1.8,d*1.12));ir.setMatrixAt(i,m4);ir.setColorAt(i,c.setHex(h>5?0xe9e9e6:RC[(i*7)%RC.length]))});
 iw.receiveShadow=ir.receiveShadow=true;S.add(iw);S.add(ir)}
/* terreno do condomínio: piso de concreto, como no drone */
const LK=12,LW=LX1-LX0,LD=LZ1-LZ0;
const POOL={x:28,z:23,r:7.5},ISL={x:28.6,z:22.2,r:3.1};
const lot=ctex(LW*LK,LD*LK,(g,w,h)=>{const X=x=>(x-LX0)*LK,Z=z=>(z-LZ0)*LK;
 g.fillStyle='#b9b5ad';g.fillRect(0,0,w,h);for(let n=0;n<14000;n++){const c=150+rnd()*60|0;g.fillStyle=`rgba(${c},${c},${c-6},.16)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*4,1+rnd()*2)}
 g.strokeStyle='rgba(90,90,90,.16)';g.lineWidth=1;for(let y=0;y<h;y+=LK*3){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let x=0;x<w;x+=LK*3){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 /* deck de travertino em volta da piscina */
 g.fillStyle='#e3cfa6';g.beginPath();g.arc(X(POOL.x),Z(POOL.z),(POOL.r+3.4)*LK,0,7);g.fill();g.fillRect(X(17),Z(31),19*LK,11*LK);
 g.strokeStyle='rgba(150,120,80,.25)';for(let a=0;a<w;a+=LK*.8){g.beginPath();g.moveTo(a,Z(12));g.lineTo(a,Z(42));g.stroke()}
 /* jardim do playground e gramados */
 g.fillStyle='#6c9a3e';[[24,-8,40,8],[33,-30,41,-10]].forEach(([x0,z0,x1,z1])=>{g.fillRect(X(x0),Z(z0),(x1-x0)*LK,(z1-z0)*LK)});
 g.fillStyle='#d9c69a';g.fillRect(X(27),Z(-5),9*LK,9*LK)},R);
const lotM=new T.Mesh(new T.PlaneGeometry(LW,LD),M(0xffffff,{map:lot,roughness:1}));lotM.rotation.x=-Math.PI/2;lotM.position.set((LX0+LX1)/2,.03,(LZ0+LZ1)/2);lotM.receiveShadow=true;S.add(lotM);
/* muro de blocos */
const blockT=ctex(128,64,(g,w,h)=>{g.fillStyle='#a9a7a1';g.fillRect(0,0,w,h);g.fillStyle='#bdbbb5';for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*16;x<w;x+=32)g.fillRect(x+1,y+1,30,14)},R);blockT.wrapS=blockT.wrapT=T.RepeatWrapping;
const GATE=[-36,-26];
/* na rua, gradil preto sobre mureta, como na perspectiva da portaria */
{const gT=ctex(64,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#16181a';for(let x=2;x<w;x+=10)g.fillRect(x,0,3,h);g.fillRect(0,0,w,6);g.fillRect(0,h-8,w,8)},R);
 [[LX0,GATE[0]],[GATE[1],LX1]].forEach(([a,c])=>{const L=c-a,t=gT.clone();t.needsUpdate=true;t.wrapS=T.RepeatWrapping;t.repeat.set(L/.6,1);
  add(BX(L,.5,.25),M(0xe8e4dc,{roughness:.9}),(a+c)/2,.25,LZ0);add(new T.PlaneGeometry(L,1.9),new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,side:T.DoubleSide,roughness:.5,metalness:.4}),(a+c)/2,1.45,LZ0,false)})}
[[LX1,LZ0,LX1,LZ1],[LX0,LZ1,LX1,LZ1],[LX0,LZ0,LX0,LZ1]].forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),t=blockT.clone();t.needsUpdate=true;t.repeat.set(L/2.4,1);
 const m=add(BX(L,2.4,.2),M(0xffffff,{map:t,roughness:.95}),(a+c)/2,1.2,(b+d)/2);m.rotation.y=-Math.atan2(d-b,c-a)});
/* materiais dos chalés */
const white=M(0xf6f4ef,{roughness:.6}),slab=M(0xfbfaf7,{roughness:.5}),dark=M(0x2a2e33,{roughness:.6});
const glass=M(0x3d5566,{roughness:.08,metalness:.4,emissive:0xffc27a,emissiveIntensity:0,envMapIntensity:1.4});
const rail=M(0xd8dcde,{roughness:.35,metalness:.6}),grass=M(0x5f8f36,{roughness:1}),cobo=M(0xeeeae2,{roughness:.8});
const railTex=ctex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(225,228,230,1)';g.fillRect(0,0,w,5);for(let y=18;y<64;y+=16)g.fillRect(0,y,w,3);g.fillRect(0,0,4,h);g.fillRect(w-4,0,4,h)},R);
const railM=new T.MeshStandardMaterial({map:railTex,transparent:true,alphaTest:.3,side:T.DoubleSide,metalness:.5,roughness:.35});
/* fileiras: borda das garagens medida na implantação do folder */
const ROWS=[[[-4.8,-32.8],[-10.4,-25.6],[-17.6,-17.6],[-24,-8],[-28.8,1.6],[-30.4,11.2],[-31.2,20.8],[-31.7,27.2]],
 [[19.2,-34.4],[19.2,-24],[16,-13.6],[8,-6.4],[0,0],[-3.2,9.6],[-3.7,19.2],[-3.2,32]]].map(P=>new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'));
const UW=5.4,UNITS=[];
const gU={body:BX(1,1,1)};
function chalet(u,pos,ang){const G=new T.Group();G.position.copy(pos);G.rotation.y=ang;S.add(G);
 const wm=white.clone(),parts=[];const P=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;m.userData.u=u;G.add(m);parts.push(m);return m};
 const W=UW-.05,B=gU.body,Z=z=>z-2.6;
 /* volumes pela planta da apresentação: x = profundidade a partir da frente da garagem, z da planta centrado */
 const bx=(x0,z0,x1,z1,y0,h,m=wm)=>P(B,m,(x0+x1)/2,y0+h/2,Z((z0+z1)/2),x1-x0,h,z1-z0);
 /* térreo: serviço e lavabo junto à garagem, corpo da casa até a varanda, caixa da escada */
 bx(3.45,0,5.33,2.75,0,2.9);bx(4.57,0,11.3,DW,0,2.9);bx(11.3,3.3,12.65,DW,0,2.9);
 /* superior: quartos sobre a garagem, com o recorte da varanda lateral */
 bx(0,1.4,12.7,DW,2.9,3.1);bx(3.45,0,12.7,1.4,2.9,3.1);bx(10,3.4,12.65,DW,6,1.4);
 P(B,slab,6.35,6.05,Z(2.6),12.9,.1,W+.04);
 /* lajes das varandas, guarda-corpos e muro de divisa da garagem */
 bx(1.45,0,3.45,1.4,2.86,.14,slab);bx(12.7,0,14.3,3.2,2.86,.14,slab);bx(11.3,0,14.3,3.3,0,.1,slab);bx(4.57,5.12,4.62,5.2,0,.01);
 const r1=P(new T.PlaneGeometry(2,1.05),railM,2.45,3.5,Z(.02),1,1,1);
 const r2=P(new T.PlaneGeometry(3.2,1.05),railM,14.28,3.5,Z(1.6),1,1,1);r2.rotation.y=Math.PI/2;
 P(B,cobo,4.6,1.45,Z(3.7),.08,2.6,1.6);
 /* esquadrias: janela do quarto da frente, porta de vidro da garagem, portas dos fundos */
 P(B,glass,-.02,4.5,Z(3.3),.06,1.3,2.8);P(B,glass,4.55,1.1,Z(3.7),.06,2.1,1.6);P(B,glass,11.28,1.1,Z(1.65),.06,2.1,1.7);P(B,glass,12.72,4.0,Z(1.55),.06,2.1,1.7);P(B,glass,12.67,4.6,Z(4.2),.06,1,1.2);P(B,glass,3.43,4.0,Z(.97),.06,2.1,.8);
 const gr=new T.Mesh(new T.PlaneGeometry(2.6,W),grass);gr.rotation.x=-Math.PI/2;gr.position.set(15.6,.06,0);gr.receiveShadow=true;G.add(gr);
 UNITS.push({G,wm,parts,c:G.localToWorld(new T.Vector3(7,3,0)),front:G.localToWorld(new T.Vector3(-1,2,0))})}
ROWS.forEach((C,ri)=>{const L=C.getLength();for(let i=0;i<11;i++){const t=(L/2+(i-5)*UW)/L,p=C.getPointAt(t),tg=C.getTangentAt(t);
 const bx=tg.z,bz=-tg.x,ang=Math.atan2(-bz,bx);chalet(ri*11+i,p,ang)}});
UNITS.forEach(U=>U.G.updateMatrixWorld());UNITS.forEach(U=>{U.c=U.G.localToWorld(new T.Vector3(7,3,0));U.front=U.G.localToWorld(new T.Vector3(-1.5,2,0))});
const pickable=UNITS.flatMap(U=>U.parts);
/* piscina redonda com a ilha em meia-lua, prainha e bar molhado */
const water=M(0x1a8fd0,{roughness:.05,emissive:0x07344f,emissiveIntensity:.35,envMapIntensity:1.3});
{const ring=new T.Shape();ring.absarc(0,0,POOL.r,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(ISL.x-POOL.x,-(ISL.z-POOL.z),ISL.r,0,Math.PI*2,true);ring.holes.push(hole);
 const wg=new T.ShapeGeometry(ring,48);wg.rotateX(-Math.PI/2);add(wg,water,POOL.x,.08,POOL.z,false);
 const rim=new T.RingGeometry(POOL.r,POOL.r+.4,64);rim.rotateX(-Math.PI/2);add(rim,slab,POOL.x,.1,POOL.z,false);
 add(new T.CylinderGeometry(ISL.r+.2,ISL.r+.2,.45,48),slab,ISL.x,.22,ISL.z);add(new T.CylinderGeometry(ISL.r,ISL.r,.47,48),grass,ISL.x,.24,ISL.z,false);
 palm(S,ISL.x-.8,ISL.z+.4,6.8,.45);palm(S,ISL.x+.9,ISL.z-.6,5.6,.45);palm(S,ISL.x+.2,ISL.z+1.1,4.6,.45);
 for(let a=0;a<5;a++){const an=-1.9+a*.28;add(new T.CylinderGeometry(.22,.22,.6,12),slab,POOL.x+Math.cos(an)*(POOL.r-.9),.38,POOL.z+Math.sin(an)*(POOL.r-.9))}
 /* espreguiçadeiras e guarda-sóis no deck */
 const lona=M(0xf2a53a,{roughness:.8,side:T.DoubleSide}),cush=M(0x8cc6e0,{roughness:.8}),wood=M(0xb98a56,{roughness:.6});
 for(let a=0;a<6;a++){const an=.4+a*.32,x=POOL.x+Math.cos(an)*(POOL.r+1.8),z=POOL.z+Math.sin(an)*(POOL.r+1.8),g=new T.Group();g.position.set(x,0,z);g.rotation.y=-an;S.add(g);
  add(BX(.7,.25,1.9),wood,0,.2,0,true,g);add(BX(.62,.08,1.4),cush,0,.36,.2,true,g)}
 [[19,16],[18.6,28],[36.6,16]].forEach(([x,z])=>{add(new T.CylinderGeometry(.04,.04,2.4,6),white,x,1.2,z);add(new T.ConeGeometry(1.5,.45,8,1,true),lona,x,2.5,z)})}
/* área gourmet coberta com churrasqueira e forno de pizza */
{const x0=18,x1=36,z0=34.5,z1=41.6;add(BX(x1-x0,.25,z1-z0),slab,(x0+x1)/2,3.3,(z0+z1)/2);add(BX(x1-x0,3.3,.25),white,(x0+x1)/2,1.65,z1-.12);
 [x0+.3,x0+6,x0+12,x1-.3].forEach(x=>add(BX(.4,3.3,.4),white,x,1.65,z0+.3));add(BX(.25,3.3,z1-z0),white,x0+.12,1.65,(z0+z1)/2);
 add(BX(5.5,3.3,4),white,x1-2.9,1.65,z1-2.1);add(BX(2.4,1,.8),M(0x7a5a44),x0+3,.5,z1-.6);add(BX(.9,2.2,.7),M(0x9a6a4a),x0+3,1.6,z1-.6);
 add(new T.SphereGeometry(.85,16,10,0,Math.PI*2,0,Math.PI/2),M(0xb9703a),x0+6.4,1,z1-.9);add(BX(2,1,1.4),M(0x8a5a3a),x0+6.4,.5,z1-.9);
 const tbl=M(0xb98a56,{roughness:.6});[[x0+9.5,37],[x0+12.5,37],[x0+9.5,39.6]].forEach(([x,z])=>{add(new T.CylinderGeometry(.55,.55,.05,16),tbl,x,.78,z);add(new T.CylinderGeometry(.05,.05,.75,6),dark,x,.4,z);
  for(let a=0;a<4;a++){const an=a*1.5708+.4;add(BX(.42,.45,.42),tbl,x+Math.cos(an)*.85,.25,z+Math.sin(an)*.85)}})}
/* playground de madeira */
{const wd=M(0xb98a56,{roughness:.7}),rf=M(0xc0663a),cx=31.5,cz=-.5;
 [[cx-1.6,cz],[cx+1.6,cz]].forEach(([x,z],k)=>{for(const [a,b] of [[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])add(BX(.12,2.6,.12),wd,x+a,1.3,z+b);add(BX(1.6,.1,1.6),wd,x,1.4,z);const rr=add(new T.ConeGeometry(1.25,.9,4),k?M(0x3a8fd0):rf,x,3.05,z);rr.rotation.y=Math.PI/4});
 add(BX(1.6,.08,.6),wd,cx,1.4,cz);const sl=add(BX(.6,.06,2.6),M(0x3aa0d8,{roughness:.4}),cx+1.6,.8,cz+2.1);sl.rotation.x=-.55;
 add(BX(3,.1,.1),wd,cx-1.6,2.4,cz+2.4);[[-3,2.4],[-.2,2.4]].forEach(([a,b])=>add(BX(.1,2.4,.1),wd,cx+a+1.4,1.2,cz+b))}
/* guarita elevada com pórtico, como no vídeo: torre ocre, marquise branca, portões de lâminas pretas */
{const ocre=M(0xc79a5e,{roughness:.85}),stone=M(0x55524d,{roughness:.95}),gx=GATE[1]+.4;
 add(BX(4,3,4.4),ocre,gx+2,1.5,LZ0+2.3);add(BX(3,9,3),ocre,gx+1.9,4.5+0,LZ0+2.1);add(BX(1.2,3.2,4.4),stone,gx+4.4,1.6,LZ0+2.3);
 add(BX(GATE[1]-GATE[0]+4.5,.35,4.2),slab,(GATE[0]+GATE[1])/2+2,3.6,LZ0+1.6);add(BX(.5,3.6,.5),slab,GATE[0]+.3,1.8,LZ0+3.2);
 add(BX(1,.7,.06),glass,gx+1.9,7.4,LZ0+.58);add(BX(1,.9,.06),glass,gx+2,1.8,LZ0+.08);
 const slat=M(0x1d1f22,{roughness:.5,metalness:.3});for(let x=GATE[0]+.2;x<GATE[1]-.1;x+=.22)add(BX(.06,2.2,.08),slat,x,1.15,LZ0-.05);add(BX(GATE[1]-GATE[0],.1,.1),slat,(GATE[0]+GATE[1])/2,2.3,LZ0-.05)}
/* palmeiras */
for(let i=0;i<7;i++)palm(S,LX0+2+rnd(),-34+i*9.5,6+rnd()*2.5);
[[-39,-38],[-30,-37.5],[22,-40],[30,-38],[38,-39],[38,-26],[36,-18],[38,-12],[25,6],[38,5],[39,12],[17,13],[38,30],[16,31],[12,-30],[6,-14],[-12,6],[-14,20],[-12,34],[2,38],[-20,38],[-36,38],[39,38]].forEach(([x,z])=>palm(S,x+rnd(),z+rnd(),5.5+rnd()*3));
for(let x=-140;x<=140;x+=11){if(x>LX0-6&&x<LX1+6)palm(S,x+rnd()*2,LZ0-12,5+rnd()*3)}
/* carros nas garagens */
{const cc=[0xd8d8d8,0x2b2b2b,0x8a1c1c,0x3a5a8a,0xf1f1f1,0xd9b020,0xb7b9bb],gB=BX(4.2,.62,1.78),gC=BX(2.1,.52,1.58),gW=new T.CylinderGeometry(.33,.33,.24,14),glassC=M(0x1d2a33,{roughness:.08,metalness:.5}),tyre=M(0x161616);gW.rotateX(Math.PI/2);
 UNITS.forEach((U,i)=>{if(rnd()>.6)return;const pm=new T.MeshPhysicalMaterial({color:cc[i%cc.length],roughness:.28,metalness:.55,clearcoat:1});const g=new T.Group();g.position.set(2.6,0,-.2);U.G.add(g);
  const m=(geo,mat,a,b,c)=>{const o=new T.Mesh(geo,mat);o.position.set(a,b,c);o.castShadow=true;g.add(o)};m(gB,pm,0,.6,0);m(gC,glassC,.2,1.16,0);[[-1.35,-.82],[-1.35,.82],[1.35,-.82],[1.35,.82]].forEach(([a,c])=>m(gW,tyre,a,.33,c))})}

/* hotspots */
const HS=[['Guarita elevada com pórtico',[GATE[1]+2,10,LZ0+2],'guarita'],['Piscina adulto e infantil',[POOL.x-4,1,POOL.z+3],'lazer'],['Ilha com palmeiras',[ISL.x,7.5,ISL.z],'lazer'],['Bar molhado',[POOL.x-3,1.2,POOL.z-6.5],'lazer'],['Área gourmet com churrasqueira e forno de pizza',[24,4,38],'lazer'],['Playground',[31.5,3.6,-.5],'lazer'],['Jardim com paisagismo',[37,1,-20],'chales'],['Bloco A',[-26,9,-6],'chales'],['Bloco B',[10,9,-1],'chales']];
const hss=$('hss');hss.innerHTML=HS.map(([n],i)=>`<button class="hs" data-h="${i}" aria-label="${n}"><span class="hn">${n}</span></button>`).join('');
const hsEls=[...hss.children],hsV=HS.map(([,p])=>new T.Vector3(...p));

/* câmera e vistas */
const o=orbit({az:1.15,po:.98,dist:175,tgt:new T.Vector3(0,0,-2)});o.idle=0;
const VIEWS={geral:{az:1.15,po:.98,dist:175,tgt:new T.Vector3(0,0,-2)},chales:{az:2.75,po:.95,dist:95,tgt:new T.Vector3(-8,2,-2)},lazer:{az:.85,po:1.02,dist:52,tgt:new T.Vector3(27,0,28)},guarita:{az:-1.75,po:1.22,dist:38,tgt:new T.Vector3(-31,3,-42)},mar:{az:1.57,po:1.33,dist:120,tgt:new T.Vector3(0,12,-80)}};
const vt=[...document.querySelectorAll('#vtabs [role=tab]')];
function setView(k){const v=VIEWS[k];tween(o,{az:v.az,po:v.po,dist:v.dist,tgt:v.tgt.clone()},1400);vt.forEach(b=>b.setAttribute('aria-selected',b.dataset.v===k));o.idle=-4}
vt.forEach((b,i)=>{b.onclick=()=>setView(b.dataset.v);b.onkeydown=e=>{const j=e.key==='ArrowRight'?(i+1)%vt.length:e.key==='ArrowLeft'?(i+vt.length-1)%vt.length:-1;if(j>=0){e.preventDefault();vt[j].focus();setView(vt[j].dataset.v)}}});
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{scrollTo({top:0,behavior:RM?'auto':'smooth'});hero.classList.add('ui');setView(b.dataset.goto)});
hss.onclick=e=>{const b=e.target.closest('.hs');if(!b)return;const was=b.classList.contains('open');hsEls.forEach(x=>x.classList.remove('open'));if(!was){b.classList.add('open');const k=HS[+b.dataset.h][2];if(k==='lazer'||k==='guarita'){const p=hsV[+b.dataset.h];tween(o,{tgt:new T.Vector3(p.x,0,p.z),dist:Math.min(o.dist,k==='guarita'?40:46)},1000);o.idle=-4}}};
$('hzi').onclick=()=>{tween(o,{dist:clamp(o.dist*.72,22,420)},500)};$('hzo').onclick=()=>{tween(o,{dist:clamp(o.dist*1.35,22,420)},500)};

/* dia e pôr do sol */
let dusk=0;
function tod(d){dusk=d;hero.classList.toggle('dusk',!!d);document.querySelectorAll('[data-tod]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.tod==='dusk')===!!d));
 sun.color.setHex(d?0xffa65e:0xfff1dc);sun.intensity=d?1.05:1.7;sun.position.set(d?-120:70,d?45:130,d?-40:60);sun.target.position.set(0,0,0);
 hemi.intensity=d?.4:.7;hemi.color.setHex(d?0xffc0a0:0xd6ecff);S.fog.color.setHex(d?0xe8a07a:0xcfe6f2);glass.emissiveIntensity=d?1.1:0;water.emissiveIntensity=d?.7:.35;R.toneMappingExposure=d?.9:.92}
document.querySelectorAll('[data-tod]').forEach(b=>b.onclick=()=>tod(b.dataset.tod==='dusk'?1:0));tod(0);

/* seleção e destaque */
let hov=-1;const tip=$('tip');
function paint(){UNITS.forEach((U,i)=>{const on=i===usel&&hero.classList.contains('fpon'),h=i===hov;U.wm.emissive.setHex(on?0xf4a11d:h?0xf4c46a:0);U.wm.emissiveIntensity=on?.55:h?.35:0})}
onSel=u=>{paint();if(u<0){tween(o,{dist:Math.max(o.dist,120)},900);return}const U=UNITS[u];
 const a=Math.atan2(U.front.z-U.c.z,U.front.x-U.c.x);tween(o,{tgt:U.c.clone().setY(2),dist:34,po:1.08,az:a+.35},1100);o.idle=-6};
onFloor=()=>{};
const ray=new T.Raycaster(),mv=new T.Vector2();
function hit(e){const b=cv.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,cam);const h=ray.intersectObjects(pickable,false)[0];return h?h.object.userData.u:-1}
controls(cv,o,{min:22,max:420,poMin:.25,poMax:1.42,box:160,touchPage:true},e=>{const u=hit(e);if(u>=0){lastFocus=cv;openFP(u)}},
 e=>{if(e.pointerType!=='mouse')return;const u=hit(e);if(u!==hov){hov=u;paint();cv.classList.toggle('hov',u>=0)}
  if(u>=0){tip.innerHTML=`<b>Chalé ${pad(u+1)}</b><span>Bloco ${rowOf(u)} · 111 m² · ${etapa(u)}</span>`;const b=cv.getBoundingClientRect();tip.style.left=e.clientX-b.left+'px';tip.style.top=e.clientY-b.top+'px';tip.style.opacity=1}else tip.style.opacity=0});
cv.addEventListener('pointerleave',()=>{hov=-1;paint();tip.style.opacity=0});
cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')o.az-=.1;if(e.key==='ArrowRight')o.az+=.1;if(e.key==='ArrowUp')o.dist=clamp(o.dist*.9,22,420);if(e.key==='ArrowDown')o.dist=clamp(o.dist*1.1,22,420);if(e.key==='Enter')openFP(usel)});

/* laço */
let W0=0,H0=0,vis=true,need=1;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);
const v3=new T.Vector3();let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!vis||document.body.classList.contains('v3d'))return;
 const w=cv.clientWidth,h=cv.clientHeight;if(w!==W0||h!==H0){W0=w;H0=h;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<700?48:34;cam.updateProjectionMatrix()}
 if(!stepTween(o,now)){o.idle+=dt;if(!RM&&o.idle>3&&!hero.classList.contains('fpon'))o.az+=dt*.035}
 place(cam,o);sun.target.position.copy(o.tgt).setY(0);sun.position.copy(o.tgt).add(dusk?new T.Vector3(-120,45,-40):new T.Vector3(70,130,60));
 R.render(S,cam);
 hsEls.forEach((el,i)=>{v3.copy(hsV[i]).project(cam);const vis_=v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05;el.style.display=vis_?'':'none';if(vis_){el.style.left=(v3.x+1)/2*w+'px';el.style.top=(1-v3.y)/2*h+'px'}})}
requestAnimationFrame(frame);$('hload').remove();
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
 {k:'jantar',f:0,n:'Jantar',rs:[[5.33,0,8.7,2.75],[7.7,2.75,8.7,5.2]],c:0xeadcc2,d:'Mesa para seis no meio da casa, entre a cozinha e a sala.',img:[['i-cozinha1','Jantar ao lado da cozinha']]},
 {k:'estar',f:0,n:'Sala de estar',rs:[[8.7,0,11.3,3.3],[8.7,3.3,9.5,5.2]],c:0xeadcc2,d:'Sala com parede de pedra para a TV, aberta para a varanda por uma porta de vidro de correr.',img:[['i-sala1','Sala de estar com o sofá curvo']]},
 {k:'escada',f:0,n:'Escada e adega',rs:[[9.5,3.3,12.65,5.2]],c:0xd9c9aa,d:'Escada em U ao lado da sala. Embaixo do segundo lance fica o nicho da adega, virado para a sala.'},
 {k:'varanda',f:0,n:'Varanda térrea',rs:[[11.3,0,14.3,3.3]],c:0xdccdb2,d:'Varanda dos fundos, com mesa e poltronas, aberta para o jardim.',img:[['i-varanda','Varanda dos fundos'],['b-fundos','Fundos com a varanda e o jardim']]},
 /* superior */
 {k:'quarto2',f:1,n:'Quarto 2',rs:[[0,1.45,3.55,5.2]],c:0xe5d9c3,d:'Quarto da frente, sobre a garagem, com duas camas de solteiro, armário e porta para a varanda.',img:[['i-quarto2','Quarto de solteiro']]},
 {k:'varq2',f:1,n:'Varanda do quarto 2',rs:[[1.45,0,3.45,1.35]],c:0xdccdb2,d:'Varanda lateral do quarto da frente.'},
 {k:'quarto3',f:1,n:'Quarto 3',rs:[[3.55,0,6.55,4.04]],c:0xe5d9c3,d:'Quarto do meio, com duas camas de solteiro e armário.',img:[['i-quarto','Quarto com duas camas']]},
 {k:'bsoc',f:1,n:'Banheiro social',rs:[[6.55,1.95,8.6,4.04]],c:0xe7e3dc,d:'Banheiro do corredor, para os dois quartos.'},
 {k:'bsui',f:1,n:'Banheiro da suíte',rs:[[6.55,0,8.6,1.95]],c:0xe7e3dc,d:'Banheiro privativo da suíte.'},
 {k:'suite',f:1,n:'Suíte',rs:[[8.6,0,12.7,3.2]],c:0xe5d9c3,d:'Suíte do casal nos fundos, com cama de casal, painel de TV, closet, banheiro e varanda para o jardim.',img:[['i-suite','Suíte do casal']]},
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
const st=$('stage'),cv=$('ag');let R=null,S,cam,o,built=false,floorG=[],floorMeshes=[],clipP=[],labsEl=$('labs'),labEls=[],vf=0,lift=0,liftT=0,room=null;
const clipH=()=>+$('cutH').value;
function build(){R=mkR(cv);R.localClippingEnabled=true;S=new T.Scene();S.environment=env(R);cam=new T.PerspectiveCamera(40,1,.1,500);
 S.add(new T.HemisphereLight(0xffffff,0xc9b69a,.65));const d=new T.DirectionalLight(0xfff4e6,1.3);d.position.set(10,18,8);d.castShadow=true;d.shadow.mapSize.set(2048,2048);{const c=d.shadow.camera;c.left=-12;c.right=12;c.top=12;c.bottom=-12;c.updateProjectionMatrix()}S.add(d);
 const base=new T.Mesh(new T.CircleGeometry(16,64),M(0x7aa05a,{roughness:1}));base.rotation.x=-Math.PI/2;base.position.y=-.03;base.receiveShadow=true;S.add(base);
 const H=new T.Group();H.position.set(-LEN/2,0,-DW/2);S.add(H);
 [0,1].forEach(f=>{const G=new T.Group();H.add(G);floorG.push(G);const P=new T.Plane(new T.Vector3(0,-1,0),f*FH+1.5);clipP.push(P);
  const wallM=M(0xf7f3ec,{roughness:.8,clippingPlanes:[P],clipShadows:true,side:T.DoubleSide}),capM=M(0x0f3550,{roughness:.6});
  const glassM=new T.MeshPhysicalMaterial({color:0xbfe3f2,roughness:.05,transparent:true,opacity:.28,clippingPlanes:[P]});
  const y0=f*FH,box=(x0,z0,x1,z1,h,mat,yb=0,cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(Math.max(.15,x1-x0),h,Math.max(.15,z1-z0)),mat);m.position.set((x0+x1)/2,y0+yb+h/2,(z0+z1)/2);m.castShadow=cast;m.receiveShadow=true;G.add(m);return m};
  /* laje e pisos dos ambientes */
  if(f===1){const sl=M(0xe9e4da);[[0,1.35,9.5,DW],[1.45,0,9.5,1.35],[9.5,0,12.7,3.2],[12.7,0,14.3,3.2]].forEach(([a,b,c,d])=>box(a,b,c,d,.18,sl,-.2))}
  ROOMS.filter(R_=>R_.f===f).forEach(rm=>{const ft=ctex(128,128,(g,w,h)=>{g.fillStyle='#'+rm.c.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.08)';for(let i=0;i<=w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},R);
   ft.wrapS=ft.wrapT=T.RepeatWrapping;const mat=M(0xffffff,{map:ft,roughness:.5,emissive:0xf4a11d,emissiveIntensity:0});rm.G=G;
   rm.rs.forEach(([x0,z0,x1,z1])=>{const t=ft.clone();t.needsUpdate=true;t.repeat.set((x1-x0)/1.2,(z1-z0)/1.2);const pl=new T.Mesh(new T.PlaneGeometry(x1-x0-.02,z1-z0-.02),mat.clone());pl.material.map=t;pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,y0+.02,(z0+z1)/2);pl.receiveShadow=true;pl.userData.rm=rm;G.add(pl);floorMeshes.push(pl)})});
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
 built=true;$('aload').remove();requestAnimationFrame(loop)}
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
 stepTween(o,now);place(cam,o);R.render(S,cam);
 ROOMS.forEach((rm,i)=>{const el=labEls[i],show=names&&rm.G.visible&&(vf!==1||rm.f===1);el.hidden=!show;if(!show)return;const [x0,z0,x1,z1]=rm.c0;v3.set((x0+x1)/2-LEN/2,rm.f*FH+(rm.f?lift:0)+.3,(z0+z1)/2-DW/2).project(cam);el.style.left=(v3.x+1)/2*w+'px';el.style.top=(1-v3.y)/2*h+'px'})}
open3D=(f=fsel)=>{lastFocus=lastFocus||document.activeElement;document.body.classList.add('v3d');if(!built)build();setVF(f);room=null;st.classList.remove('inroom');requestAnimationFrame(loop);$('vX').focus()};
function close3D(){document.body.classList.remove('v3d');labEls.forEach(l=>l.hidden=true);if(lastFocus&&lastFocus.focus)lastFocus.focus();lastFocus=null}
$('vX').onclick=close3D;addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('v3d')&&!lb.open)close3D()});
}
document.querySelectorAll('[data-3d]').forEach(b=>b.addEventListener('click',()=>{lastFocus=b;open3D(b.id==='fp3d'?fsel:0)}));
}
}
