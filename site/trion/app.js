{
document.documentElement.classList.add('js');
const brl=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});
const BASE=10000;
const incl=[
 ['Vitrine de cursos','Página inicial com todos os cursos e página de venda própria para cada um, com preço, carga horária e conteúdo.'],
 ['Compra e matrícula automática','PIX, cartão e boleto pelo Asaas. Pagamento aprovado libera o acesso na hora.'],
 ['Área do aluno','Cursos em módulos e aulas, com progresso e liberação em ordem.'],
 ['Controle de presença nos vídeos','O aluno não consegue pular trechos. O tempo assistido e o IP ficam registrados.'],
 ['Provas com inteligência artificial','A IA gera as questões a partir do material do módulo e o tutor revisa e aprova antes de publicar.'],
 ['Relatório de log em PDF','Todas as aulas e provas com data, hora, nota, tempo e IP, assinado pelo responsável técnico.'],
 ['Certificado digital','Nome, CPF, carga horária, conteúdo programático, instrutores, assinatura digital ICP-Brasil e QR Code.'],
 ['Validação pública','Página que confirma a autenticidade pelo QR Code, incluindo certificados já emitidos.'],
 ['Painel administrativo','Cursos, alunos, instrutores, tentativas extras, reemissão de certificados e relatório mensal.'],
 ['Curso piloto e treinamento','Curso NR-10 SEP montado por nós e treinamento da equipe para cadastrar os demais.']
];
document.getElementById('incl').innerHTML=incl.map(([t,d])=>`<li><b>${t}</b>${d}</li>`).join('');

const phases=[
 ['Fundação','Hospedagem, loja, pagamentos e vitrine',0,2],
 ['Aulas e presença','Player protegido e curso piloto cadastrado',2,4],
 ['Provas com IA','Gerador de questões e regras das provas',4,6],
 ['Log e certificado','PDFs assinados e página de validação',5,7],
 ['Testes completos','Compra, curso, prova e certificado de ponta a ponta',7,8],
 ['Virada','Ajustes, cadastro dos cursos e migração das vendas',8,10,1]
];
document.getElementById('scale').innerHTML=Array.from({length:10},(_,i)=>`<span>${i+1}</span>`).join('');
document.getElementById('rows').innerHTML=phases.map(([n,d,a,b,g])=>`<div class="row"><div class="name"><b>${n}</b><span>${d}</span></div><div class="track"><div class="bar${g?' go':''}" style="left:${a*10}%;width:${(b-a)*10}%">sem. ${a+1}${b-a>1?'–'+b:''}</div></div></div>`).join('');

const bumps=[
 {id:'chk',t:'Checkout próprio de alta conversão',d:'Checkout de uma página com a marca da Trion, order bump e upsell de cursos, cupons e recuperação de carrinho abandonado por e-mail.',p:1800},
 {id:'mat',t:'Geração de materiais por IA',d:'Apostila em PDF, resumo e roteiro de slides de cada módulo, gerados a partir do conteúdo e revisados pelo tutor.',p:2200},
 {id:'vid',t:'Edição de vídeos (pacote de 20 aulas)',d:'Cortes, vinheta de abertura e encerramento com a marca da Trion, tratamento de áudio e legendas.',p:2400},
 {id:'b2b',t:'Área para empresas',d:'A empresa compra vagas para vários funcionários, acompanha o progresso e baixa os certificados da equipe.',p:3500},
 {id:'trs',t:'Provas geradas a partir dos vídeos',d:'Transcrição automática das aulas para a IA criar questões mesmo sem apostila escrita.',p:1200},
 {id:'zap',t:'Avisos por WhatsApp',d:'Boas-vindas, lembrete de aula parada e aviso de certificado disponível. O custo da API do WhatsApp é pago à parte.',p:1500},
 {id:'cad',t:'Cadastro de todos os cursos pela Bless',d:'Montamos módulos, aulas, vídeos e banco de questões de até 10 cursos, em vez de a equipe da Trion cadastrar.',p:1600}
];
document.getElementById('bumps').innerHTML=bumps.map(b=>`<label class="bump" for="b-${b.id}"><input type="checkbox" id="b-${b.id}" value="${b.id}"><span><b>${b.t}</b><small>${b.d}</small></span><span class="price">+ ${brl(b.p)}</span></label>`).join('');

const pays=[
 {id:'pix',t:'PIX à vista',d:'5% de desconto na assinatura',disc:.05,sched:t=>`Pagamento único de ${brl(t)} na assinatura.`},
 {id:'half',t:'50% + 50%',d:'Na assinatura e na entrega do piloto',disc:0,sched:t=>`${brl(t/2)} na assinatura e ${brl(t/2)} na entrega do piloto (semana 8).`},
 {id:'card',t:'Cartão em até 10x sem juros',d:'Parcelas mensais a partir da assinatura',disc:0,sched:t=>`10 parcelas de ${brl(Math.round(t/10*100)/100)} no cartão.`}
];
document.getElementById('pay').innerHTML=pays.map((p,i)=>`<label for="p-${p.id}"><input type="radio" name="pay" id="p-${p.id}" value="${p.id}"${i==1?' checked':''}><span><b>${p.t}</b>${p.d}</span></label>`).join('');

const vol=document.getElementById('vol'),svg=document.getElementById('chart');
const state={extra:0};let drawn=false;
const calc=n=>{const now=200+30*n,nova=300;return{now,nova,save:now-nova}};

const draw=()=>{
 const n=+vol.value,{now,nova,save}=calc(n),I=BASE+state.extra;
 document.getElementById('volOut').textContent=n;
 document.getElementById('cmp').textContent=`Hoje: ${brl(now)}/mês · Nova plataforma: ${brl(nova)}/mês · ${save>0?'Economia: '+brl(save)+'/mês':'Sem economia neste volume'}`;
 const pbm=save>0?I/save:Infinity;
 document.getElementById('pb').textContent=save<=0?'— não compensa neste volume':pbm>36?'mais de 3 anos':(Math.round(pbm*10)/10).toLocaleString('pt-BR')+' meses';
 const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
 const M=24,L=W<520?44:62,R=14,T=16,B=30,pw=W-L-R,ph=H-T-B;
 const ymax=Math.max(I*1.25,save>0?save*M:0,1000);
 const step=[2000,5000,10000,20000,50000,100000].find(s=>ymax/s<=6)||200000;
 const top=Math.ceil(ymax/step)*step;
 const x=m=>L+m/M*pw,y=v=>T+ph-v/top*ph;
 let g='';
 for(let v=0;v<=top;v+=step){g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#26262b"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v>=1000?(v/1000).toLocaleString('pt-BR')+' mil':v}</text>`}
 for(let m=0;m<=M;m+=W<520?6:3)g+=`<text x="${x(m)}" y="${H-8}" text-anchor="middle">${m===0?'mês 0':m}</text>`;
 if(save>0){
  const pts=[];for(let m=0;m<=M;m++)pts.push(`${x(m)},${y(Math.min(save*m,top))}`);
  g+=`<polygon id="area" points="${x(0)},${y(0)} ${pts.join(' ')} ${x(M)},${y(0)}" fill="#2fedbf" fill-opacity=".12"/><polyline id="save" points="${pts.join(' ')}" fill="none" stroke="#2fedbf" stroke-width="3" stroke-linecap="round"/>`;
  const end=save*M;
  g+=`<text x="${W-R}" y="${Math.max(y(Math.min(end,top))-10,T+12)}" text-anchor="end" style="font-weight:700;fill:#2fedbf">${brl(end)} economizados em 2 anos</text>`;
 }
 g+=`<line x1="${L}" x2="${W-R}" y1="${y(I)}" y2="${y(I)}" stroke="#9a86ff" stroke-width="2" stroke-dasharray="6 5"/><text x="${L+6}" y="${y(I)-8}" style="font-weight:700;fill:#b9aaff">Investimento ${brl(I)}</text>`;
 if(pbm<=M){g+=`<circle cx="${x(pbm)}" cy="${y(I)}" r="6" fill="#2fedbf" stroke="#141416" stroke-width="3"/><text x="${Math.min(x(pbm)+10,W-R-90)}" y="${y(I)+20}" style="font-weight:700;fill:#2fedbf">se paga aqui</text>`}
 svg.innerHTML=g;
 const sl=document.getElementById('save');if(sl){const len=Math.ceil(sl.getTotalLength());sl.style.setProperty('--len',len);if(drawn){sl.style.animation='none';sl.style.strokeDashoffset=0;const ar=document.getElementById('area');if(ar){ar.style.animation='none';ar.style.opacity=1}}}
 drawn=true;
};
const chartObs=new ResizeObserver(draw);chartObs.observe(svg);
vol.addEventListener('input',draw);

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tween=(el,to)=>{const from=+el.dataset.v||to;el.dataset.v=to;if(reduce||from===to){el.textContent=brl(to);return}const t0=performance.now();const f=t=>{const k=Math.min((t-t0)/450,1),e=1-(1-k)**3;el.textContent=brl(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(f);else el.textContent=brl(to)};requestAnimationFrame(f)};
const sum=()=>{
 const chosen=bumps.filter(b=>document.getElementById('b-'+b.id).checked);
 state.extra=chosen.reduce((s,b)=>s+b.p,0);
 const pay=pays.find(p=>document.getElementById('p-'+p.id).checked);
 const sub=BASE+state.extra,disc=Math.round(sub*pay.disc*100)/100,tot=sub-disc;
 document.getElementById('lines').innerHTML=[[`Implantação da plataforma`,BASE],...chosen.map(b=>[b.t,b.p]),...(disc?[['Desconto PIX (5%)',-disc]]:[])].map(([t,v])=>`<div><span>${t}</span><span>${v<0?'− '+brl(-v):brl(v)}</span></div>`).join('');
 tween(document.getElementById('tot'),tot);
 document.getElementById('sched').textContent=pay.sched(tot)+' Sem mensalidade e sem taxa por certificado.';
 draw();
 return{chosen,pay,tot};
};
document.getElementById('bumps').addEventListener('change',sum);
document.getElementById('pay').addEventListener('change',sum);
document.getElementById('copy').addEventListener('click',()=>{
 const{chosen,pay,tot}=sum();
 const txt=['Proposta Bless × Trion – escolha','Implantação da plataforma: R$ 10.000',...chosen.map(b=>`+ ${b.t}: ${brl(b.p)}`),`Forma de pagamento: ${pay.t}`,`Total da implantação: ${brl(tot)}`,'Sem mensalidade e sem taxa por certificado'].join('\n');
 const ok=()=>{document.getElementById('copied').hidden=false};
 try{navigator.clipboard.writeText(txt).then(ok,()=>{document.getElementById('copied').hidden=false;document.getElementById('copied').textContent='Não foi possível copiar. Selecione o resumo acima.'})}catch(e){}
});
{const q=document.getElementById('qr');let r='',seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const fp=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7" fill="#14233a"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#14233a"/>`;for(let y=0;y<25;y++)for(let x=0;x<25;x++){const f=(x<8&&y<8)||(x>16&&y<8)||(x<8&&y>16);if(!f&&rnd()>.52)r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#14233a"/>`}q.innerHTML='<rect width="25" height="25" fill="#fff"/>'+r+fp(0,0)+fp(18,0)+fp(0,18)}
sum();
document.querySelectorAll('.row .bar').forEach((b,i)=>b.style.setProperty('--d',(i*.12)+'s'));
document.querySelectorAll('.cols li').forEach((li,i)=>li.style.setProperty('--d',(i*.05)+'s'));
document.querySelectorAll('.gantt,#incl').forEach(e=>e.classList.add('rv-wrap'));
const io='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.12}):null;
document.querySelectorAll('.rv,.gantt,.cols').forEach(e=>io?io.observe(e):e.classList.add('in'));
setTimeout(()=>document.querySelectorAll('.rv,.gantt,.cols').forEach(e=>e.classList.add('in')),4000);
}
