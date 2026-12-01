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
