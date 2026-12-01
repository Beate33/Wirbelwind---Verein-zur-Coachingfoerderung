DROP POLICY IF EXISTS "Jeder darf einen Mitgliedsantrag einreichen" ON public.mitgliedsantraege;
CREATE POLICY "Jeder darf einen Mitgliedsantrag einreichen" ON public.mitgliedsantraege FOR INSERT TO anon, authenticated
  WITH CHECK (datenschutz = true AND satzung_akzeptiert = true AND status = 'eingegangen' AND notiz IS NULL
    AND length(vorname) BETWEEN 1 AND 200 AND length(nachname) BETWEEN 1 AND 200 AND length(email) BETWEEN 3 AND 320);

DROP POLICY IF EXISTS "Jeder darf eine Anfrage einreichen" ON public.coaching_anfragen;
CREATE POLICY "Jeder darf eine Anfrage einreichen" ON public.coaching_anfragen FOR INSERT TO anon
  WITH CHECK (datenschutz = true AND length(name) BETWEEN 1 AND 200 AND length(email) BETWEEN 3 AND 320
    AND length(thema) BETWEEN 1 AND 200 AND length(nachricht) BETWEEN 1 AND 5000);

DROP POLICY IF EXISTS "Angemeldete lesen Einstellungen" ON public.einstellungen;
CREATE POLICY "Berechtigte lesen Einstellungen" ON public.einstellungen FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'vorstand')
    OR EXISTS (SELECT 1 FROM public.coach_profile c WHERE c.user_id = auth.uid()));

DROP POLICY IF EXISTS "Antragsnachweis hochladen" ON storage.objects;
CREATE POLICY "Antragsnachweis hochladen" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'nachweise'
    AND name ~ '^antraege/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|jpg|jpeg|png|heic|webp)$');