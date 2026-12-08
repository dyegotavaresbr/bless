-- Esquema do Lanceflix (consolidado de drizzle/migrations 0000-0007) para o projeto Supabase próprio.

-- 0000_student_profiles_episode_favorites.sql
CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, display_name text NOT NULL DEFAULT '', avatar_path text, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE FUNCTION public.create_student_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles (id, display_name) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')); RETURN NEW; END; $$;
CREATE TRIGGER create_student_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_student_profile();
CREATE TABLE public.episode_favorites (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, episode_id text NOT NULL CHECK (episode_id IN ('caminho','encontrar','analisar','calcular','arrematar','clientes','piloto')), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, episode_id));
GRANT SELECT, INSERT, DELETE ON public.episode_favorites TO authenticated;
GRANT ALL ON public.episode_favorites TO service_role;
ALTER TABLE public.episode_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own favorites" ON public.episode_favorites FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Save own favorites" ON public.episode_favorites FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Remove own favorites" ON public.episode_favorites FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Read own avatar" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'student-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Upload own avatar" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'student-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Replace own avatar" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'student-avatars' AND (storage.foldername(name))[1] = auth.uid()::text) WITH CHECK (bucket_id = 'student-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 0001_restrict_profile_trigger_execution.sql
REVOKE EXECUTE ON FUNCTION public.create_student_profile() FROM PUBLIC, anon, authenticated;

-- 0002_permanent_episode_access_and_playback_leases.sql
CREATE TABLE public.episode_purchases (
  environment text NOT NULL CHECK (environment IN ('sandbox', 'live')),
  checkout_session_id text NOT NULL,
  user_id uuid NOT NULL,
  price_id text NOT NULL,
  payment_intent_id text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','expired','refunded','disputed')),
  amount_total integer,
  currency text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (environment, checkout_session_id)
);
GRANT SELECT ON public.episode_purchases TO authenticated;
GRANT ALL ON public.episode_purchases TO service_role;
ALTER TABLE public.episode_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read their purchases" ON public.episode_purchases FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE INDEX episode_purchases_owner ON public.episode_purchases (user_id, environment, status);
CREATE INDEX episode_purchases_payment_intent ON public.episode_purchases (environment, payment_intent_id);

CREATE TABLE public.episode_media (
  episode_id text PRIMARY KEY,
  storage_path text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.episode_media TO service_role;
ALTER TABLE public.episode_media ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.episode_playback_leases (
  user_id uuid NOT NULL,
  environment text NOT NULL CHECK (environment IN ('sandbox','live')),
  session_id uuid NOT NULL UNIQUE,
  device_hash text NOT NULL,
  episode_id text NOT NULL REFERENCES public.episode_media(episode_id),
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, environment)
);
GRANT ALL ON public.episode_playback_leases TO service_role;
ALTER TABLE public.episode_playback_leases ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.available_episode_ids()
RETURNS TABLE (episode_id text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT episode_id FROM public.episode_media ORDER BY episode_id $$;
REVOKE ALL ON FUNCTION public.available_episode_ids() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.available_episode_ids() TO anon, authenticated, service_role;

CREATE FUNCTION public.has_episode_access(p_environment text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.episode_purchases
    WHERE user_id = auth.uid() AND environment = p_environment
      AND price_id = 'bastidores_permanente' AND status = 'paid'
  )
$$;
REVOKE ALL ON FUNCTION public.has_episode_access(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_episode_access(text) TO authenticated;

CREATE FUNCTION public.acquire_episode_playback(p_environment text, p_episode_id text, p_device_hash text, p_session_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_user uuid := auth.uid(); v_lease public.episode_playback_leases;
BEGIN
  IF v_user IS NULL OR p_environment NOT IN ('sandbox','live') OR p_device_hash !~ '^[a-f0-9]{64}$' THEN RETURN 'denied'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || p_environment, 0));
  IF NOT public.has_episode_access(p_environment) THEN RETURN 'purchase_required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.episode_media WHERE episode_id = p_episode_id) THEN RETURN 'preparing'; END IF;
  SELECT * INTO v_lease FROM public.episode_playback_leases WHERE user_id = v_user AND environment = p_environment FOR UPDATE;
  IF FOUND AND v_lease.expires_at > now() AND v_lease.device_hash <> p_device_hash THEN RETURN 'device_busy'; END IF;
  INSERT INTO public.episode_playback_leases(user_id,environment,session_id,device_hash,episode_id,expires_at)
    VALUES(v_user,p_environment,p_session_id,p_device_hash,p_episode_id,now() + interval '75 seconds')
    ON CONFLICT(user_id,environment) DO UPDATE SET session_id=EXCLUDED.session_id,device_hash=EXCLUDED.device_hash,episode_id=EXCLUDED.episode_id,expires_at=EXCLUDED.expires_at,updated_at=now();
  RETURN 'ready';
END $$;
REVOKE ALL ON FUNCTION public.acquire_episode_playback(text,text,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.acquire_episode_playback(text,text,text,uuid) TO authenticated;

CREATE FUNCTION public.renew_episode_playback(p_environment text, p_session_id uuid, p_device_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL OR NOT public.has_episode_access(p_environment) THEN RETURN false; END IF;
  UPDATE public.episode_playback_leases SET expires_at=now()+interval '75 seconds',updated_at=now()
    WHERE user_id=v_user AND environment=p_environment AND session_id=p_session_id AND device_hash=p_device_hash AND expires_at > now();
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.renew_episode_playback(text,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.renew_episode_playback(text,uuid,text) TO authenticated;

CREATE FUNCTION public.release_episode_playback(p_environment text, p_session_id uuid, p_device_hash text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$ DELETE FROM public.episode_playback_leases WHERE user_id=auth.uid() AND environment=p_environment AND session_id=p_session_id AND device_hash=p_device_hash $$;
REVOKE ALL ON FUNCTION public.release_episode_playback(text,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.release_episode_playback(text,uuid,text) TO authenticated;

-- 0003_preserve_purchase_revocation.sql
CREATE FUNCTION public.preserve_episode_purchase_status()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.status IN ('refunded','disputed') THEN NEW.status := OLD.status;
  ELSIF OLD.status = 'paid' AND NEW.status IN ('pending','failed','expired') THEN NEW.status := OLD.status;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.preserve_episode_purchase_status() FROM PUBLIC;
CREATE TRIGGER preserve_episode_purchase_status BEFORE UPDATE ON public.episode_purchases FOR EACH ROW EXECUTE FUNCTION public.preserve_episode_purchase_status();

-- 0004_private_episode_storage_access.sql
CREATE POLICY "Trusted server manages episode videos" ON storage.objects FOR ALL TO service_role USING (bucket_id = 'episode-videos') WITH CHECK (bucket_id = 'episode-videos');

-- 0005_administration_catalog_and_lia_contacts.sql
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.assign_designated_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF lower(NEW.email) = 'administrativo@rolemberg.ind.br' AND NEW.email_confirmed_at IS NOT NULL THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT DO NOTHING; END IF; RETURN NEW; END $$;
CREATE TRIGGER lanceflix_designated_admin AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_designated_admin();
CREATE TABLE public.catalog_entries (id text PRIMARY KEY, kind text NOT NULL CHECK (kind IN ('season','episode','offer')), title text NOT NULL, description text NOT NULL DEFAULT '', image_key text NOT NULL, season_number integer, chapter_number integer, href text NOT NULL DEFAULT '', published boolean NOT NULL DEFAULT true, position integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.catalog_entries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.catalog_entries TO authenticated;
GRANT ALL ON public.catalog_entries TO service_role;
ALTER TABLE public.catalog_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published catalog" ON public.catalog_entries FOR SELECT TO anon, authenticated USING (published);
CREATE POLICY "Admins manage catalog" ON public.catalog_entries FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.plan_settings (environment text PRIMARY KEY CHECK (environment IN ('sandbox','live')), amount integer NOT NULL DEFAULT 4700 CHECK(amount >= 100 AND amount <= 10000000), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.plan_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.plan_settings TO authenticated;
GRANT ALL ON public.plan_settings TO service_role;
ALTER TABLE public.plan_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read plan price" ON public.plan_settings FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY "Admins manage plan" ON public.plan_settings FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.lia_contacts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text NOT NULL, whatsapp text NOT NULL, message text NOT NULL, status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','handled')), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, UPDATE ON public.lia_contacts TO authenticated;
GRANT ALL ON public.lia_contacts TO service_role;
ALTER TABLE public.lia_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read contacts" ON public.lia_contacts FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins handle contacts" ON public.lia_contacts FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins upload episode videos" ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='episode-videos' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins read video objects" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='episode-videos' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update media" ON public.episode_media FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.episode_media TO authenticated;

-- 0006_authorize_additional_administrator.sql
CREATE OR REPLACE FUNCTION public.is_designated_admin_email(_email text, _confirmed_at timestamptz) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$ SELECT _confirmed_at IS NOT NULL AND COALESCE(lower(_email) IN ('administrativo@rolemberg.ind.br', 'dyegotavares@live.com'), false) $$;
REVOKE ALL ON FUNCTION public.is_designated_admin_email(text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_designated_admin_email(text, timestamptz) TO service_role;
CREATE OR REPLACE FUNCTION public.assign_designated_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF public.is_designated_admin_email(NEW.email, NEW.email_confirmed_at) THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT DO NOTHING; END IF; RETURN NEW; END $$;

-- 0007_verify_administrator_email_rules.sql
DO $$ BEGIN
IF public.is_designated_admin_email('dyegotavares@live.com', now()) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Confirmed designated administrator must qualify'; END IF;
IF public.is_designated_admin_email('dyegotavares@live.com', NULL) IS DISTINCT FROM false THEN RAISE EXCEPTION 'Unconfirmed email must not qualify'; END IF;
IF public.is_designated_admin_email('administrativo@rolemberg.ind.br', now()) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Existing designated administrator must qualify'; END IF;
IF public.is_designated_admin_email('visitor@example.com', now()) IS DISTINCT FROM false THEN RAISE EXCEPTION 'Other users must not qualify'; END IF;
END $$;

-- Favoritos: o catálogo passou a ter dezenas de episódios; aceita qualquer id curto.
ALTER TABLE public.episode_favorites DROP CONSTRAINT IF EXISTS episode_favorites_episode_id_check;
ALTER TABLE public.episode_favorites ADD CONSTRAINT episode_favorites_episode_id_check CHECK (char_length(episode_id) BETWEEN 1 AND 80);

-- Buckets privados usados pelo app.
INSERT INTO storage.buckets (id, name, public) VALUES ('student-avatars', 'student-avatars', false), ('episode-videos', 'episode-videos', false) ON CONFLICT (id) DO NOTHING;

-- Preço inicial do plano (R$ 47,00) nos dois ambientes.
INSERT INTO public.plan_settings (environment, amount) VALUES ('sandbox', 4700), ('live', 4700) ON CONFLICT (environment) DO NOTHING;
