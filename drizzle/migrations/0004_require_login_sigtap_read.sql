DROP POLICY "Leitura publica das bases" ON public.sigtap_bases;
REVOKE SELECT ON TABLE public.sigtap_bases FROM anon;
GRANT SELECT ON TABLE public.sigtap_bases TO authenticated;
GRANT ALL ON TABLE public.sigtap_bases TO service_role;
CREATE POLICY "Contas autenticadas leem bases" ON public.sigtap_bases FOR SELECT TO authenticated USING ((SELECT auth.uid()) IS NOT NULL);