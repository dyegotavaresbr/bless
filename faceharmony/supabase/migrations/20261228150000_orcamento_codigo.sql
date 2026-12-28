-- Código aleatório no fim do link do orçamento, para não ser adivinhado.
create or replace function public.criar_orcamento(
  p_cliente text, p_itens jsonb, p_desconto numeric default 0, p_forma text default null,
  p_parc int default 1, p_venda text default null)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_cli public.clientes%rowtype;
  v_nome text; v_reg text; v_vend text; v_itens jsonb; v_sub numeric; v_base text; v_slug text;
  v_hoje date := (now() at time zone 'America/Fortaleza')::date;
begin
  if not (public.is_admin() or public.meu_equipe() is not null) then
    raise exception 'Sem permissão.';
  end if;
  if p_venda is not null then
    select slug into v_slug from public.orcamentos where venda_id = p_venda;
    if v_slug is not null then return v_slug; end if;
  end if;

  select * into v_cli from public.clientes where id = p_cliente;
  v_nome := coalesce(nullif(trim(v_cli.nome), ''), 'cliente');
  v_reg := case when v_cli.reg is not null and v_cli.reg <> '' then concat_ws(' ', nullif(v_cli.conselho, '') || coalesce('-' || nullif(v_cli.uf, ''), ''), v_cli.reg) end;
  select e.nome into v_vend from public.equipe e where e.id = public.meu_equipe();

  select jsonb_agg(jsonb_build_object('nome', p.nome, 'linha', p.linha, 'apres', p.apres, 'img', p.img,
           'qtd', (i->>'qtd')::int, 'preco', coalesce((i->>'preco')::numeric, p.venda)) order by o),
         sum((i->>'qtd')::int * coalesce((i->>'preco')::numeric, p.venda))
    into v_itens, v_sub
    from jsonb_array_elements(p_itens) with ordinality as t(i, o)
    join public.produtos p on p.id = i->>'prodId'
   where (i->>'qtd')::int > 0;
  if v_itens is null then raise exception 'Orçamento sem itens.'; end if;

  v_base := 'orcamento-' || trim(both '-' from regexp_replace(lower(translate(v_nome,
              'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ',
              'AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn')), '[^a-z0-9]+', '-', 'g'))
            || '-' || to_char(v_hoje, 'DD-MM-YYYY');
  loop
    v_slug := v_base || '-' || (select string_agg(substr('abcdefghijkmnpqrstuvwxyz23456789', 1 + floor(random() * 32)::int, 1), '') from generate_series(1, 5));
    exit when not exists (select 1 from public.orcamentos where slug = v_slug);
  end loop;

  insert into public.orcamentos (slug, tipo, venda_id, cliente, registro, itens, desconto, total, forma, parc, vendedor, validade)
  values (v_slug, case when p_venda is null then 'orcamento' else 'pedido' end, p_venda, v_nome, v_reg, v_itens,
          coalesce(p_desconto, 0), greatest(v_sub - coalesce(p_desconto, 0), 0), p_forma, coalesce(p_parc, 1), v_vend,
          case when p_venda is null then v_hoje + 7 end);
  return v_slug;
end $$;
