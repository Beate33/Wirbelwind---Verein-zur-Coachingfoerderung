ALTER TABLE public.mitgliedsantraege ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'eingegangen';
ALTER TABLE public.mitgliedsantraege ADD COLUMN IF NOT EXISTS notiz text;
GRANT SELECT, UPDATE ON public.mitgliedsantraege TO authenticated;
GRANT SELECT, UPDATE ON public.foerderantraege TO authenticated;
CREATE POLICY "Vorstand liest Mitgliedsanträge" ON public.mitgliedsantraege FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand bearbeitet Mitgliedsanträge" ON public.mitgliedsantraege FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'vorstand')) WITH CHECK (public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand liest Förderanträge" ON public.foerderantraege FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'vorstand'));
CREATE POLICY "Vorstand bearbeitet Förderanträge" ON public.foerderantraege FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'vorstand')) WITH CHECK (public.has_role(auth.uid(), 'vorstand'));