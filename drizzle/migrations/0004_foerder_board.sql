CREATE TYPE public.app_role AS ENUM ('admin');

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