ALTER TABLE public.mitgliedsantraege
  ADD COLUMN IF NOT EXISTS karte_freigegeben boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS karte_lat double precision,
  ADD COLUMN IF NOT EXISTS karte_lng double precision;

CREATE OR REPLACE FUNCTION public.oeffentliche_coaches()
RETURNS TABLE (name text, ort text, lat double precision, lng double precision, kinder_jugendcoach boolean, reflexintegration boolean, website text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    CASE WHEN m.karte_name THEN m.vorname || ' ' || m.nachname ELSE 'Coach im Netzwerk' END,
    CASE WHEN m.karte_ort THEN m.ort ELSE NULL END,
    m.karte_lat, m.karte_lng,
    m.karte_qualifikation AND m.qualifikation_ipe,
    m.karte_qualifikation AND m.qualifikation_rit,
    CASE WHEN m.karte_website THEN m.website ELSE NULL END
  FROM public.mitgliedsantraege m
  WHERE m.status = 'aufgenommen' AND m.karte_freigegeben AND m.karte_sichtbar
    AND m.trainer_eintrag_gewuenscht AND m.karte_lat IS NOT NULL AND m.karte_lng IS NOT NULL
    AND (m.qualifikation_ipe OR m.qualifikation_rit);
$$;

REVOKE ALL ON FUNCTION public.oeffentliche_coaches() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.oeffentliche_coaches() TO anon, authenticated;