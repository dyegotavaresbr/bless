create or replace function public.catalogo()
returns table (id text, nome text, linha text, cat text, apres text, img text, venda numeric, com numeric, min numeric, uso jsonb, ativo boolean, estoque numeric)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nome, p.linha, p.cat, p.apres, p.img, p.venda, p.com, p.min, p.uso, p.ativo,
         coalesce((select sum(l.qtd) from public.lotes l where l.prod_id = p.id and l.qtd > 0), 0)
  from public.produtos p
  where (select auth.uid()) is not null and exists (select 1 from public.perfis where user_id = (select auth.uid()))
  order by p.cat, p.nome;
$$;

create or replace function public.registrar_venda(p_cliente text, p_vendedor text, p_itens jsonb, p_desconto numeric, p_forma text, p_parc int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_admin boolean; v_eq text; v_cli record; v_cfg jsonb;
  v_it jsonb; v_p record; v_q numeric; v_rest numeric; v_l record; v_t numeric;
  v_itens jsonb := '[]'; v_used jsonb; v_sub numeric := 0; v_desc numeric; v_total numeric; v_taxa numeric; v_pct numeric;
  v_id text := gen_random_uuid()::text; v_num int; v_now text; v_hoje date; v_com numeric := 0; v_f numeric;
  v_parc int; v_vp numeric; v_venc date; i int; v_nome_forma text;
begin
  if v_uid is null then raise exception 'Faça login para vender.'; end if;
  select papel = 'admin', equipe_id into v_admin, v_eq from public.perfis where user_id = v_uid;
  if v_admin is null then raise exception 'Usuário sem perfil de acesso.'; end if;
  if not v_admin and p_vendedor is distinct from v_eq then raise exception 'A vendedora só pode registrar venda no próprio nome.'; end if;
  if not exists (select 1 from public.equipe where id = p_vendedor) then raise exception 'Vendedor inválido.'; end if;
  select * into v_cli from public.clientes where id = p_cliente;
  if not found or v_cli.tipo <> 'prof' then raise exception 'Cliente inválido.'; end if;
  if not coalesce(v_cli.verificado, false) then raise exception 'Registro profissional do cliente não comprovado.'; end if;
  if p_forma not in ('pix','debito','credito','dinheiro') then raise exception 'Forma de pagamento inválida.'; end if;
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) = 0 then raise exception 'Venda sem produtos.'; end if;
  v_parc := case when p_forma = 'credito' then greatest(1, least(12, coalesce(p_parc, 1))) else 1 end;
  select dados into v_cfg from public.config where id = 1;
  v_now := to_char(now() at time zone 'America/Fortaleza', 'YYYY-MM-DD"T"HH24:MI');
  v_hoje := left(v_now, 10)::date;

  for v_it in select * from jsonb_array_elements(p_itens) loop
    select * into v_p from public.produtos where id = v_it->>'prodId' and ativo;
    if not found then raise exception 'Produto não encontrado.'; end if;
    v_q := (v_it->>'qtd')::numeric;
    if v_q is null or v_q <= 0 or v_q <> trunc(v_q) then raise exception 'Quantidade inválida de %.', v_p.nome; end if;
    v_sub := v_sub + v_q * v_p.venda;
  end loop;
  v_desc := least(greatest(coalesce(p_desconto, 0), 0), v_sub);
  v_total := round(v_sub - v_desc, 2);
  v_f := case when v_sub > 0 then v_total / v_sub else 1 end;
  v_num := nextval('public.venda_num');

  for v_it in select * from jsonb_array_elements(p_itens) loop
    select * into v_p from public.produtos where id = v_it->>'prodId';
    v_q := (v_it->>'qtd')::numeric; v_rest := v_q; v_used := '[]';
    for v_l in select * from public.lotes where prod_id = v_p.id and qtd > 0 order by validade, id for update loop
      exit when v_rest <= 0;
      v_t := least(v_l.qtd, v_rest);
      update public.lotes set qtd = round(qtd - v_t, 4) where id = v_l.id;
      insert into public.movs (id, data, prod_id, lote_id, tipo, qtd, obs) values (gen_random_uuid()::text, v_now, v_p.id, v_l.id, 'venda', -v_t, 'Venda #' || v_num);
      v_used := v_used || jsonb_build_array(jsonb_build_object('loteId', v_l.id, 'qtd', v_t));
      v_rest := v_rest - v_t;
    end loop;
    if v_rest > 0 then raise exception 'Estoque insuficiente de %.', v_p.nome; end if;
    v_itens := v_itens || jsonb_build_array(jsonb_build_object('prodId', v_p.id, 'qtd', v_q, 'preco', v_p.venda, 'custo', v_p.custo, 'com', v_p.com, 'lotes', v_used));
    v_com := v_com + v_q * v_p.venda * v_f * v_p.com / 100;
  end loop;

  v_pct := case when p_forma = 'credito' then
             (case when v_parc <= 1 then v_cfg->'taxas'->>'credito1' when v_parc <= 6 then v_cfg->'taxas'->>'credito6' else v_cfg->'taxas'->>'credito12' end)::numeric
           else (v_cfg->'taxas'->>p_forma)::numeric end;
  v_taxa := round(v_total * coalesce(v_pct, 0) / 100, 2);

  insert into public.vendas (id, num, data, cliente_id, vendedor_id, itens, desconto, total, forma, parc, taxa, status)
  values (v_id, v_num, v_now, p_cliente, p_vendedor, v_itens, v_desc, v_total, p_forma, v_parc, v_taxa, 'ok');

  if p_forma = 'credito' then
    v_vp := round((v_total - v_taxa) / v_parc, 2);
    for i in 1..v_parc loop
      v_venc := v_hoje + 30 * i;
      insert into public.lanc (id, tipo, cat, descricao, valor, data, venc, pago, data_pag, ref)
      values (gen_random_uuid()::text, 'receita', 'Venda de produtos', 'Venda #' || v_num || ' · crédito ' || i || '/' || v_parc, v_vp, v_hoje::text, v_venc::text, false, null, v_id);
    end loop;
  else
    v_venc := case when p_forma = 'debito' then v_hoje + 1 else v_hoje end;
    v_nome_forma := case p_forma when 'pix' then 'Pix' when 'debito' then 'Débito' else 'Dinheiro' end;
    insert into public.lanc (id, tipo, cat, descricao, valor, data, venc, pago, data_pag, ref)
    values (gen_random_uuid()::text, 'receita', 'Venda de produtos', 'Venda #' || v_num || ' · ' || v_nome_forma, round(v_total - v_taxa, 2), v_hoje::text, v_venc::text, v_venc <= v_hoje, case when v_venc <= v_hoje then v_venc::text end, v_id);
  end if;

  insert into public.comissoes (id, ref, origem, pessoa_id, data, base, valor, pago)
  values (gen_random_uuid()::text, v_id, 'venda', p_vendedor, v_hoje::text, v_total, round(v_com, 2), false);

  return (select to_jsonb(v) from public.vendas v where v.id = v_id);
end $$;

revoke execute on function public.catalogo() from public, anon;
revoke execute on function public.registrar_venda(text, text, jsonb, numeric, text, int) from public, anon;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.meu_equipe() from public, anon;
grant execute on function public.catalogo() to authenticated;
grant execute on function public.registrar_venda(text, text, jsonb, numeric, text, int) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.meu_equipe() to authenticated;;
