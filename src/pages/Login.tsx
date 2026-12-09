import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Activity, Loader2, Search, GitCompareArrows, ClipboardCheck, ShieldCheck, ArrowRight, MailCheck } from "lucide-react";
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
  const [confirmacao, setConfirmacao] = useState(false);
  const destino = destinoSeguro(location.state?.from ?? sessionStorage.getItem("login-destino"));
  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin" aria-label="Carregando" /></div>;
  if (user) return <Navigate to={destino} replace />;
  function trocar(next: typeof modo) { setModo(next); setConfirmacao(false); setErro(""); setAviso(""); setSenha(""); }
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
        setConfirmacao(true);
        setSenha("");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
        if (error) throw error;
      }
    } catch { setErro(modo === "entrar" ? "Não foi possível entrar. Confira e-mail, senha e a confirmação da conta." : "Não foi possível concluir. Verifique os dados e tente novamente."); }
    finally { setOcupado(false); }
  }
  async function reenviarConfirmacao() {
    setOcupado(true); setErro(""); setAviso("");
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/auth` } });
      if (error) throw error;
      setAviso("Se a conta ainda precisar de confirmação, você receberá um novo link. Confira também o spam.");
    } catch { setErro("Não foi possível reenviar agora. Aguarde um pouco e tente novamente, ou volte para entrar se já confirmou sua conta."); }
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
  return <main className="min-h-screen bg-background px-4 py-6 sm:px-8 sm:py-10">
    <div className="mx-auto max-w-6xl">
      <header className="mb-5 flex items-center gap-3 sm:mb-8 lg:mb-14">
        <div className="gradient-medical grid h-11 w-11 place-items-center rounded-xl text-primary-foreground"><Activity className="h-6 w-6" aria-hidden="true" /></div>
        <div><p className="font-bold tracking-tight text-foreground">NotariSIGTAP-QT</p><p className="text-xs text-muted-foreground">Apoio à decisão clínica em oncologia</p></div>
      </header>
      <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <section aria-labelledby="beneficios-titulo" className="lg:py-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary"><Activity className="h-3.5 w-3.5" aria-hidden="true" /> SIGTAP • Oncologia • SUS</span>
          <h1 id="beneficios-titulo" className="mt-4 max-w-xl text-2xl font-bold leading-tight tracking-tight sm:mt-5 sm:text-4xl lg:text-5xl">Mais clareza na consulta.<br /><span className="text-primary">Mais apoio na sua rotina.</span></h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-base">Consulte procedimentos oncológicos do SUS, confira compatibilidades e organize informações de referência em um só lugar.</p>
          <div className="mt-7 hidden space-y-5 lg:block">
            {[
              { icon: Search, titulo: "Encontre pelo CID ou procedimento", texto: "Consulte códigos, valores e indicações da base SIGTAP." },
              { icon: GitCompareArrows, titulo: "Confira as compatibilidades", texto: "Veja os vínculos entre procedimentos dos subgrupos 0304 e 0605." },
              { icon: ClipboardCheck, titulo: "Tenha referências para a AF-Onco", texto: "Acesse requisitos, fontes oficiais e relatórios em PDF." },
            ].map(({ icon: Icon, titulo, texto }) => <div key={titulo} className="flex gap-3.5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></div><div><h2 className="text-sm font-semibold">{titulo}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{texto}</p></div></div>)}
          </div>
          <div className="mt-7 hidden items-start gap-2 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground lg:flex"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><p>Entre uma vez e navegue pelas áreas gerais enquanto sua sessão estiver ativa. O sistema apoia a consulta e não substitui o julgamento clínico.</p></div>
        </section>
        <Card className="w-full rounded-2xl shadow-elevated">
          <CardHeader className="pb-5"><CardTitle className="text-xl sm:text-2xl">{confirmacao ? "Confirme seu e-mail" : modo === "entrar" ? "Bem-vindo ao NotariSIGTAP-QT" : modo === "cadastro" ? "Crie sua conta" : "Recupere seu acesso"}</CardTitle><p className="text-sm leading-relaxed text-muted-foreground">{confirmacao ? "Falta apenas confirmar o endereço para concluir o cadastro." : modo === "entrar" ? "Escolha como entrar e acesse suas ferramentas de consulta." : modo === "cadastro" ? "Use Google ou Lovable, ou cadastre seu e-mail e uma senha. O nome é opcional." : "Informe seu e-mail para receber as instruções de recuperação."}</p></CardHeader>
          <CardContent className="space-y-4">
            {confirmacao ? <section aria-label="Confirmação de cadastro" className="space-y-4">
              <div className="rounded-xl bg-secondary p-4"><MailCheck className="mb-3 h-8 w-8 text-primary" aria-hidden="true" /><p className="text-sm">Confira a caixa de entrada de <strong className="break-all">{email.trim()}</strong>.</p><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground"><li>Abra a mensagem de confirmação e clique no link.</li><li>Volte ao sistema. Se for solicitado, entre com seu e-mail e senha.</li></ol><p className="mt-3 text-xs text-muted-foreground">Não encontrou? Confira o spam. Se já tiver conta, use a opção de entrar.</p></div>
              {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
              {aviso && <p role="status" className="text-sm text-primary">{aviso}</p>}
              <Button className="w-full h-11" onClick={() => trocar("entrar")} disabled={ocupado}>Já confirmei, entrar</Button>
              <Button variant="outline" className="w-full h-11" disabled={ocupado} onClick={reenviarConfirmacao}>{ocupado && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Reenviar confirmação</Button>
              <Button variant="link" className="w-full" disabled={ocupado} onClick={() => trocar("cadastro")}>Corrigir meu e-mail</Button>
            </section> : <>
            {modo !== "recuperar" && <><GoogleButton disabled={ocupado} onClick={() => social("google")} /><Button type="button" variant="outline" className="w-full h-11 gap-2.5" disabled={ocupado} onClick={() => social("lovable")}><LovableMark className="h-[18px] w-[18px]" />Continuar com Lovable</Button><OrDivider /></>}
        <form onSubmit={enviar} className="space-y-3">
          {modo === "cadastro" && <div className="space-y-1"><Label htmlFor="nome">Nome (opcional)</Label><Input id="nome" autoComplete="name" maxLength={100} value={nome} onChange={e => setNome(e.target.value)} /></div>}
          <div className="space-y-1"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></div>
          {modo !== "recuperar" && <div className="space-y-1"><Label htmlFor="senha">Senha</Label><Input id="senha" type="password" autoComplete={modo === "cadastro" ? "new-password" : "current-password"} minLength={modo === "cadastro" ? 8 : undefined} required value={senha} onChange={e => setSenha(e.target.value)} />{modo === "cadastro" && <p className="text-xs text-muted-foreground">Use pelo menos 8 caracteres.</p>}</div>}
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}{aviso && <p role="status" className="text-sm text-primary">{aviso}</p>}
          <Button className="w-full h-11 gap-2" disabled={ocupado}>{ocupado && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}{modo === "entrar" ? "Entrar com e-mail" : modo === "cadastro" ? "Cadastrar" : "Enviar link de recuperação"}{!ocupado && <ArrowRight className="h-4 w-4" aria-hidden="true" />}</Button>
        </form>
        <div className="flex flex-wrap items-center justify-center gap-1 text-sm">
          {modo === "entrar" && <span className="text-muted-foreground">Primeira vez aqui?</span>}
          <Button variant="link" disabled={ocupado} onClick={() => trocar(modo === "entrar" ? "cadastro" : "entrar")}>{modo === "entrar" ? "Criar conta" : "Voltar para entrar"}</Button>
          {modo === "entrar" && <Button variant="ghost" className="text-muted-foreground" disabled={ocupado} onClick={() => trocar("recuperar")}>Esqueci minha senha</Button>}
        </div>
        </>}
        <details className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground"><summary className="cursor-pointer font-medium text-foreground">Como cuidamos das suas informações</summary><p className="mt-2 leading-relaxed">Registramos sua conta, datas de acesso, áreas utilizadas e quantidade de PDFs gerados. Apenas a administradora consulta esses registros. Não guardamos suas pesquisas, dados de pacientes ou conteúdo dos relatórios.</p></details>
      </CardContent>
    </Card>
    </div>
    <footer className="mt-8 border-t border-border pt-5 text-center text-xs leading-relaxed text-muted-foreground lg:mt-12">
      <p className="mb-3 lg:hidden">O sistema apoia a consulta e não substitui o julgamento clínico.</p>
      <p>Sugestões e críticas: <a href={LINK_SUGESTOES} className="font-medium text-primary hover:underline break-all">{CONTATO.email}</a></p>
      <a href={LINK_DESENVOLVEDOR} className="mt-1 inline-block text-primary hover:underline">Fale com o desenvolvedor</a>
    </footer>
    </div>
  </main>;
}
