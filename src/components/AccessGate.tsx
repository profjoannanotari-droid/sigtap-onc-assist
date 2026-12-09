import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { registrarUso } from "@/lib/utilizacao";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { carregarBaseMaisRecente } from "@/lib/sincronizacaoSigtap";

// Every app page requires an account; payment and CPF restrictions remain off.
export function AccessGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <div className="min-h-screen grid place-items-center" role="status">Verificando acesso…</div>;
  if (!user) return <Navigate to="/auth" state={{ from: pathname }} replace />;
  return <AuthenticatedUsage key={user.id}>{children}</AuthenticatedUsage>;
}

function AuthenticatedUsage({ children }: { children: ReactNode }) {
  const [basePronta, setBasePronta] = useState(false);
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const lastPath = useRef<string>();
  useEffect(() => {
    let ativo = true;
    void carregarBaseMaisRecente().finally(() => {
      if (ativo) setBasePronta(true);
    });
    return () => { ativo = false; };
  }, []);
  useEffect(() => {
    if (!basePronta) return;
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    void registrarUso(pathname, "page").then(ok => {
      if (!ok) toast.error("Não foi possível registrar este acesso. Seu uso pode não aparecer no painel.");
      else void queryClient.invalidateQueries({ queryKey: ["utilizacao"] });
    });
  }, [pathname, queryClient, basePronta]);
  if (!basePronta) return <div className="min-h-screen grid place-items-center" role="status">Carregando base SIGTAP…</div>;
  return <>{children}</>;
}
