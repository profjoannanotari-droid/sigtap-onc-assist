import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Activity, Loader2 } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleButton, OrDivider } from "@/components/auth/shared";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/useAuth";
import { destinoSeguro } from "@/lib/utilizacao";
import { CONTATO, LINK_DESENVOLVEDOR, LINK_SUGESTOES } from "@/lib/contato";

export default function Login() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [modo, setModo] = useState<"entrar" | "cadastro" | "recuperar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const destino = destinoSeguro(location.state?.from ?? sessionStorage.getItem("login-destino"));
  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin" aria-label="Carregando" /></div>;
  if (user) return <Navigate to={destino} replace />;
  function trocar(next: typeof modo) { setModo(next); setErro(""); setAviso(""); setSenha(""); }
  async function enviar(e: FormEvent) {
    e.preventDefault(); setOcupado(true); setErro(""); setAviso("");
    sessionStorage.setItem("login-destino", destino);
    try {
      if (modo === "recuperar") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setAviso("Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha.");
      } else if (modo === "cadastro") {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password: senha, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { display_name: nome.trim() } } });
        if (error) throw error;
        setAviso("Confira seu e-mail e confirme a conta antes de entrar. Se já tiver uma conta, use Entrar ou recupere sua senha.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
        if (error) throw error;
      }
    } catch { setErro(modo === "entrar" ? "Não foi possível entrar. Confira e-mail, senha e a confirmação da conta." : "Não foi possível concluir. Verifique os dados e tente novamente."); }
    finally { setOcupado(false); }
  }
  async function social(provider: "google" | "lovable") {
    setErro(""); setOcupado(true); sessionStorage.setItem("login-destino", destino);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) setErro("Não foi possível entrar. Tente novamente.");
    } catch { setErro("Não foi possível entrar. Tente novamente."); }
    finally { setOcupado(false); }
  }
  return <main className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-4">
    <Card className="w-full max-w-md shadow-card">
      <CardHeader className="text-center"><Activity className="mx-auto h-10 w-10 text-primary" /><CardTitle>NotariSIGTAP-QT</CardTitle><p className="text-muted-foreground text-sm">Entre com sua conta para utilizar o sistema.</p></CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-secondary p-3 text-xs text-muted-foreground">Registramos sua conta, datas de acesso, áreas utilizadas e quantidade de PDFs gerados. Apenas a administradora consulta esses registros. Não guardamos suas pesquisas, dados de pacientes ou conteúdo dos relatórios.</div>
        <h2 className="font-semibold">{modo === "entrar" ? "Entrar" : modo === "cadastro" ? "Criar conta" : "Recuperar senha"}</h2>
        {modo !== "recuperar" && <><GoogleButton disabled={ocupado} onClick={() => social("google")} /><Button type="button" variant="outline" className="w-full h-11 gap-2" disabled={ocupado} onClick={() => social("lovable")}><LovableMark />Continuar com Lovable</Button><OrDivider /></>}
        <form onSubmit={enviar} className="space-y-3">
          {modo === "cadastro" && <div className="space-y-1"><Label htmlFor="nome">Nome</Label><Input id="nome" autoComplete="name" required maxLength={100} value={nome} onChange={e => setNome(e.target.value)} /></div>}
          <div className="space-y-1"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></div>
          {modo !== "recuperar" && <div className="space-y-1"><Label htmlFor="senha">Senha</Label><Input id="senha" type="password" autoComplete={modo === "cadastro" ? "new-password" : "current-password"} minLength={modo === "cadastro" ? 8 : undefined} required value={senha} onChange={e => setSenha(e.target.value)} />{modo === "cadastro" && <p className="text-xs text-muted-foreground">Use pelo menos 8 caracteres.</p>}</div>}
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}{aviso && <p role="status" className="text-sm text-primary">{aviso}</p>}
          <Button className="w-full" disabled={ocupado}>{ocupado && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}{modo === "entrar" ? "Entrar com e-mail" : modo === "cadastro" ? "Cadastrar" : "Enviar link de recuperação"}</Button>
        </form>
        <div className="flex flex-wrap justify-center gap-2"><Button variant="ghost" onClick={() => trocar(modo === "entrar" ? "cadastro" : "entrar")}>{modo === "entrar" ? "Criar conta" : "Voltar para entrar"}</Button>{modo === "entrar" && <Button variant="ghost" onClick={() => trocar("recuperar")}>Esqueci minha senha</Button>}</div>
      </CardContent>
    </Card>
    <p className="text-xs text-muted-foreground text-center max-w-md">
      Sugestões e críticas:{" "}
      <a href={LINK_SUGESTOES} className="font-medium text-primary hover:underline">{CONTATO.email}</a>
      {" · "}
      <a href={LINK_DESENVOLVEDOR} className="text-primary hover:underline">Fale com o desenvolvedor</a>
    </p>
  </main>;
}
