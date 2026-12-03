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