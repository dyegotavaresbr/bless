-- Catálogo externo da Face Harmony (link enviado às clientes): sem login,
-- só produtos ativos com preço. Não expõe custo, estoque nem lotes.
create or replace function public.catalogo_publico()
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'empresa', coalesce(c.dados->>'empresa', 'Face Harmony'),
    'whats', c.dados->>'whats',
    'produtos', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'nome', p.nome, 'linha', p.linha, 'cat', p.cat, 'apres', p.apres, 'img', p.img, 'preco', p.venda) order by p.cat, p.nome)
      from public.produtos p where p.ativo and p.venda > 0), '[]'::jsonb))
  from public.config c where c.id = 1;
$$;
revoke execute on function public.catalogo_publico() from public;
grant execute on function public.catalogo_publico() to anon, authenticated;
