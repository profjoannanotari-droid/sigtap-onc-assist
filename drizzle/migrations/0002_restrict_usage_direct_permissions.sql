REVOKE ALL ON TABLE public.usage_sessions, public.usage_events FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.usage_sessions, public.usage_events FROM authenticated;
GRANT SELECT ON TABLE public.usage_sessions, public.usage_events TO authenticated;
GRANT ALL ON TABLE public.usage_sessions, public.usage_events TO service_role;