import { createFileRoute, redirect, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LanceflixLogo } from '@/components/lanceflix-logo';
import { useStudent } from '@/components/student-provider';

export const Route = createFileRoute('/.lovable/oauth/consent')({
  ssr: false, staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ authorization_id: typeof search['authorization_id'] === 'string' ? search['authorization_id'] : '' }),
  head: () => ({ meta: [{ title: 'Autorizar assistente · Lanceflix' }, { name: 'description', content: 'Revise e autorize a conexão de um assistente à sua conta Lanceflix.' }, { property: 'og:title', content: 'Autorizar assistente · Lanceflix' }, { property: 'og:description', content: 'Você decide quais conexões autorizar à sua conta.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error('Solicitação de conexão inválida. Abra uma nova conexão no seu assistente.');
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error('Não foi possível conferir sua conta. Tente novamente.');
    if (!data.session) throw redirect({ to: '/login', search: { next: location.pathname + location.searchStr + location.hash } });
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps: search }) => {
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(search.authorization_id);
    if (error || !data) throw new Error('Esta solicitação expirou ou não está disponível. Inicie a conexão novamente no assistente.');
    if ('redirect_url' in data && data.redirect_url) throw redirect({ href: data.redirect_url });
    return data;
  },
  errorComponent: ({ error }) => <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-5 px-5"><LanceflixLogo /><h1 className="text-2xl font-bold">Conexão indisponível</h1><p role="alert" className="text-muted-foreground">{error instanceof Error ? error.message : 'Não foi possível carregar esta conexão.'}</p><Button asChild variant="outline"><Link to="/">Voltar ao Lanceflix</Link></Button></main>,
  component: Consent,
});
function Consent() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const student = useStudent();
  useEffect(() => {
    if (student.ready && !student.user) {
      const next = window.location.pathname + window.location.search + window.location.hash;
      window.location.assign(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [student.ready, student.user]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clientName = 'client' in details ? details.client.name : 'Assistente';
  const redirectUri = 'redirect_uri' in details ? details.redirect_uri : '';
  const scopes = 'scope' in details ? details.scope.split(' ').filter(Boolean) : [];
  async function decide(approve: boolean) {
    setBusy(true); setError('');
    try {
      const result = approve ? await supabase.auth.oauth.approveAuthorization(authorization_id) : await supabase.auth.oauth.denyAuthorization(authorization_id);
      if (result.error) throw result.error;
      const target = result.data?.redirect_url;
      if (!target) throw new Error('Missing return target');
      window.location.assign(target);
    } catch { setError('Não foi possível concluir sua decisão. Tente novamente.'); setBusy(false); }
  }
  return <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-5 px-5 py-10"><LanceflixLogo /><h1 className="text-2xl font-bold">Conectar {clientName} ao Lanceflix</h1><p className="break-all text-sm text-muted-foreground">Conta: {student.user?.email}</p><p className="break-all text-sm text-muted-foreground">Destino: {redirectUri}</p><p>{clientName} poderá consultar o catálogo publicado e os favoritos desta conta.</p><ul className="space-y-2 text-sm">{scopes.map(scope => <li key={scope}>{scope === 'email' ? 'Compartilhar seu email' : scope === 'profile' ? 'Compartilhar seu perfil básico' : scope === 'openid' ? 'Confirmar sua identidade' : `Permissão adicional solicitada: ${scope}`}</li>)}</ul><p className="text-sm text-muted-foreground">As permissões da sua conta continuam valendo. Esta conexão não libera vídeos pagos, arquivos, pagamentos ou administração.</p>{error && <p role="alert" className="text-destructive">{error}</p>}<div className="flex flex-wrap gap-3"><Button size="touch" disabled={busy} onClick={() => void decide(true)}>{busy ? 'Aguarde…' : 'Permitir conexão'}</Button><Button size="touch" variant="outline" disabled={busy} onClick={() => void decide(false)}>Cancelar conexão</Button></div><Button variant="link" disabled={busy} onClick={() => void student.signOut()}>Trocar de conta</Button></main>;
}
