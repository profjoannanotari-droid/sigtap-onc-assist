import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, ArrowLeft, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/useAuth";
import { GoogleButton, OrDivider } from "@/components/auth/shared";

// Acesso administrativo: login real + papel "admin" verificado no servidor (tabela user_roles).
export function AdminGate({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!user) { setIsAdmin(null); return; }
    setIsAdmin(null);
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [user]);

  if (loading || (user && isAdmin === null))
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;

  if (user && isAdmin) return <>{children}</>;

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setErro(""); setEnviando(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    setEnviando(false);
    if (error) setErro("E-mail ou senha incorretos.");
  }

  async function entrarGoogle() {
    setErro("");
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + window.location.pathname });
    if (r.error) setErro("Não foi possível entrar com Google.");
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-sm shadow-card">
        <CardHeader className="text-center pb-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-secondary flex items-center justify-center mb-2">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-lg">Área restrita</CardTitle>
          <p className="text-sm text-muted-foreground">
            {user ? "Sua conta não tem permissão de administradora." : "Entre com sua conta de administradora."}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {user ? (
            <Button variant="outline" className="w-full" onClick={() => signOut()}>
              <LogOut className="w-4 h-4 mr-1" /> Sair ({user.email})
            </Button>
          ) : (
            <>
              <GoogleButton onClick={entrarGoogle} />
              <OrDivider />
              <form onSubmit={entrar} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-email">E-mail</Label>
                  <Input id="admin-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-senha">Senha</Label>
                  <Input id="admin-senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
                </div>
                {erro && <p className="text-xs text-destructive">{erro}</p>}
                <Button type="submit" className="w-full" disabled={enviando}>
                  {enviando && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}Entrar
                </Button>
              </form>
            </>
          )}
          <Button type="button" variant="ghost" className="w-full" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Voltar ao início
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
