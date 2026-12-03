import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, MessageCircle, Play, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SeriesHeader } from "@/components/series-header";
import { journey, mentorship } from "@/lib/catalog";

export const Route = createFileRoute("/mentoria")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Lanceflix Avançado · Mentoria em assessoria de leilões" },
      { name: "description", content: "Mentoria Lanceflix Avançado: acompanhamento próximo para transformar o que você viu em Bastidores do Leilão em prática — análise de imóveis, conta completa e primeiros clientes." },
      { property: "og:title", content: "Lanceflix Avançado · Da série à prática" },
      { property: "og:description", content: "Acompanhamento próximo para atuar em assessoria de leilões com método e transparência." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MentorshipPage,
});

const audience = [
  "Assistiu à série e quer aplicar o método em imóveis reais, com alguém revisando o caminho.",
  "Quer atuar como assessor(a) de leilões, mas ainda não sabe por onde começar a conseguir clientes.",
  "Já investe ou atua no mercado imobiliário e quer analisar leilões com mais segurança.",
  "Prefere decisões fundamentadas em documentos a apostas em descontos chamativos.",
];

const pillars = [
  { season: 1, title: "Posicionamento e contrato", text: "Defina seu serviço, limites de atuação, honorários e um modelo de contrato para revisar com seu advogado." },
  { season: 2, title: "Radar de oportunidades", text: "Monte sua rotina de pesquisa em fontes confiáveis e filtre ofertas pelo perfil de cada cliente." },
  { season: 3, title: "Análise antes do lance", text: "Leia edital e matrícula com um roteiro de verificação e saiba quando envolver um especialista." },
  { season: 4, title: "A conta completa", text: "Aplique a calculadora por trás dos valores a casos reais e defina o lance máximo com segurança." },
  { season: 5, title: "Do lance à posse", text: "Planeje habilitação, disputa, pagamento, registro e desocupação com prazos e reservas realistas." },
  { season: 6, title: "Clientes e reputação", text: "Estruture conversas de diagnóstico, propostas claras e um atendimento que gera indicações." },
];

const steps = [
  { title: "Conversa de diagnóstico", text: "Entendemos seu momento, objetivos e disponibilidade para indicar se a mentoria faz sentido agora." },
  { title: "Plano de ação", text: "Você recebe uma trilha com as temporadas da série e as tarefas práticas de cada etapa." },
  { title: "Casos com acompanhamento", text: "Análises de imóveis reais revisadas com você, do edital à conta completa." },
  { title: "Primeiros atendimentos", text: "Apoio para preparar propostas e conduzir seus primeiros clientes com transparência." },
];

const comparison: [string, boolean, boolean][] = [
  ["As 6 temporadas de Bastidores do Leilão", true, true],
  ["Calculadora por trás dos valores", true, true],
  ["Plano de ação personalizado", false, true],
  ["Revisão de análises de imóveis reais", false, true],
  ["Apoio na proposta aos primeiros clientes", false, true],
  ["Contato direto com a equipe Lanceflix", false, true],
];

const faq = [
  { q: "Preciso ter assistido à série inteira?", a: "Não. Na conversa de diagnóstico indicamos por onde começar. A série funciona como base de estudo durante a mentoria." },
  { q: "A mentoria garante lucro ou clientes?", a: "Não. Leilões envolvem riscos e cada resultado depende do imóvel, do mercado e da sua dedicação. O foco é método, análise e transparência — sem promessas de ganho." },
  { q: "A mentoria substitui um advogado?", a: "Não. Mostramos quando e por que envolver advogado ou corretor. Questões jurídicas de cada caso devem ser validadas por um profissional habilitado." },
  { q: "Como são o valor e as condições?", a: "Valores, formato e próximas turmas são apresentados na conversa pelo WhatsApp, depois que entendemos o seu objetivo." },
  { q: "Já tenho o acesso permanente à série. Isso conta?", a: "Sim — conte na conversa. O acesso à série continua seu e é usado como base da trilha." },
];

function Cta({ className, label = "Quero minha vaga" }: { className?: string; label?: string }) {
  return <Button asChild variant="play" size="touch" className={className}><a href={mentorship.href} target="_blank" rel="noopener noreferrer"><MessageCircle />{label}</a></Button>;
}

function MentorshipPage() {
  return <div className="min-h-screen bg-background pb-24 text-foreground md:pb-0">
    <SeriesHeader />
    <main>
      <section aria-labelledby="mentoria-titulo" className="relative overflow-hidden">
        <img src={mentorship.image} alt="Assessora de leilões segurando documentos em um escritório" width={1536} height={864} className="absolute inset-0 h-full w-full object-cover object-right-top" />
        <div className="hero-side absolute inset-0" /><div className="hero-bottom absolute inset-0" />
        <div className="relative mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end px-5 pb-12 pt-24 md:px-12 md:pb-20">
          <p className="text-xs font-bold tracking-[0.2em] text-live">MENTORIA · ACOMPANHAMENTO PRÓXIMO</p>
          <h1 id="mentoria-titulo" className="mt-3 font-display text-6xl leading-[0.9] md:text-8xl">Lanceflix<br />Avançado</h1>
          <p className="mt-4 max-w-xl text-lg font-semibold md:text-2xl">Da série à prática: sua atuação em leilões com método, revisão e transparência.</p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/85 md:text-base">{mentorship.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Cta className="px-6 md:h-12 md:text-lg" />
            <Button asChild variant="cinema" size="touch" className="md:h-12 md:text-lg"><a href="#programa"><ChevronDown />O que está incluso</a></Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="para-quem" className="mx-auto max-w-7xl px-5 py-14 md:px-12 md:py-20">
        <h2 id="para-quem" className="text-3xl font-bold md:text-4xl">É para você se…</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {audience.map((item) => <li key={item} className="flex gap-3 rounded-lg border border-border bg-card/50 p-5 text-base leading-relaxed"><Check className="mt-1 size-5 shrink-0 text-success" />{item}</li>)}
        </ul>
      </section>

      <section id="programa" aria-labelledby="programa-titulo" className="scroll-mt-24 border-y border-border bg-card/30 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-12">
          <p className="text-xs font-bold tracking-[0.2em] text-primary">O PROGRAMA</p>
          <h2 id="programa-titulo" className="mt-2 text-3xl font-bold md:text-4xl">Seis frentes, uma para cada temporada</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">A série mostra o caminho. Na mentoria, você percorre cada etapa com casos reais e alguém revisando suas decisões.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar) => {
              const season = journey.find((item) => item.seasonNumber === pillar.season);
              return <article key={pillar.title} className="group overflow-hidden rounded-lg border border-border bg-background">
                {season && <div className="relative overflow-hidden"><img src={season.image} alt="" loading="lazy" width={768} height={432} className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="cover-shade absolute inset-0" /><span className="absolute left-3 top-2 rounded-sm bg-primary px-2 py-1 text-[10px] font-bold text-primary-foreground">TEMPORADA {pillar.season}</span></div>}
                <div className="p-5"><h3 className="text-lg font-bold">{pillar.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p></div>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="mx-auto max-w-7xl px-5 py-14 md:px-12 md:py-20">
        <h2 id="como-funciona" className="text-3xl font-bold md:text-4xl">Como funciona</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-4">
          {steps.map((step, index) => <li key={step.title} className="relative">
            <span className="font-display text-7xl leading-none text-transparent [-webkit-text-stroke:2px_var(--primary)]">{index + 1}</span>
            <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
          </li>)}
        </ol>
      </section>

      <section aria-labelledby="comparativo" className="border-y border-border bg-card/30 py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-5 md:px-12">
          <h2 id="comparativo" className="text-center text-3xl font-bold md:text-4xl">Série ou mentoria?</h2>
          <table className="mt-8 w-full overflow-hidden rounded-lg border border-border text-sm md:text-base">
            <thead><tr className="bg-background"><th scope="col" className="p-4 text-left font-semibold text-muted-foreground">Incluso</th><th scope="col" className="p-4 text-center">Bastidores do Leilão</th><th scope="col" className="bg-primary/15 p-4 text-center text-primary">Lanceflix Avançado</th></tr></thead>
            <tbody className="divide-y divide-border">
              {comparison.map(([label, series, advanced]) => <tr key={label}><th scope="row" className="p-4 text-left font-normal">{label}</th>
                <td className="p-4 text-center">{series ? <Check aria-label="Incluso" className="mx-auto size-5 text-success" /> : <X aria-label="Não incluso" className="mx-auto size-5 text-muted-foreground" />}</td>
                <td className="bg-primary/5 p-4 text-center">{advanced ? <Check aria-label="Incluso" className="mx-auto size-5 text-success" /> : <X aria-label="Não incluso" className="mx-auto size-5 text-muted-foreground" />}</td></tr>)}
            </tbody>
          </table>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Cta /><Button asChild variant="cinema" size="touch"><Link to="/assistir/$episodeId" params={{ episodeId: "caminho" }}><Play className="fill-current" />Ver o episódio gratuito</Link></Button></div>
        </div>
      </section>

      <section aria-labelledby="transparencia" className="mx-auto max-w-4xl px-5 py-14 md:px-12">
        <div className="flex gap-4 rounded-lg border border-border bg-card/50 p-6">
          <ShieldCheck className="size-8 shrink-0 text-success" />
          <div><h2 id="transparencia" className="text-xl font-bold">Compromisso com a transparência</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">Não prometemos lucro, descontos garantidos nem clientes. Ensinamos a analisar, calcular e comunicar riscos — e a envolver advogado ou corretor sempre que o caso pedir.</p></div>
        </div>
      </section>

      <section aria-labelledby="faq" className="mx-auto max-w-4xl px-5 pb-14 md:px-12 md:pb-20">
        <h2 id="faq" className="text-3xl font-bold md:text-4xl">Perguntas frequentes</h2>
        <Accordion type="single" collapsible className="mt-6">
          {faq.map((item, index) => <AccordionItem key={item.q} value={`q${index}`}><AccordionTrigger className="text-left text-base md:text-lg">{item.q}</AccordionTrigger><AccordionContent className="text-sm leading-relaxed text-muted-foreground md:text-base">{item.a}</AccordionContent></AccordionItem>)}
        </Accordion>
      </section>

      <section aria-labelledby="cta-final" className="relative overflow-hidden border-t border-border">
        <img src={journey[5]?.image ?? mentorship.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="relative mx-auto max-w-3xl px-5 py-16 text-center md:py-24">
          <h2 id="cta-final" className="font-display text-5xl md:text-7xl">Pronto para o próximo passo?</h2>
          <p className="mx-auto mt-4 max-w-xl text-foreground/85">Conte seu objetivo pelo WhatsApp. Respondemos com o formato, as condições e a próxima turma.</p>
          <Cta className="mt-8 px-8 md:h-12 md:text-lg" label="Falar com a equipe" />
        </div>
      </section>
    </main>
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">
      <p className="min-w-0 flex-1 text-xs leading-snug"><strong className="block text-sm">Lanceflix Avançado</strong>Condições pelo WhatsApp</p>
      <Cta label="Quero minha vaga" className="shrink-0" />
    </div>
    <footer className="mx-auto flex max-w-7xl justify-between gap-4 px-5 py-8 text-xs text-muted-foreground md:px-12"><span>© Lanceflix · Lanceflix Avançado</span><Link to="/" className="inline-flex items-center gap-1 hover:text-foreground">Voltar ao catálogo<ArrowRight className="size-3.5" /></Link></footer>
  </div>;
}
