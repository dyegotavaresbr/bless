DO $$ BEGIN
IF public.is_designated_admin_email('dyegotavares@live.com', now()) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Confirmed designated administrator must qualify'; END IF;
IF public.is_designated_admin_email('dyegotavares@live.com', NULL) IS DISTINCT FROM false THEN RAISE EXCEPTION 'Unconfirmed email must not qualify'; END IF;
IF public.is_designated_admin_email('administrativo@rolemberg.ind.br', now()) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Existing designated administrator must qualify'; END IF;
IF public.is_designated_admin_email('visitor@example.com', now()) IS DISTINCT FROM false THEN RAISE EXCEPTION 'Other users must not qualify'; END IF;
END $$;