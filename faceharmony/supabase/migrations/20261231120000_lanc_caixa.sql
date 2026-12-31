-- Caixas separados: LE CLINIC (procedimentos) e FaceHarmony (venda de produtos).
alter table public.lanc add column if not exists caixa text check (caixa in ('leclinic','faceharmony'));
update public.lanc set caixa = case when cat in ('Venda de produtos','Compra de mercadoria') then 'faceharmony' else 'leclinic' end where caixa is null;

-- Lançamentos criados pelo servidor (venda no PDV) sem caixa recebem o caixa pela categoria.
create or replace function public.lanc_caixa_padrao() returns trigger language plpgsql set search_path = public as $$
begin
  if new.caixa is null then
    new.caixa := case when new.cat in ('Venda de produtos','Compra de mercadoria') then 'faceharmony' else 'leclinic' end;
  end if;
  return new;
end $$;
drop trigger if exists lanc_caixa_padrao on public.lanc;
create trigger lanc_caixa_padrao before insert or update on public.lanc for each row execute function public.lanc_caixa_padrao();
