-- Comissão do vendedor fixa em 1% em todos os produtos.
update public.produtos set com = 1;
alter table public.produtos alter column com set default 1;
