CREATE TABLE public.spenden (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  vorname text NOT NULL, nachname text NOT NULL, strasse text NOT NULL, plz text NOT NULL, ort text NOT NULL,
  betrag numeric(12,2) NOT NULL CHECK (betrag > 0),
  zuwendungsdatum date NOT NULL,
  verzicht_aufwand boolean NOT NULL DEFAULT false,
  bestaetigung_nr integer UNIQUE,
  bestaetigt_am timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.spenden TO authenticated;
GRANT ALL ON public.spenden TO service_role;
ALTER TABLE public.spenden ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vorstand liest Spenden" ON public.spenden FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'vorstand'));
CREATE POLICY "Vorstand erfasst Spenden" ON public.spenden FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'vorstand') AND bestaetigung_nr IS NULL);
CREATE POLICY "Vorstand bearbeitet Spenden" ON public.spenden FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'vorstand') AND bestaetigung_nr IS NULL) WITH CHECK (public.has_role(auth.uid(),'vorstand'));
CREATE POLICY "Vorstand löscht unbestätigte Spenden" ON public.spenden FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'vorstand') AND bestaetigung_nr IS NULL);

CREATE OR REPLACE FUNCTION public.spende_nummer_schuetzen() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_setting('wirbelwind.nummer_vergabe', true) IS DISTINCT FROM 'an' THEN
    NEW.bestaetigung_nr := OLD.bestaetigung_nr;
    NEW.bestaetigt_am := OLD.bestaetigt_am;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER spende_nummer_schuetzen BEFORE UPDATE ON public.spenden FOR EACH ROW EXECUTE FUNCTION public.spende_nummer_schuetzen();

CREATE TABLE public.vereins_einstellungen (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  steuernummer text, finanzamt text,
  bescheid_art text NOT NULL DEFAULT 'freistellung' CHECK (bescheid_art IN ('freistellung','feststellung')),
  bescheid_datum date, veranlagungszeitraum text, zweck text, ort text, unterzeichner text,
  unterschrift_pfad text,
  maschinell_angezeigt boolean NOT NULL DEFAULT false,
  letzte_nummer integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.vereins_einstellungen TO authenticated;
GRANT ALL ON public.vereins_einstellungen TO service_role;
ALTER TABLE public.vereins_einstellungen ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vorstand liest Vereinsdaten" ON public.vereins_einstellungen FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'vorstand'));
CREATE POLICY "Vorstand legt Vereinsdaten an" ON public.vereins_einstellungen FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'vorstand') AND letzte_nummer = 0);
CREATE POLICY "Vorstand ändert Vereinsdaten" ON public.vereins_einstellungen FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'vorstand')) WITH CHECK (public.has_role(auth.uid(),'vorstand'));

CREATE OR REPLACE FUNCTION public.vereins_nummer_schuetzen() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_setting('wirbelwind.nummer_vergabe', true) IS DISTINCT FROM 'an' THEN
    NEW.letzte_nummer := OLD.letzte_nummer;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER vereins_nummer_schuetzen BEFORE UPDATE ON public.vereins_einstellungen FOR EACH ROW EXECUTE FUNCTION public.vereins_nummer_schuetzen();

CREATE OR REPLACE FUNCTION public.vergib_bestaetigungsnummer(_spende_id uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_nr integer; v_vorhanden integer;
BEGIN
  IF NOT public.has_role(auth.uid(),'vorstand') THEN RAISE EXCEPTION 'Nur der Vorstand darf Bestätigungen ausstellen.'; END IF;
  SELECT bestaetigung_nr INTO v_vorhanden FROM public.spenden WHERE id = _spende_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Spende nicht gefunden.'; END IF;
  IF v_vorhanden IS NOT NULL THEN RETURN v_vorhanden; END IF;
  PERFORM set_config('wirbelwind.nummer_vergabe','an',true);
  INSERT INTO public.vereins_einstellungen (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
  UPDATE public.vereins_einstellungen SET letzte_nummer = letzte_nummer + 1 WHERE id = 1 RETURNING letzte_nummer INTO v_nr;
  UPDATE public.spenden SET bestaetigung_nr = v_nr, bestaetigt_am = now() WHERE id = _spende_id;
  PERFORM set_config('wirbelwind.nummer_vergabe','',true);
  RETURN v_nr;
END $$;
REVOKE EXECUTE ON FUNCTION public.vergib_bestaetigungsnummer(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.vergib_bestaetigungsnummer(uuid) TO authenticated;

CREATE POLICY "Vorstand liest Unterschrift" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'unterschriften' AND public.has_role(auth.uid(),'vorstand'));
CREATE POLICY "Vorstand lädt Unterschrift hoch" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'unterschriften' AND public.has_role(auth.uid(),'vorstand'));
CREATE POLICY "Vorstand ersetzt Unterschrift" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'unterschriften' AND public.has_role(auth.uid(),'vorstand'));
CREATE POLICY "Vorstand löscht Unterschrift" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'unterschriften' AND public.has_role(auth.uid(),'vorstand'));