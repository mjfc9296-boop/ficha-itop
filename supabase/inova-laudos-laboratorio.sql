insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inova-laudos-laboratorio', 'inova-laudos-laboratorio', false, 52428800,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

create policy "Inova laudos acesso exclusivo"
on storage.objects as restrictive for all to public
using (case when bucket_id = 'inova-laudos-laboratorio' then
  case when (select auth.uid()) is null then false
       else (select public.inova_compras_e_administrador()) end
  else true end)
with check (case when bucket_id = 'inova-laudos-laboratorio' then
  case when (select auth.uid()) is null then false
       else (select public.inova_compras_e_administrador()) end
  else true end);

create policy "Inova laudos consultar"
on storage.objects for select to authenticated
using (bucket_id = 'inova-laudos-laboratorio');

create policy "Inova laudos enviar"
on storage.objects for insert to authenticated
with check (bucket_id = 'inova-laudos-laboratorio'
            and name ~ '^(pdfs|capas)/[0-9]+-[a-f0-9-]{36}-[A-Za-z0-9_-]{1,120}[.]pdf$');
