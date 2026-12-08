grant delete on public.inova_testes_entregas to authenticated;

create policy "Administradores apagam entregas" on public.inova_testes_entregas
 for delete to authenticated using ((select public.inova_compras_e_administrador()));
