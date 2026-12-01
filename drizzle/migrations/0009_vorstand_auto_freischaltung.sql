CREATE OR REPLACE FUNCTION public.vorstand_bei_bestaetigung()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'vereinwirbelwind@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'vorstand') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.vorstand_bei_bestaetigung() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS vorstand_bei_bestaetigung ON auth.users;
CREATE TRIGGER vorstand_bei_bestaetigung AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.vorstand_bei_bestaetigung();