import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useStudent } from '@/components/student-provider';
import { LanceflixLogo } from '@/components/lanceflix-logo';
import { Button } from '@/components/ui/button';
import { oauthReturnPath } from '@/lib/oauth-return-path';
export const Route = createFileRoute('/login')({
  ssr: false, staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ next: oauthReturnPath(search['next']) }),
  head: () => ({ meta: [{ title: 'Conectar sua conta · Lanceflix' }, { name: 'description', content: 'Entre na sua conta Lanceflix para conectar um assistente.' }, { property: 'og:title', content: 'Conectar sua conta · Lanceflix' }, { property: 'og:description', content: 'Acesso seguro à sua conta Lanceflix.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }),
  component: Login,
});
function Login() {
  const student = useStudent();
  const { next } = Route.useSearch();
  useEffect(() => {
    if (!student.ready) return;
    if (student.user) window.location.assign(next);
    else student.setAccountOpen(true);
  }, [student.ready, student.user, next, student.setAccountOpen]);
  return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-5"><LanceflixLogo /><h1 className="text-2xl font-bold">Entre no Lanceflix</h1><Button size="touch" onClick={() => student.setAccountOpen(true)}>Entrar ou criar conta</Button></main>;
}
