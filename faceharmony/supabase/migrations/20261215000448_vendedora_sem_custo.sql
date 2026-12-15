drop policy "vendedora le suas vendas" on public.vendas;

create or replace function public.sem_custo(p jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(i - 'custo'), '[]'::jsonb) from jsonb_array_elements(p) i;
$$;

create or replace function public.minhas_vendas()
returns table (id text, num int, data text, cliente_id text, vendedor_id text, itens jsonb, desconto numeric, total numeric, forma text, parc int, taxa numeric, status text)
language sql stable security definer set search_path = '' as $$
  select v.id, v.num, v.data, v.cliente_id, v.vendedor_id, public.sem_custo(v.itens), v.desconto, v.total, v.forma, v.parc, v.taxa, v.status
  from public.vendas v
  where v.vendedor_id = (select public.meu_equipe())
  order by v.num;
$$;
revoke execute on function public.minhas_vendas() from public, anon;
grant execute on function public.minhas_vendas() to authenticated;
revoke execute on function public.sem_custo(jsonb) from public, anon;
grant execute on function public.sem_custo(jsonb) to authenticated;;
