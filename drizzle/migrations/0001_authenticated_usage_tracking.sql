CREATE TABLE public.usage_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, started_at timestamptz NOT NULL DEFAULT now(), last_seen_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.usage_sessions TO authenticated;
GRANT ALL ON public.usage_sessions TO service_role;
ALTER TABLE public.usage_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administradora consulta visitas" ON public.usage_sessions FOR SELECT TO authenticated USING ((select private.has_role((select auth.uid()), 'admin')));
CREATE INDEX usage_sessions_user_last_idx ON public.usage_sessions(user_id,last_seen_at DESC);
CREATE INDEX usage_sessions_started_idx ON public.usage_sessions(started_at);
CREATE TABLE public.usage_events (id uuid PRIMARY KEY, session_id uuid NOT NULL REFERENCES public.usage_sessions(id) ON DELETE CASCADE, user_id uuid NOT NULL, area text NOT NULL, event_type text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.usage_events TO authenticated;
GRANT ALL ON public.usage_events TO service_role;
ALTER TABLE public.usage_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administradora consulta utilização" ON public.usage_events FOR SELECT TO authenticated USING ((select private.has_role((select auth.uid()), 'admin')));
CREATE INDEX usage_events_user_created_idx ON public.usage_events(user_id,created_at DESC);
CREATE INDEX usage_events_session_idx ON public.usage_events(session_id);
CREATE INDEX usage_events_created_idx ON public.usage_events(created_at);
CREATE FUNCTION public.record_usage(_event_id uuid, _area text, _event_type text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); sid uuid;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Login necessário' USING ERRCODE='42501'; END IF;
 IF _event_id IS NULL OR _event_type NOT IN ('page','pdf') OR _area NOT IN ('/','/cid','/estadiamento','/precisao','/esquemas','/af-onco','/analise','/compatibilidade','/comparativo','/atualizacoes','/assistente','/auditoria','/admin','/utilizacao') THEN RAISE EXCEPTION 'Evento inválido'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,0));
 IF EXISTS (SELECT 1 FROM public.usage_events WHERE id=_event_id) THEN RETURN; END IF;
 SELECT id INTO sid FROM public.usage_sessions WHERE user_id=uid AND last_seen_at > now()-interval '30 minutes' ORDER BY last_seen_at DESC LIMIT 1;
 IF sid IS NULL THEN INSERT INTO public.usage_sessions(user_id) VALUES(uid) RETURNING id INTO sid;
 ELSE UPDATE public.usage_sessions SET last_seen_at=now() WHERE id=sid; END IF;
 INSERT INTO public.usage_events(id,session_id,user_id,area,event_type) VALUES(_event_id,sid,uid,_area,_event_type);
END $$;
REVOKE ALL ON FUNCTION public.record_usage(uuid,text,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.record_usage(uuid,text,text) TO authenticated;
CREATE FUNCTION public.admin_usage_month(_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE inicio timestamptz; fim timestamptz; result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT private.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Acesso exclusivo da administradora' USING ERRCODE='42501'; END IF;
 IF _month IS NULL THEN RAISE EXCEPTION 'Mês obrigatório'; END IF;
 inicio := date_trunc('month',_month::timestamp) AT TIME ZONE 'America/Sao_Paulo';
 fim := (date_trunc('month',_month::timestamp)+interval '1 month') AT TIME ZONE 'America/Sao_Paulo';
 SELECT COALESCE(jsonb_agg(row_data ORDER BY row_data->>'last_access' DESC NULLS LAST),'[]'::jsonb) INTO result FROM (
 SELECT jsonb_build_object('user_id',u.id,'name',COALESCE(p.display_name,u.raw_user_meta_data->>'full_name','Não informado'),'email',u.email,'registered_at',u.created_at,
 'first_access',(SELECT min(s.started_at) FROM public.usage_sessions s WHERE s.user_id=u.id),
 'last_access',(SELECT max(s.last_seen_at) FROM public.usage_sessions s WHERE s.user_id=u.id),
 'visits',(SELECT count(*) FROM public.usage_sessions s WHERE s.user_id=u.id AND s.started_at>=inicio AND s.started_at<fim),
 'returns',(SELECT count(*) FROM public.usage_sessions s WHERE s.user_id=u.id AND s.started_at>=inicio AND s.started_at<fim AND s.started_at>(SELECT min(f.started_at) FROM public.usage_sessions f WHERE f.user_id=u.id)),
 'pages',(SELECT count(*) FROM public.usage_events e WHERE e.user_id=u.id AND e.created_at>=inicio AND e.created_at<fim AND e.event_type='page'),
 'pdfs',(SELECT count(*) FROM public.usage_events e WHERE e.user_id=u.id AND e.created_at>=inicio AND e.created_at<fim AND e.event_type='pdf'),
 'areas',COALESCE((SELECT jsonb_agg(a) FROM (SELECT e.area,count(*) FILTER(WHERE e.event_type='page') AS pages,count(*) FILTER(WHERE e.event_type='pdf') AS pdfs FROM public.usage_events e WHERE e.user_id=u.id AND e.created_at>=inicio AND e.created_at<fim GROUP BY e.area ORDER BY e.area) a),'[]'::jsonb)) AS row_data
 FROM auth.users u LEFT JOIN public.profiles p ON p.user_id=u.id
 ) t;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.admin_usage_month(date) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.admin_usage_month(date) TO authenticated;