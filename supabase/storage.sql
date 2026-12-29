-- Progress photos: private, one folder per person.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 3145728, array['image/webp','image/jpeg']) on conflict (id) do nothing;
create policy "photos: read own or shared" on storage.objects for select to authenticated using (
  bucket_id = 'photos' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.can_read(((storage.foldername(name))[1])::uuid, 'photo')));
create policy "photos: add own" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: delete own" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
