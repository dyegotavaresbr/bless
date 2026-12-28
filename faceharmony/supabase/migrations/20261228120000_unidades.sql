-- Estoque separado por unidade (Fortaleza e Mossoró)
alter table public.lotes add column if not exists unidade text not null default 'fortaleza';
alter table public.vendas add column if not exists unidade text;
alter table public.agenda add column if not exists unidade text;
create index if not exists lotes_prod_unidade on public.lotes (prod_id, unidade);

update public.config
set dados = jsonb_set(dados, '{unidades}', '[{"id":"fortaleza","nome":"Fortaleza"},{"id":"mossoro","nome":"Mossoró"}]'::jsonb)
where id = 1;

-- catálogo da vendedora: saldo total e por unidade
drop function if exists public.catalogo();
create function public.catalogo()
returns table (id text, nome text, linha text, cat text, apres text, img text, venda numeric, com numeric, min numeric, uso jsonb, ativo boolean, estoque numeric, por_unidade jsonb)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nome, p.linha, p.cat, p.apres, p.img, p.venda, p.com, p.min, p.uso, p.ativo,
         coalesce((select sum(l.qtd) from public.lotes l where l.prod_id = p.id and l.qtd > 0), 0),
         coalesce((select jsonb_object_agg(x.unidade, x.q) from (select l.unidade, sum(l.qtd) q from public.lotes l where l.prod_id = p.id and l.qtd > 0 group by l.unidade) x), '{}'::jsonb)
  from public.produtos p
  where (select auth.uid()) is not null and exists (select 1 from public.perfis where user_id = (select auth.uid()))
  order by p.cat, p.nome;
$$;
revoke execute on function public.catalogo() from public, anon;
grant execute on function public.catalogo() to authenticated;

-- registrar_venda: baixa só da unidade escolhida
do $$ declare d text; begin
  d := pg_get_functiondef('public.registrar_venda(text,text,jsonb,numeric,text,int)'::regprocedure);
  d := replace(d, 'p_forma text, p_parc integer)', 'p_forma text, p_parc integer, p_unidade text DEFAULT NULL::text)');
  d := replace(d, 'where prod_id = v_p.id and qtd > 0 order by validade, id for update',
                  'where prod_id = v_p.id and qtd > 0 and (p_unidade is null or unidade = p_unidade) order by nullif(validade, ''''), id for update');
  d := replace(d, 'insert into public.vendas (id, num, data, cliente_id, vendedor_id, itens, desconto, total, forma, parc, taxa, status)',
                  'insert into public.vendas (id, num, data, cliente_id, vendedor_id, itens, desconto, total, forma, parc, taxa, status, unidade)');
  d := replace(d, 'v_total, p_forma, v_parc, v_taxa, ''ok'');', 'v_total, p_forma, v_parc, v_taxa, ''ok'', p_unidade);');
  d := replace(d, 'raise exception ''Estoque insuficiente de %.'', v_p.nome;',
                  'raise exception ''Estoque insuficiente de %.'', v_p.nome || coalesce('' em '' || (select u->>''nome'' from jsonb_array_elements(v_cfg->''unidades'') u where u->>''id'' = p_unidade), '''');');
  if position('p_unidade text' in d) = 0 or position('unidade = p_unidade' in d) = 0 or position('''ok'', p_unidade' in d) = 0 or position('jsonb_array_elements(v_cfg' in d) = 0 then
    raise exception 'patch registrar_venda falhou';
  end if;
  drop function public.registrar_venda(text, text, jsonb, numeric, text, int);
  execute d;
end $$;
revoke execute on function public.registrar_venda(text, text, jsonb, numeric, text, int, text) from public, anon;
grant execute on function public.registrar_venda(text, text, jsonb, numeric, text, int, text) to authenticated;
