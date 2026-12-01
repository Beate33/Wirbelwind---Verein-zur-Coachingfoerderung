-- Rollen
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('vorstand');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
CREATE POLICY "Eigene Rollen lesen" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Spenden
CREATE TABLE IF NOT EXISTS public.spenden (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vorname text NOT NULL,
  nachname text NOT NULL,
  strasse text NOT NULL,
  plz text NOT NULL,
  ort text NOT NULL,
  betrag numeric(12,2) NOT NULL CHECK (betrag > 0),
  zuwendungsdatum date NOT NULL,
  verzicht_aufwand boolean NOT NULL DEFAULT false,
  bestaetigung_nr integer UNIQUE,
  bestaetigt_am timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.spenden ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.spenden TO authenticated;
GRANT ALL ON public.spenden TO service_role;
CREATE POLICY "Vorstand verwaltet Spenden" ON public.spenden FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'vorstand'))
  WITH CHECK (public.has_role(auth.uid(), 'vorstand'));

-- Vereinsdaten (eine Zeile)
CREATE TABLE IF NOT EXISTS public.vereins_einstellungen (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  steuernummer text,
  finanzamt text,
  bescheid_art text NOT NULL DEFAULT 'freistellung' CHECK (bescheid_art IN ('freistellung','feststellung')),
  bescheid_datum date,
  veranlagungszeitraum text,
  zweck text,
  ort text,
  unterzeichner text,
  unterschrift_pfad text,
  maschinell_angezeigt boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.vereins_einstellungen ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.vereins_einstellungen TO authenticated;
GRANT ALL ON public.vereins_einstellungen TO service_role;
CREATE POLICY "Vorstand verwaltet Vereinsdaten" ON public.vereins_einstellungen FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'vorstand'))
  WITH CHECK (public.has_role(auth.uid(), 'vorstand'));
INSERT INTO public.vereins_einstellungen (id, zweck, ort)
  VALUES (1, 'Förderung der Jugendhilfe', 'Melbeck') ON CONFLICT DO NOTHING;

-- Fortlaufende Bestätigungsnummer (einmalig je Spende)
CREATE OR REPLACE FUNCTION public.vergib_bestaetigungsnummer(_spende_id uuid)
RETURNS TABLE (nummer integer, duplikat boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE vorhanden integer; neu integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'vorstand') THEN
    RAISE EXCEPTION 'Keine Berechtigung';
  END IF;
  PERFORM pg_advisory_xact_lock(4711);
  SELECT bestaetigung_nr INTO vorhanden FROM public.spenden WHERE id = _spende_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Spende nicht gefunden'; END IF;
  IF vorhanden IS NOT NULL THEN
    RETURN QUERY SELECT vorhanden, true; RETURN;
  END IF;
  SELECT COALESCE(MAX(bestaetigung_nr), 0) + 1 INTO neu FROM public.spenden;
  UPDATE public.spenden SET bestaetigung_nr = neu, bestaetigt_am = now() WHERE id = _spende_id;
  RETURN QUERY SELECT neu, false;
END $$;
REVOKE ALL ON FUNCTION public.vergib_bestaetigungsnummer(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.vergib_bestaetigungsnummer(uuid) TO authenticated;

-- Privater Speicher für die Unterschrift
INSERT INTO storage.buckets (id, name, public) VALUES ('unterschriften', 'unterschriften', false)
  ON CONFLICT (id) DO NOTHING;
CREATE POLICY "Vorstand liest Unterschrift" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'unterschriften' AND public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand lädt Unterschrift hoch" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'unterschriften' AND public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand ersetzt Unterschrift" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'unterschriften' AND public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand löscht Unterschrift" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'unterschriften' AND public.has_role(auth.uid(), 'vorstand'));
