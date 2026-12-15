do $$ declare d text; begin
  d := pg_get_functiondef('public.registrar_venda(text,text,jsonb,numeric,text,int)'::regprocedure);
  d := replace(d, 'return (select to_jsonb(v) from public.vendas v where v.id = v_id);',
    'return (select case when v_admin then to_jsonb(v) else jsonb_set(to_jsonb(v), ''{itens}'', public.sem_custo(v.itens)) end from public.vendas v where v.id = v_id);');
  if position('sem_custo' in d) = 0 then raise exception 'patch falhou'; end if;
  execute d;
end $$;;
-- Auth (via painel/API): cadastro público desativado (disable_signup=true) e senha mínima de 8 caracteres.
