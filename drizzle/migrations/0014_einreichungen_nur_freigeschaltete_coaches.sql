DROP POLICY IF EXISTS "Coach liest eigene Einreichungen" ON public.zuschuss_einreichungen;
CREATE POLICY "Coach liest eigene Einreichungen" ON public.zuschuss_einreichungen FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  OR (coach_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.coach_profile c WHERE c.user_id = auth.uid() AND c.freigeschaltet = true
  ))
);