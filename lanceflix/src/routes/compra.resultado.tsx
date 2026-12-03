import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock3, LoaderCircle, LockKeyhole, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeriesHeader } from "@/components/series-header";
import { PaymentTestModeBanner } from "@/components/payment-test-mode-banner";
import { useStudent } from "@/components/student-provider";
import { readCheckoutResult } from "@/lib/payments.functions";
import { configuredPaymentEnvironment } from "@/lib/stripe";

export const Route = createFileRoute("/compra/resultado")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ session_id: typeof search['session_id'] === "string" && /^cs_[a-zA-Z0-9_]{1,240}$/.test(search['session_id']) ? search['session_id'] : undefined }),
  head: () => ({ meta: [
    { title: "Resultado da compra · Lanceflix" }, { name: "description", content: "Confira a confirmação da sua compra e o acesso permanente à série Bastidores do Leilão." },
    { name: "robots", content: "noindex" }, { property: "og:title", content: "Resultado da compra · Lanceflix" },
    { property: "og:description", content: "Confirmação do pagamento e acesso à sua série Lanceflix." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: PurchaseResult,
});

function PurchaseResult() {
  const { session_id: sessionId } = Route.useSearch();
  const student = useStudent();
  const readResult = useServerFn(readCheckoutResult);
  const environment = configuredPaymentEnvironment();
  const result = useQuery({ queryKey: ["checkout-result", student.user?.id, environment, sessionId], enabled: !!student.user && !!environment && !!sessionId,
    queryFn: async () => {
      if (!environment || !sessionId) throw new Error("Compra não encontrada.");
      const response = await readResult({ data: { environment, sessionId } });
      if ("error" in response) throw new Error(response.error);
      return response;
    }, retry: false, refetchInterval: (query) => query.state.data?.status === "pending" ? 3000 : false,
  });
  const status = result.data?.status;
  useEffect(() => { if (status === "paid") void student.access.refetch(); }, [status]);
  const paid = status === "paid";
  const failed = status === "failed" || status === "expired" || status === "refunded" || status === "disputed";
  return <div className="min-h-screen bg-background text-foreground"><SeriesHeader /><PaymentTestModeBanner />
    <main className="mx-auto max-w-xl px-5 py-14 md:py-20">
      {paid ? <CheckCircle2 className="size-12 text-success" /> : failed ? <LockKeyhole className="size-12 text-muted-foreground" /> : result.isFetching ? <LoaderCircle className="size-12 animate-spin text-primary" /> : <Clock3 className="size-12 text-muted-foreground" />}
      <h1 className="mt-6 text-3xl font-bold">{paid ? "Seu acesso está liberado" : failed ? "Acesso não liberado" : "Confirmação da compra"}</h1>
      <p role="status" className="mt-4 text-muted-foreground">
        {!student.user ? "Entre na conta usada para comprar e conferir o pagamento." : !sessionId ? "Não encontramos uma compra neste endereço." : result.error ? result.error.message : paid ? "Pagamento confirmado. Seu acesso à série é permanente." : status === "refunded" || status === "disputed" ? "A compra foi reembolsada ou estornada. Os episódios pagos foram bloqueados." : failed ? "O pagamento não foi concluído. Você pode tentar novamente." : "Aguardando confirmação do pagamento. Os episódios serão liberados assim que a compra for confirmada."}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        {!student.user && <Button size="touch" onClick={() => student.setAccountOpen(true)}>Entrar na minha conta</Button>}
        {paid ? <Button asChild size="touch"><Link to="/serie/bastidores-do-leilao"><Play />Ver episódios</Link></Button> : <Button asChild variant="cinema" size="touch"><Link to="/comprar">Voltar à compra</Link></Button>}
        {result.error && <Button variant="outline" size="touch" onClick={() => void result.refetch()}>Tentar novamente</Button>}
      </div>
    </main>
  </div>;
}