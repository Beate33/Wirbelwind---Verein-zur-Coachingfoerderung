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