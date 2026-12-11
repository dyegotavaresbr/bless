{
const brl=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});
const BASE=4997;

const emps=[
 {n:'Village do Conde',l:'Mossoró · Bela Vista',s:'Em obras · MCMV · 2 quartos',img:'village.jpg',t:'Já no ar',c:'ok',d:'Duas torres de 15 andares com o andar clicável, apartamento de 55,64 m² mobiliado em 3D e implantação no satélite real.',a:'https://village.blesstecnologia.com',al:'Ver a página no ar'},
 {n:'Clivaneide Rosário Tower',l:'Mossoró · Nova Betânia',s:'Obras avançadas · 4 suítes · 246,68 m²',img:'clivaneide.jpg',t:'Protótipo pronto',c:'pr',d:'Torre de 25 andares, um apartamento por andar. Cada andar abre a planta em 3D com os ambientes e as perspectivas oficiais.'},
 {n:'Residencial Isadora Brasil',l:'Mossoró · Alto de São Manoel',s:'MCMV · 2 quartos (1 suíte)',img:'isadora.jpg',t:'Nesta proposta',d:'Clube residencial com blocos clicáveis, planta do apartamento em 3D e o lazer em destaque, perto da UFERSA e do IFRN.'},
 {n:'Real Park',l:'Mossoró · Sumaré',s:'Pronto para morar · casas de 2 ou 3 quartos',img:'realpark.jpg',t:'Nesta proposta',d:'Masterplan do condomínio com as casas disponíveis destacadas, tour pelas duas tipologias e ruas do condomínio em 3D.'},
 {n:'Leblon Residencial',l:'Tibau · Centro',s:'Obras iniciadas · duplex com 4 suítes',img:'leblon.jpg',t:'Nesta proposta',d:'Duplex à beira-mar com os dois pavimentos em 3D, a vista para o mar de cada unidade e a localização na orla.'}
];
document.getElementById('emps').innerHTML=emps.map(e=>`<article class="emp"><div class="ph" style="background-image:url(/repav/img/${e.img})"><span class="tag ${e.c||''}">${e.t}</span></div><div class="bd"><h3>${e.n}</h3><small>${e.l} · ${e.s}</small><p>${e.d}</p>${e.a?`<a href="${e.a}">${e.al} →</a>`:''}</div></article>`).join('');

const incl=[
 ['Página inicial com os empreendimentos','Destaques por fase (lançamento, em obras, pronto para morar) com filtros por cidade, bairro e número de quartos.'],
 ['5 páginas 3D interativas','Maquete clicável, andares e plantas em 3D, galeria de perspectivas, lazer e mapa de satélite com o entorno.'],
 ['A REPAV','História desde 1989, obras públicas e comerciais marcantes, mais de 5.000 unidades e as certificações ISO 9001 e PBQP-H.'],
 ['Obras realizadas','Portfólio com Dix Neuf, Sierra Park, Central Park, Maggiore, Splendore, Arizona e os demais.'],
 ['Captação de leads','Botões de WhatsApp e formulários em cada página, com o nome do empreendimento já preenchido na mensagem.'],
 ['Simulador de financiamento','Estimativa de parcela com renda e valor do imóvel, levando a pessoa ao corretor com os dados prontos.'],
 ['Painel para a equipe','A REPAV atualiza status de obra, fotos, preços e destaques sem depender de programador.'],
 ['Google e IAs','Dados estruturados de cada empreendimento, mapa do site, Perfil da Empresa no Google e textos que as IAs conseguem citar.'],
 ['Rápido no celular','Páginas leves, com o 3D carregando em etapas para funcionar bem no 4G.'],
 ['Métricas','Google Analytics e eventos de clique no WhatsApp por empreendimento, para saber de onde vêm os leads.']
];
document.getElementById('incl').innerHTML=incl.map(([t,d])=>`<li><b>${t}</b>${d}</li>`).join('');

const phases=[
 ['Descoberta e conteúdo','Materiais, plantas, textos e identidade',0,1],
 ['Portal','Layout, páginas institucionais e painel',1,4],
 ['Village e Clivaneide','Adaptar as páginas 3D prontas ao portal',2,4],
 ['Isadora, Real Park e Leblon','Modelagem 3D, plantas e lazer',3,8],
 ['Leads e Google','WhatsApp, formulários, métricas e dados estruturados',5,7],
 ['No ar','Aprovação, treinamento e publicação',8,10,1]
];
document.getElementById('scale').innerHTML=Array.from({length:10},(_,i)=>`<span>${i+1}</span>`).join('');
document.getElementById('rows').innerHTML=phases.map(([n,d,a,b,g])=>`<div class="row"><div class="name"><b>${n}</b><span>${d}</span></div><div class="track"><div class="gbar${g?' go':''}" style="left:${a*10}%;width:${(b-a)*10}%">sem. ${a+1}${b-a>1?'–'+b:''}</div></div></div>`).join('');

const bumps=[
 {id:'esp',t:'Espelho de vendas interativo',d:'Unidades disponíveis, reservadas e vendidas pintadas direto na maquete 3D. A equipe atualiza no painel e o cliente vê na hora.',p:797,rec:1},
 {id:'crm',t:'CRM de leads com rodízio de corretores',d:'Cada contato entra com empreendimento e origem, é distribuído entre os corretores no WhatsApp e acompanhado até a venda.',p:597,rec:1},
 {id:'tour',t:'Tour virtual 360°',d:'Passeio em 360° pelo apartamento decorado, gerado a partir do 3D, com os ambientes ligados entre si.',p:397,q:1},
 {id:'ren',t:'Renders fotorrealistas extras',d:'Pacote de 5 imagens novas por empreendimento (fachada, lazer, interiores ou entardecer) para site, redes e material impresso.',p:297,q:1},
 {id:'vid',t:'Vídeo de sobrevoo 3D',d:'Vídeo de 30 a 60 segundos da maquete, em formato horizontal e vertical para Reels e anúncios.',p:347,q:1},
 {id:'cor',t:'Área do corretor',d:'Login para corretores parceiros com tabela de preços, plantas, materiais de divulgação e pedido de reserva.',p:797},
 {id:'obra',t:'Acompanhamento de obra para clientes',d:'Linha do tempo com fotos mensais e percentual por etapa, por empreendimento, para quem já comprou.',p:497},
 {id:'ia',t:'Atendente de IA no WhatsApp',d:'Responde dúvidas sobre os empreendimentos 24 horas e passa o lead pronto ao corretor. O custo da API do WhatsApp é pago à parte.',p:497},
 {id:'man',t:'Hospedagem gerenciada e manutenção',d:'Atualizações, backups, segurança, troca de fotos e textos sob demanda e suporte em horário comercial.',p:147,m:1,rec:1},
 {id:'seo',t:'SEO e GEO local mensal',d:'Dois artigos por mês, monitoramento das buscas por imóvel em Mossoró no Google e nas IAs, e relatório mensal.',p:247,m:1}
];
const qOpt=[1,2,3,4,5].map(n=>`<option value="${n}">${n} empreendimento${n>1?'s':''}</option>`).join('');
document.getElementById('bumps').innerHTML=bumps.map(b=>`<label class="bump" for="b-${b.id}"><input type="checkbox" id="b-${b.id}"><span><b>${b.t}${b.rec?'<span class="rec">recomendado</span>':''}</b><small>${b.d}</small>${b.q?`<select id="q-${b.id}" aria-label="Quantidade de empreendimentos para ${b.t}">${qOpt}</select>`:''}</span><span class="price">+ ${brl(b.p)}${b.m?'/mês':''}${b.q?'<br><small>por empreend.</small>':''}</span></label>`).join('');

const pays=[
 {id:'pix',t:'PIX à vista',d:'5% de desconto na implantação',disc:.05,s:t=>`Pagamento único de ${brl(t)} no aceite.`},
 {id:'tri',t:'40% + 30% + 30%',d:'No aceite, com o portal no ar e na entrega das páginas 3D',disc:0,s:t=>`${brl(Math.round(t*.4))} no aceite, ${brl(Math.round(t*.3))} com o portal no ar e ${brl(t-Math.round(t*.4)-Math.round(t*.3))} na entrega final.`},
 {id:'card',t:'Cartão em até 10x',d:'Parcelas mensais a partir do aceite',disc:0,s:t=>`10 parcelas de ${brl(Math.round(t/10*100)/100)} no cartão.`}
];
document.getElementById('pay').innerHTML=pays.map((p,i)=>`<label for="p-${p.id}"><input type="radio" name="pay" id="p-${p.id}"${i==1?' checked':''}><span><b>${p.t}</b>${p.d}</span></label>`).join('');

const sum=()=>{
 const ch=bumps.filter(b=>document.getElementById('b-'+b.id).checked).map(b=>{const q=b.q?+document.getElementById('q-'+b.id).value:1;return{...b,qq:q,v:b.p*q,lab:b.q?`${b.t} (${q}x)`:b.t}});
 const one=ch.filter(b=>!b.m),mon=ch.filter(b=>b.m);
 const pay=pays.find(p=>document.getElementById('p-'+p.id).checked);
 const sub=BASE+one.reduce((s,b)=>s+b.v,0),disc=Math.round(sub*pay.disc*100)/100,tot=sub-disc;
 document.getElementById('lines').innerHTML=[['Portal + 5 páginas 3D',BASE],...one.map(b=>[b.lab,b.v]),...(disc?[['Desconto PIX (5%)',-disc]]:[])].map(([t,v])=>`<div><span>${t}</span><span>${v<0?'− '+brl(-v):brl(v)}</span></div>`).join('');
 document.getElementById('tot').textContent=brl(tot);
 const m=mon.reduce((s,b)=>s+b.v,0);
 document.getElementById('sched').textContent=pay.s(tot)+(m?` Mais ${brl(m)}/mês de serviços mensais, a partir do mês seguinte à entrega.`:' Sem mensalidade.');
 return{ch,pay,tot,m};
};
const bx=document.getElementById('bumps');
bx.addEventListener('change',e=>{if(e.target.tagName=='SELECT'){const c=document.getElementById('b-'+e.target.id.slice(2));c.checked=true}sum()});
document.getElementById('pay').addEventListener('change',sum);
document.getElementById('copy').addEventListener('click',()=>{
 const{ch,pay,tot,m}=sum();
 const txt=['Proposta Bless × REPAV – escolha',`Portal + 5 páginas 3D: ${brl(BASE)}`,...ch.map(b=>`+ ${b.lab}: ${brl(b.v)}${b.m?'/mês':''}`),`Pagamento: ${pay.t}`,`Total da implantação: ${brl(tot)}`,m?`Mensal: ${brl(m)}/mês`:'Sem mensalidade'].join('\n');
 const el=document.getElementById('copied');
 try{navigator.clipboard.writeText(txt).then(()=>{el.hidden=false},()=>{el.hidden=false;el.textContent='Não foi possível copiar. Use o resumo acima.'})}catch(e){}
});
sum();
}
