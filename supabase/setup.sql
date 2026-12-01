-- Wirbelwind: kompletter Datenbank-Aufbau für ein neues, leeres Supabase-Projekt.
-- Im Supabase SQL Editor komplett einfügen und einmal auf „Run“ klicken.
-- Zusammengefasst aus drizzle/migrations (0000–0015) plus Dateiablagen.

-- ===== 0000_create_coaching_anfragen =====
CREATE TABLE public.coaching_anfragen (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  anliegen_fuer TEXT NOT NULL CHECK (anliegen_fuer IN ('kind', 'jugendlicher', 'erwachsener')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  telefon TEXT,
  thema TEXT NOT NULL CHECK (thema IN ('coaching', 'reflexintegration', 'beides', 'unsicher')),
  nachricht TEXT NOT NULL,
  datenschutz BOOLEAN NOT NULL DEFAULT false
);

GRANT INSERT ON public.coaching_anfragen TO anon;
GRANT ALL ON public.coaching_anfragen TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coaching_anfragen TO authenticated;

ALTER TABLE public.coaching_anfragen ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jeder darf eine Anfrage einreichen"
ON public.coaching_anfragen
FOR INSERT
TO anon
WITH CHECK (true);

-- ===== 0001_create_aufnahme_formulare =====
CREATE TABLE public.mitgliedsantraege (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  mitgliedschaft TEXT NOT NULL,
  vorname TEXT NOT NULL,
  nachname TEXT NOT NULL,
  geburtsdatum DATE,
  strasse TEXT NOT NULL,
  plz TEXT NOT NULL,
  ort TEXT NOT NULL,
  email TEXT NOT NULL,
  telefon TEXT,
  beitrag_jaehrlich NUMERIC(10,2),
  sepa_kontoinhaber TEXT,
  sepa_iban TEXT,
  sepa_erteilt BOOLEAN NOT NULL DEFAULT false,
  nachricht TEXT,
  satzung_akzeptiert BOOLEAN NOT NULL DEFAULT false,
  datenschutz BOOLEAN NOT NULL DEFAULT false
);

GRANT INSERT ON public.mitgliedsantraege TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mitgliedsantraege TO authenticated;
GRANT ALL ON public.mitgliedsantraege TO service_role;

ALTER TABLE public.mitgliedsantraege ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jeder darf einen Mitgliedsantrag einreichen"
  ON public.mitgliedsantraege FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE public.coach_bewerbungen (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  vorname TEXT NOT NULL,
  nachname TEXT NOT NULL,
  email TEXT NOT NULL,
  telefon TEXT,
  strasse TEXT,
  plz TEXT NOT NULL,
  ort TEXT NOT NULL,
  website TEXT,
  schwerpunkt TEXT NOT NULL,
  qualifikation TEXT NOT NULL,
  erfahrung_jahre TEXT,
  zielgruppen TEXT,
  stundensatz TEXT,
  ueber_mich TEXT,
  karte_einwilligung BOOLEAN NOT NULL DEFAULT false,
  datenschutz BOOLEAN NOT NULL DEFAULT false
);

GRANT INSERT ON public.coach_bewerbungen TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coach_bewerbungen TO authenticated;
GRANT ALL ON public.coach_bewerbungen TO service_role;

ALTER TABLE public.coach_bewerbungen ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jeder darf sich als Coach bewerben"
  ON public.coach_bewerbungen FOR INSERT TO anon, authenticated WITH CHECK (true);

-- ===== 0002_extend_membership_application =====
ALTER TABLE public.mitgliedsantraege
  ADD COLUMN IF NOT EXISTS qualifikation_ipe boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS qualifikation_rit boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS qualifikation_nachweis text,
  ADD COLUMN IF NOT EXISTS karte_sichtbar boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS karte_name boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS karte_ort boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS karte_qualifikation boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS karte_website boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS website text,
  ADD COLUMN IF NOT EXISTS erklaerung_ort text,
  ADD COLUMN IF NOT EXISTS erklaerung_datum date,
  ADD COLUMN IF NOT EXISTS unterschrift_name text;

ALTER TABLE public.mitgliedsantraege
  ADD CONSTRAINT mitgliedsantraege_beitrag_minimum
  CHECK (beitrag_jaehrlich IS NULL OR beitrag_jaehrlich >= 36) NOT VALID;

ALTER TABLE public.mitgliedsantraege
  ADD CONSTRAINT mitgliedsantraege_textlaengen
  CHECK (
    char_length(vorname) <= 100 AND
    char_length(nachname) <= 100 AND
    char_length(email) <= 255 AND
    (telefon IS NULL OR char_length(telefon) <= 30) AND
    char_length(strasse) <= 200 AND
    char_length(plz) <= 10 AND
    char_length(ort) <= 100 AND
    (qualifikation_nachweis IS NULL OR char_length(qualifikation_nachweis) <= 1000) AND
    (website IS NULL OR char_length(website) <= 300) AND
    (erklaerung_ort IS NULL OR char_length(erklaerung_ort) <= 100) AND
    (unterschrift_name IS NULL OR char_length(unterschrift_name) <= 200)
  ) NOT VALID;

-- ===== 0003_add_trainer_listing_intent_to_membership_applications =====
ALTER TABLE public.mitgliedsantraege ADD COLUMN trainer_eintrag_gewuenscht boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.mitgliedsantraege.trainer_eintrag_gewuenscht IS 'Applicant requests consideration for the coach/trainer network in addition to membership; separate from public map consent.';

-- ===== 0004_foerder_board =====
CREATE TYPE public.app_role AS ENUM ('admin', 'vorstand');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Eigene Rollen lesen" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Einstellungen
CREATE TABLE public.einstellungen (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  zuschuss_satz numeric(5,2) NOT NULL DEFAULT 60 CHECK (zuschuss_satz > 0 AND zuschuss_satz <= 100),
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.einstellungen (id, zuschuss_satz) VALUES (1, 60);
GRANT SELECT, UPDATE ON public.einstellungen TO authenticated;
GRANT ALL ON public.einstellungen TO service_role;
ALTER TABLE public.einstellungen ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Angemeldete lesen Einstellungen" ON public.einstellungen FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins ändern Einstellungen" ON public.einstellungen FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Förderanträge
CREATE TABLE public.foerderantraege (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  aktenzeichen text NOT NULL UNIQUE CHECK (aktenzeichen ~ '^WW-[A-Z0-9]{6}$'),
  kontakt_name text NOT NULL CHECK (length(kontakt_name) BETWEEN 1 AND 200),
  email text NOT NULL CHECK (length(email) BETWEEN 3 AND 255),
  telefon text CHECK (telefon IS NULL OR length(telefon) <= 30),
  plz text NOT NULL CHECK (plz ~ '^\d{5}$'),
  ort text NOT NULL CHECK (length(ort) BETWEEN 1 AND 100),
  kind_vorname text NOT NULL CHECK (length(kind_vorname) BETWEEN 1 AND 100),
  kind_alter int CHECK (kind_alter IS NULL OR kind_alter BETWEEN 0 AND 30),
  anliegen text NOT NULL CHECK (length(anliegen) BETWEEN 1 AND 3000),
  wunsch_coach text CHECK (wunsch_coach IS NULL OR length(wunsch_coach) <= 300),
  nachweis_pfad text,
  datenschutz boolean NOT NULL DEFAULT false CHECK (datenschutz),
  status text NOT NULL DEFAULT 'eingegangen' CHECK (status IN ('eingegangen','bewilligt','abgelehnt')),
  notiz text
);
GRANT INSERT ON public.foerderantraege TO anon, authenticated;
GRANT SELECT, UPDATE ON public.foerderantraege TO authenticated;
GRANT ALL ON public.foerderantraege TO service_role;
ALTER TABLE public.foerderantraege ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Jeder darf einen Förderantrag stellen" ON public.foerderantraege FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'eingegangen' AND notiz IS NULL);
CREATE POLICY "Admins lesen Förderanträge" ON public.foerderantraege FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins bearbeiten Förderanträge" ON public.foerderantraege FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Coach-Profile
CREATE TABLE public.coach_profile (
  user_id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  vorname text NOT NULL CHECK (length(vorname) BETWEEN 1 AND 100),
  nachname text NOT NULL CHECK (length(nachname) BETWEEN 1 AND 100),
  email text NOT NULL,
  ort text,
  kontoinhaber text NOT NULL CHECK (length(kontoinhaber) BETWEEN 1 AND 70),
  iban text NOT NULL CHECK (iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$'),
  freigeschaltet boolean NOT NULL DEFAULT false
);
GRANT SELECT, INSERT, UPDATE ON public.coach_profile TO authenticated;
GRANT ALL ON public.coach_profile TO service_role;
ALTER TABLE public.coach_profile ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Coach liest eigenes Profil" ON public.coach_profile FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Coach legt eigenes Profil an" ON public.coach_profile FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND freigeschaltet = false);
CREATE POLICY "Coach oder Admin bearbeitet Profil" ON public.coach_profile FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Nur Admins dürfen Freischaltung ändern; IBAN-Änderung durch Coach hebt Freischaltung auf
CREATE OR REPLACE FUNCTION public.coach_profile_schutz()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    NEW.freigeschaltet := OLD.freigeschaltet;
    IF NEW.iban IS DISTINCT FROM OLD.iban OR NEW.kontoinhaber IS DISTINCT FROM OLD.kontoinhaber THEN
      NEW.freigeschaltet := false;
    END IF;
    NEW.user_id := OLD.user_id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER coach_profile_schutz BEFORE UPDATE ON public.coach_profile
  FOR EACH ROW EXECUTE FUNCTION public.coach_profile_schutz();

-- Zuschuss-Einreichungen
CREATE TABLE public.zuschuss_einreichungen (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  coach_id uuid NOT NULL,
  aktenzeichen text NOT NULL,
  foerderantrag_id uuid REFERENCES public.foerderantraege(id),
  rechnungsnummer text NOT NULL CHECK (length(rechnungsnummer) BETWEEN 1 AND 60),
  rechnungsdatum date NOT NULL,
  rechnungsbetrag numeric(10,2) NOT NULL CHECK (rechnungsbetrag > 0 AND rechnungsbetrag <= 100000),
  zuschuss_satz numeric(5,2),
  zuschuss_betrag numeric(10,2),
  rechnung_pfad text NOT NULL,
  status text NOT NULL DEFAULT 'eingereicht' CHECK (status IN ('eingereicht','freigegeben','abgelehnt','ueberwiesen')),
  notiz text,
  UNIQUE (coach_id, rechnungsnummer)
);
GRANT SELECT, INSERT, UPDATE ON public.zuschuss_einreichungen TO authenticated;
GRANT ALL ON public.zuschuss_einreichungen TO service_role;
ALTER TABLE public.zuschuss_einreichungen ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Coach liest eigene Einreichungen" ON public.zuschuss_einreichungen FOR SELECT TO authenticated
  USING (coach_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Coach reicht eigene Rechnung ein" ON public.zuschuss_einreichungen FOR INSERT TO authenticated
  WITH CHECK (coach_id = auth.uid());
CREATE POLICY "Admins bearbeiten Einreichungen" ON public.zuschuss_einreichungen FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.zuschuss_einreichung_pruefen()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_antrag uuid;
  v_satz numeric;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.coach_profile WHERE user_id = NEW.coach_id AND freigeschaltet) THEN
    RAISE EXCEPTION 'Dein Coach-Zugang ist noch nicht freigeschaltet.';
  END IF;
  NEW.aktenzeichen := upper(trim(NEW.aktenzeichen));
  SELECT id INTO v_antrag FROM public.foerderantraege
    WHERE aktenzeichen = NEW.aktenzeichen AND status = 'bewilligt';
  IF v_antrag IS NULL THEN
    RAISE EXCEPTION 'Zu diesem Aktenzeichen gibt es keinen bewilligten Förderantrag.';
  END IF;
  SELECT zuschuss_satz INTO v_satz FROM public.einstellungen WHERE id = 1;
  NEW.foerderantrag_id := v_antrag;
  NEW.zuschuss_satz := v_satz;
  NEW.zuschuss_betrag := round(NEW.rechnungsbetrag * v_satz / 100, 2);
  NEW.status := 'eingereicht';
  NEW.notiz := NULL;
  RETURN NEW;
END $$;
CREATE TRIGGER zuschuss_einreichung_pruefen BEFORE INSERT ON public.zuschuss_einreichungen
  FOR EACH ROW EXECUTE FUNCTION public.zuschuss_einreichung_pruefen();

-- Beträge sind nach dem Einreichen unveränderlich
CREATE OR REPLACE FUNCTION public.zuschuss_einreichung_sperren()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.coach_id := OLD.coach_id;
  NEW.aktenzeichen := OLD.aktenzeichen;
  NEW.foerderantrag_id := OLD.foerderantrag_id;
  NEW.rechnungsnummer := OLD.rechnungsnummer;
  NEW.rechnungsbetrag := OLD.rechnungsbetrag;
  NEW.zuschuss_satz := OLD.zuschuss_satz;
  NEW.zuschuss_betrag := OLD.zuschuss_betrag;
  NEW.rechnung_pfad := OLD.rechnung_pfad;
  RETURN NEW;
END $$;
CREATE TRIGGER zuschuss_einreichung_sperren BEFORE UPDATE ON public.zuschuss_einreichungen
  FOR EACH ROW EXECUTE FUNCTION public.zuschuss_einreichung_sperren();

-- Protokoll
CREATE TABLE public.status_protokoll (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  tabelle text NOT NULL,
  datensatz_id uuid NOT NULL,
  alter_status text,
  neuer_status text,
  geaendert_von uuid
);
GRANT SELECT ON public.status_protokoll TO authenticated;
GRANT ALL ON public.status_protokoll TO service_role;
ALTER TABLE public.status_protokoll ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins lesen Protokoll" ON public.status_protokoll FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.status_protokollieren()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_alt text; v_neu text; v_id uuid;
BEGIN
  IF TG_TABLE_NAME = 'coach_profile' THEN
    v_alt := OLD.freigeschaltet::text; v_neu := NEW.freigeschaltet::text; v_id := NEW.user_id;
  ELSE
    v_alt := OLD.status; v_neu := NEW.status; v_id := NEW.id;
  END IF;
  IF v_alt IS DISTINCT FROM v_neu THEN
    INSERT INTO public.status_protokoll (tabelle, datensatz_id, alter_status, neuer_status, geaendert_von)
    VALUES (TG_TABLE_NAME, v_id, v_alt, v_neu, auth.uid());
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER foerderantrag_protokoll AFTER UPDATE ON public.foerderantraege
  FOR EACH ROW EXECUTE FUNCTION public.status_protokollieren();
CREATE TRIGGER einreichung_protokoll AFTER UPDATE ON public.zuschuss_einreichungen
  FOR EACH ROW EXECUTE FUNCTION public.status_protokollieren();
CREATE TRIGGER coach_protokoll AFTER UPDATE ON public.coach_profile
  FOR EACH ROW EXECUTE FUNCTION public.status_protokollieren();

-- ===== 0005_nachweise_storage_policies =====
CREATE POLICY "Antragsnachweis hochladen" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'nachweise' AND (storage.foldername(name))[1] = 'antraege');
CREATE POLICY "Coach lädt eigene Rechnung hoch" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'nachweise' AND (storage.foldername(name))[1] = 'rechnungen' AND (storage.foldername(name))[2] = auth.uid()::text);
CREATE POLICY "Coach liest eigene Rechnungen" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'nachweise' AND (storage.foldername(name))[1] = 'rechnungen' AND (storage.foldername(name))[2] = auth.uid()::text);
CREATE POLICY "Admins lesen alle Nachweise" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'nachweise' AND public.has_role(auth.uid(), 'admin'));

-- ===== 0006_app_role_vorstand =====
-- Rolle 'vorstand' wird bereits in 0004 angelegt (ALTER TYPE ... ADD VALUE geht nicht im selben Durchlauf).

-- ===== 0007_spendenverwaltung =====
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

-- ===== 0008_vorstand_mitglieder_antraege =====
ALTER TABLE public.mitgliedsantraege ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'eingegangen';
ALTER TABLE public.mitgliedsantraege ADD COLUMN IF NOT EXISTS notiz text;
GRANT SELECT, UPDATE ON public.mitgliedsantraege TO authenticated;
GRANT SELECT, UPDATE ON public.foerderantraege TO authenticated;
CREATE POLICY "Vorstand liest Mitgliedsanträge" ON public.mitgliedsantraege FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand bearbeitet Mitgliedsanträge" ON public.mitgliedsantraege FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'vorstand')) WITH CHECK (public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand liest Förderanträge" ON public.foerderantraege FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand bearbeitet Förderanträge" ON public.foerderantraege FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'vorstand')) WITH CHECK (public.has_role(auth.uid(), 'vorstand'));

-- ===== 0009_vorstand_auto_freischaltung =====
-- Automatische Vorstands-Freischaltung per fester E-Mail-Adresse entfernt.
-- Vorstand/Admin wird einmalig von Hand in public.user_roles eingetragen.

-- ===== 0010_rls_policies_verschaerfen =====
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

-- ===== 0011_coach_bewerbung_policy =====
DROP POLICY IF EXISTS "Jeder darf sich als Coach bewerben" ON public.coach_bewerbungen;
CREATE POLICY "Jeder darf sich als Coach bewerben" ON public.coach_bewerbungen FOR INSERT TO anon, authenticated
  WITH CHECK (datenschutz = true AND length(vorname) BETWEEN 1 AND 200 AND length(nachname) BETWEEN 1 AND 200
    AND length(email) BETWEEN 3 AND 320);

-- ===== 0012_nachweis_upload_nur_server =====
-- Entfällt: Nachweise werden direkt aus dem Formular hochgeladen (siehe Ende der Datei).

-- ===== 0013_coach_karte_freigabe =====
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

-- ===== 0014_einreichungen_nur_freigeschaltete_coaches =====
DROP POLICY IF EXISTS "Coach liest eigene Einreichungen" ON public.zuschuss_einreichungen;
CREATE POLICY "Coach liest eigene Einreichungen" ON public.zuschuss_einreichungen FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  OR (coach_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.coach_profile c WHERE c.user_id = auth.uid() AND c.freigeschaltet = true
  ))
);

-- ===== 0015_mitgliedsantrag_nachweis_datei =====
ALTER TABLE public.mitgliedsantraege ADD COLUMN IF NOT EXISTS qualifikation_nachweis_pfad text;

-- ===== Dateiablagen (Storage-Buckets, privat) =====
INSERT INTO storage.buckets (id, name, public) VALUES
  ('nachweise', 'nachweise', false),
  ('unterschriften', 'unterschriften', false)
ON CONFLICT (id) DO NOTHING;

-- ===== Nachweis-Upload direkt aus dem Formular =====
-- Wirbelwind: Nachweise werden direkt aus dem Formular in die Ablage „nachweise“ hochgeladen (kein eigener Server mehr).
-- Supabase prüft dabei Dateityp und Größe; Besucher dürfen nur neue Dateien in antraege/ ablegen, nichts lesen oder ändern.
UPDATE storage.buckets
SET file_size_limit = 10485760,
    allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
WHERE id = 'nachweise';

DROP POLICY IF EXISTS "Antragsnachweis hochladen" ON storage.objects;
CREATE POLICY "Antragsnachweis hochladen" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'nachweise'
    AND name ~ '^antraege/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|jpg|jpeg|png|heic|webp)$');
