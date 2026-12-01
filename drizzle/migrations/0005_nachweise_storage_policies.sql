CREATE POLICY "Antragsnachweis hochladen" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'nachweise' AND (storage.foldername(name))[1] = 'antraege');
CREATE POLICY "Coach lädt eigene Rechnung hoch" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'nachweise' AND (storage.foldername(name))[1] = 'rechnungen' AND (storage.foldername(name))[2] = auth.uid()::text);
CREATE POLICY "Coach liest eigene Rechnungen" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'nachweise' AND (storage.foldername(name))[1] = 'rechnungen' AND (storage.foldername(name))[2] = auth.uid()::text);
CREATE POLICY "Admins lesen alle Nachweise" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'nachweise' AND public.has_role(auth.uid(), 'admin'));