create table public.inova_testes_entregas (
 id uuid primary key,
 criado_em timestamptz not null default now(),
 revisao integer not null default 0 check (revisao >= 0),
 dados jsonb not null check (
  jsonb_typeof(dados)='object'
  and coalesce(length(trim(dados->>'empresa')),0) between 1 and 160
  and coalesce(dados->>'cnpj','') ~ '^[0-9]{14}$'
  and coalesce(length(trim(dados->>'endereco')),0) between 1 and 500
  and coalesce(dados->>'data_envio','') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
  and coalesce(jsonb_typeof(dados->'materiais'),'')='array'
  and jsonb_array_length(dados->'materiais') between 1 and 100
  and coalesce(jsonb_typeof(dados->'anexos'),'')='array'
 )
);
create index inova_testes_entregas_lista on public.inova_testes_entregas (criado_em desc,id desc);
alter table public.inova_testes_entregas enable row level security;
revoke all on public.inova_testes_entregas from public, anon, authenticated;
grant select,insert,update on public.inova_testes_entregas to authenticated;
create policy "Administradores consultam entregas" on public.inova_testes_entregas
 for select to authenticated using ((select public.inova_compras_e_administrador()));
create policy "Administradores cadastram entregas" on public.inova_testes_entregas
 for insert to authenticated with check ((select public.inova_compras_e_administrador()));
create policy "Administradores atualizam entregas" on public.inova_testes_entregas
 for update to authenticated using ((select public.inova_compras_e_administrador()))
 with check ((select public.inova_compras_e_administrador()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('inova-testes-entregas','inova-testes-entregas',false,20971520,
 array['application/pdf','image/jpeg','image/png','image/webp','image/heic','image/heif']);
create policy "Entregas acesso exclusivo" on storage.objects as restrictive for all to public
 using (case when bucket_id='inova-testes-entregas' then
  case when (select auth.uid()) is null then false else (select public.inova_compras_e_administrador()) end
  else true end)
 with check (case when bucket_id='inova-testes-entregas' then
  case when (select auth.uid()) is null then false else (select public.inova_compras_e_administrador()) end
  else true end);
create policy "Entregas baixam anexos" on storage.objects for select to authenticated
 using (bucket_id='inova-testes-entregas');
create policy "Entregas enviam anexos" on storage.objects for insert to authenticated
 with check (bucket_id='inova-testes-entregas'
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](pdf|jpg|png|webp|heic|heif)$');
create policy "Entregas reenviam anexos" on storage.objects for update to authenticated
 using (bucket_id='inova-testes-entregas')
 with check (bucket_id='inova-testes-entregas'
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](pdf|jpg|png|webp|heic|heif)$');
