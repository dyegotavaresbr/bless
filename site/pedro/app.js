{
const brl=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});
const BASE=748.5;
const incl=[
 ['Site profissional no seu domínio','Página inicial com quem você é, o que trata, endereço, horários, mapa e botão de WhatsApp. Rápido e bonito no celular.'],
 ['Página: Labirintite em Mossoró','O que é, sintomas, quando procurar um fisioterapeuta e como funciona o tratamento.'],
 ['Página: Tontura e vertigem','Os tipos de tontura que a reabilitação vestibular trata, em linguagem de paciente.'],
 ['Página: VPPB, a "doença dos cristais"','Explica a tontura ao virar na cama e a manobra de reposição, a busca mais específica do seu nicho.'],
 ['Perguntas frequentes (10)','As dúvidas reais do seu WhatsApp, respondidas em texto curto. É o formato que a IA mais cita.'],
 ['Ficha técnica para robôs','Dados estruturados de fisioterapia: nome, CREFITO, especialidade, endereço, horários e avaliações.'],
 ['Perfil do Google ajustado','Categorias, descrição, serviços, fotos e link para o site, coerentes com o que está no site.'],
 ['Bio do Instagram e links','Bio dizendo especialidade e Mossoró, com link para o site e para agendar.'],
 ['Cadastro em buscadores','Site enviado ao Google e ao Bing, com mapa do site e verificação.'],
 ['Relatório antes e depois','Testamos as perguntas-chave nas IAs na entrega e de novo após 30 dias, e te mostramos o resultado.']
];
document.getElementById('incl').innerHTML=incl.map(([t,d])=>`<li><b>${t}</b>${d}</li>`).join('');

const phases=[['Conteúdo','Entrevista, dúvidas dos pacientes e textos',0,1],['Site e páginas','Layout, 3 páginas de tratamento e FAQ',1,3],['Google e IA','Ficha técnica, Perfil do Google, buscadores',3,4],['No ar','Sua aprovação, publicação e primeiro teste nas IAs',4,5,1]];
document.getElementById('rows').innerHTML=phases.map(([n,d,a,b,g])=>`<div class="row"><div class="name"><b>${n}</b><span>${d}</span></div><div class="track"><div class="gbar${g?' go':''}" style="left:${a/5*100}%;width:${(b-a)/5*100}%"></div></div></div>`).join('');

const bumps=[
 {id:'mes',t:'Acompanhamento GEO mensal',d:'2 novos textos por mês (ex.: tontura em idosos, labirintite e ansiedade), monitoramento do que as IAs respondem e ajustes no Perfil do Google.',p:148.5,m:1,rec:1},
 {id:'ava',t:'Kit de avaliações no Google',d:'QR Code para o consultório e mensagem pronta para pedir avaliação após a alta. Mais avaliações recentes reforçam a recomendação.',p:98.5,rec:1},
 {id:'med',t:'Página para médicos que encaminham',d:'Página para otorrinos, neurologistas e geriatras: o que você avalia, como encaminhar e como recebe o retorno.',p:198.5},
 {id:'age',t:'Agendamento online',d:'O paciente escolhe dia e horário livres pelo site e recebe confirmação, sem depender de você responder na hora.',p:248.5},
 {id:'ia',t:'Atendente de IA no WhatsApp',d:'Responde dúvidas frequentes e pré-agenda fora do horário. O custo da API do WhatsApp é pago à parte.',p:348.5}
];
document.getElementById('bumps').innerHTML=bumps.map(b=>`<label class="bump" for="b-${b.id}"><input type="checkbox" id="b-${b.id}"><span><b>${b.t}${b.rec?'<span class="rec">recomendado</span>':''}</b><small>${b.d}</small></span><span class="price">+ ${brl(b.p)}${b.m?'/mês':''}</span></label>`).join('');

const pays=[
 {id:'pix',t:'PIX à vista',d:'5% de desconto na implantação',disc:.05,s:t=>`Pagamento único de ${brl(t)} no aceite.`},
 {id:'half',t:'50% + 50%',d:'No aceite e com o site no ar',disc:0,s:t=>`${brl(t/2)} no aceite e ${brl(t/2)} na entrega.`},
 {id:'card',t:'Cartão em até 10x',d:'Parcelas mensais a partir do aceite',disc:0,s:t=>`10 parcelas de ${brl(Math.round(t/10*100)/100)} no cartão.`}
];
document.getElementById('pay').innerHTML=pays.map((p,i)=>`<label for="p-${p.id}"><input type="radio" name="pay" id="p-${p.id}"${i==1?' checked':''}><span><b>${p.t}</b>${p.d}</span></label>`).join('');

const sum=()=>{
 const ch=bumps.filter(b=>document.getElementById('b-'+b.id).checked);
 const one=ch.filter(b=>!b.m),mon=ch.filter(b=>b.m);
 const pay=pays.find(p=>document.getElementById('p-'+p.id).checked);
 const sub=BASE+one.reduce((s,b)=>s+b.p,0),disc=Math.round(sub*pay.disc*100)/100,tot=sub-disc;
 document.getElementById('lines').innerHTML=[['Pacote Presença GEO',BASE],...one.map(b=>[b.t,b.p]),...(disc?[['Desconto PIX (5%)',-disc]]:[])].map(([t,v])=>`<div><span>${t}</span><span>${v<0?'− '+brl(-v):brl(v)}</span></div>`).join('');
 document.getElementById('tot').textContent=brl(tot);
 const m=mon.reduce((s,b)=>s+b.p,0);
 document.getElementById('sched').textContent=pay.s(tot)+(m?` Mais ${brl(m)}/mês de acompanhamento, a partir do mês seguinte à entrega.`:' Sem mensalidade.');
 return{ch,pay,tot,m};
};
document.getElementById('bumps').addEventListener('change',sum);
document.getElementById('pay').addEventListener('change',sum);
document.getElementById('copy').addEventListener('click',()=>{
 const{ch,pay,tot,m}=sum();
 const txt=['Proposta Bless × Pedro Oliveira – escolha',`Pacote Presença GEO: ${brl(BASE)}`,...ch.map(b=>`+ ${b.t}: ${brl(b.p)}${b.m?'/mês':''}`),`Pagamento: ${pay.t}`,`Total da implantação: ${brl(tot)}`,m?`Mensal: ${brl(m)}/mês`:'Sem mensalidade'].join('\n');
 const el=document.getElementById('copied');
 try{navigator.clipboard.writeText(txt).then(()=>{el.hidden=false},()=>{el.hidden=false;el.textContent='Não foi possível copiar. Use o resumo acima.'})}catch(e){}
});
sum();
}
