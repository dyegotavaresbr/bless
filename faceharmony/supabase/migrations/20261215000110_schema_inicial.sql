create sequence public.venda_num start 1001;

create table public.config (id int primary key default 1 check (id = 1), dados jsonb not null default '{}');
create table public.produtos (id text primary key default gen_random_uuid()::text, nome text not null, linha text, cat text not null default 'preenchedor', apres text, img text, venda numeric not null default 0, custo numeric not null default 0, com numeric not null default 0, min numeric not null default 0, uso jsonb not null default '{"un":"un","por":1}', anvisa text, ativo boolean not null default true, created_at timestamptz default now());
create table public.fornecedores (id text primary key default gen_random_uuid()::text, nome text not null, cnpj text, tel text, contato text, created_at timestamptz default now());
create table public.equipe (id text primary key default gen_random_uuid()::text, nome text not null, cargo text, tel text, com_proc numeric not null default 0, meta numeric not null default 0, cor text, created_at timestamptz default now());
create table public.clientes (id text primary key default gen_random_uuid()::text, tipo text not null check (tipo in ('prof','paciente')), nome text not null, prof text, conselho text, uf text, cidade text, reg text, tel text, email text, verificado boolean not null default false, verificado_em text, nasc text, obs text, created_at timestamptz default now());
create table public.procedimentos (id text primary key default gen_random_uuid()::text, nome text not null, preco numeric not null default 0, dur int not null default 60, cor text, insumos jsonb not null default '[]', created_at timestamptz default now());
create table public.lotes (id text primary key default gen_random_uuid()::text, prod_id text not null references public.produtos(id), lote text, validade text not null, qtd numeric not null default 0, inicial numeric, custo numeric not null default 0, entrada text, forn_id text, created_at timestamptz default now());
create table public.movs (id text primary key default gen_random_uuid()::text, data text not null, prod_id text not null, lote_id text, tipo text not null, qtd numeric not null, obs text, created_at timestamptz default now());
create table public.lanc (id text primary key default gen_random_uuid()::text, tipo text not null check (tipo in ('receita','despesa')), cat text, descricao text, valor numeric not null, data text, venc text not null, pago boolean not null default false, data_pag text, ref text, forn_id text, created_at timestamptz default now());
create table public.comissoes (id text primary key default gen_random_uuid()::text, ref text, origem text, pessoa_id text not null, data text not null, base numeric not null default 0, valor numeric not null default 0, pago boolean not null default false, data_pag text, created_at timestamptz default now());
create table public.vendas (id text primary key default gen_random_uuid()::text, num int not null default nextval('public.venda_num'), data text not null, cliente_id text not null references public.clientes(id), vendedor_id text not null references public.equipe(id), itens jsonb not null, desconto numeric not null default 0, total numeric not null, forma text not null, parc int not null default 1, taxa numeric not null default 0, status text not null default 'ok', created_at timestamptz default now());
create table public.agenda (id text primary key default gen_random_uuid()::text, data text not null, hora text not null, dur int not null default 60, paciente_id text references public.clientes(id), proc_id text, prof_id text, valor numeric not null default 0, status text not null default 'agendado', forma text, parc int, taxa numeric, insumos jsonb, obs text, created_at timestamptz default now());
create table public.perfis (user_id uuid primary key references auth.users(id) on delete cascade, nome text not null, papel text not null check (papel in ('admin','vendedora')), equipe_id text references public.equipe(id), created_at timestamptz default now());

create index on public.lotes (prod_id); create index on public.movs (prod_id); create index on public.lanc (venc); create index on public.lanc (ref);
create index on public.comissoes (pessoa_id); create index on public.comissoes (ref); create index on public.vendas (vendedor_id); create index on public.vendas (cliente_id); create index on public.agenda (data); create index on public.agenda (paciente_id); create index on public.perfis (equipe_id);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where user_id = (select auth.uid()) and papel = 'admin');
$$;
create or replace function public.meu_equipe() returns text language sql stable security definer set search_path = '' as $$
  select equipe_id from public.perfis where user_id = (select auth.uid());
$$;

do $$ declare t text; begin
  foreach t in array array['config','produtos','fornecedores','equipe','clientes','procedimentos','lotes','movs','lanc','comissoes','vendas','agenda','perfis'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admin total" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

create policy "logados leem config" on public.config for select to authenticated using (true);
create policy "logados leem equipe" on public.equipe for select to authenticated using (true);
create policy "vendedora le profissionais" on public.clientes for select to authenticated using (tipo = 'prof');
create policy "vendedora cadastra profissionais" on public.clientes for insert to authenticated with check (tipo = 'prof');
create policy "vendedora edita profissionais" on public.clientes for update to authenticated using (tipo = 'prof') with check (tipo = 'prof');
create policy "vendedora le suas vendas" on public.vendas for select to authenticated using (vendedor_id = (select public.meu_equipe()));
create policy "vendedora le suas comissoes" on public.comissoes for select to authenticated using (pessoa_id = (select public.meu_equipe()));
create policy "cada um le o proprio perfil" on public.perfis for select to authenticated using (user_id = (select auth.uid()));

revoke all on all tables in schema public from anon;
revoke usage, select on sequence public.venda_num from anon;;
