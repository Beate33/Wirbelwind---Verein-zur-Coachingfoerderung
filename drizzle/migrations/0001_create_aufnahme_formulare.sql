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
