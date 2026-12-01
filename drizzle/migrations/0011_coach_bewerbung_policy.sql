DROP POLICY IF EXISTS "Jeder darf sich als Coach bewerben" ON public.coach_bewerbungen;
CREATE POLICY "Jeder darf sich als Coach bewerben" ON public.coach_bewerbungen FOR INSERT TO anon, authenticated
  WITH CHECK (datenschutz = true AND length(vorname) BETWEEN 1 AND 200 AND length(nachname) BETWEEN 1 AND 200
    AND length(email) BETWEEN 3 AND 320);