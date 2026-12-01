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