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