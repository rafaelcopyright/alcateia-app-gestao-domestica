-- Projeto dedicado: exclusões físicas não são eventos de negócio.
alter publication supabase_realtime set (publish = 'insert, update');
alter publication supabase_realtime add table public.alcateias, public.membros_alcateia, public.listas_compras, public.itens_compra;
-- Invalidação usa o payload new; não depende de old e não exige REPLICA IDENTITY FULL.
