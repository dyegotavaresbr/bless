import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { Check, ChevronLeft, CreditCard, LoaderCircle, LockKeyhole, Play, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeriesHeader } from "@/components/series-header";
import { PaymentTestModeBanner } from "@/components/payment-test-mode-banner";
import { useStudent } from "@/components/student-provider";
import { accessPlan } from "@/lib/access-plan";
import { episodes, seriesTitle } from "@/lib/catalog";
import { createPlanCheckout } from "@/lib/payments.functions";
import { configuredPaymentEnvironment, getStripe, getStripeEnvironment } from "@/lib/stripe";
import advisor from "@/assets/assessora-leiloes.jpg";
import { formatPlanPrice } from "@/lib/catalog-management";
import { publicCatalogOptions } from "@/lib/public-catalog-query";

export const Route = createFileRoute("/comprar")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(publicCatalogOptions),
  head: () => ({ meta: [
    { title: "Acesso permanente · Lanceflix" },
    { name: "description", content: "Compre o acesso permanente à série Bastidores do Leilão em pagamento único. Primeiro episódio gratuito e um dispositivo simultâneo." },
    { property: "og:title", content: "Bastidores do Leilão · Acesso permanente" },
    { property: "og:description", content: "Seis temporadas, pagamento único e acesso permanente aos episódios no Lanceflix." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PurchasePage,
});

function PurchasePage() {
  const student = useStudent();
  const { episodes, journey } = student.content;
  const priceLabel = formatPlanPrice(student.planPrice);
  const checkout = useServerFn(createPlanCheckout);
  const [busy, setBusy] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fetchClientSecret = useCallback(() => Promise.resolve(clientSecret ?? ""), [clientSecret]);
  async function buy() {
    if (!student.user) { student.setAccountOpen(true); return; }
    setBusy(true); setError("");
    try {
      const result = await checkout({ data: { environment: getStripeEnvironment(), returnOrigin: window.location.origin } });
      if ("error" in result) throw new Error(result.error);
      if ("alreadyPurchased" in result) { await student.access.refetch(); return; }
      setClientSecret(result.clientSecret);
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Não foi possível abrir o pagamento."); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen bg-background text-foreground">
    <SeriesHeader /><PaymentTestModeBanner />
    <main className="mx-auto max-w-6xl px-5 pb-14 pt-5 md:px-12">
      <Button asChild variant="ghost" size="touch" className="px-0 text-muted-foreground"><Link to="/serie/bastidores-do-leilao"><ChevronLeft />Voltar à série</Link></Button>
      <section className="grid gap-8 py-6 md:grid-cols-2 md:gap-12">
        <div className="min-w-0">
          <p className="text-xs font-bold text-primary">A SÉRIE COMPLETA</p>
          <h1 className="hero-title mt-3 text-4xl leading-tight md:text-5xl">{seriesTitle}</h1>
          <img src={advisor} alt="Assessora de leilões com documentos em um escritório" width={1536} height={864} className="mt-6 aspect-video w-full rounded-lg object-cover object-top" />
          <p className="mt-5 text-base font-semibold">{journey.length} temporadas · {episodes.length} episódios</p>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-3"><Check className="size-5 shrink-0 text-success" />Acesso permanente, sem mensalidade</li>
            <li className="flex items-center gap-3"><Check className="size-5 shrink-0 text-success" />Episódios liberados após confirmação do pagamento</li>
            <li className="flex items-center gap-3"><ShieldCheck className="size-5 shrink-0" />Um dispositivo assistindo por vez</li>
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">Os vídeos estão em preparação e serão incluídos nesta série à medida que estiverem disponíveis.</p>
          <Button asChild variant="cinema" size="touch" className="mt-6"><Link to="/assistir/$episodeId" params={{ episodeId: accessPlan.freeEpisodeId }}><Play />Primeiro episódio gratuito</Link></Button>
        </div>
        <div className="min-w-0 border-t border-border pt-7 md:border-l md:border-t-0 md:pl-10 md:pt-0">
          {student.hasAccess ? <div className="py-6">
            <Check className="size-10 text-success" /><h2 className="mt-4 text-2xl font-bold">Seu acesso está liberado</h2>
            <p className="mt-3 text-muted-foreground">Acesso permanente à série. Os episódios disponíveis já são seus.</p>
            <Button asChild size="touch" className="mt-6"><Link to="/serie/bastidores-do-leilao"><Play />Ver episódios</Link></Button>
          </div> : <>
            <p className="text-sm font-semibold">Acesso permanente</p>
            <p className="mt-3 text-4xl font-bold">{priceLabel}</p>
            <p className="mt-2 text-sm text-muted-foreground">Pagamento único · Sem renovação</p>
            {clientSecret && student.user ? <div className="mt-6 overflow-hidden rounded-lg bg-card" aria-label="Pagamento seguro"><EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}><EmbeddedCheckout /></EmbeddedCheckoutProvider></div> : <>
              <Button size="touch" className="mt-7 w-full" disabled={busy || !student.ready || (!!student.user && student.access.isPending) || !configuredPaymentEnvironment()} onClick={() => void buy()}>
                {busy ? <LoaderCircle className="animate-spin" /> : <CreditCard />}{busy ? "Abrindo pagamento…" : student.user ? `Comprar acesso · ${priceLabel}` : "Entrar para comprar"}
              </Button>
              <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-3.5" />Pagamento seguro</p>
            </>}
            {error && <p role="alert" className="mt-4 break-words text-sm text-destructive">{error}</p>}
          </>}
        </div>
      </section>
    </main>
  </div>;
}