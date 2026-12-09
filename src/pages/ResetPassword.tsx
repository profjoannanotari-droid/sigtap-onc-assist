import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default function ResetPassword() {
  const { user, loading } = useAuth();
  const [recovery, setRecovery] = useState(window.location.hash.includes("type=recovery"));
  const [current, setCurrent] = useState(""); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [done, setDone] = useState(false);
  useEffect(() => { const { data } = supabase.auth.onAuthStateChange(event => { if (event === "PASSWORD_RECOVERY") setRecovery(true); }); return () => data.subscription.unsubscribe(); }, []);
  async function submit(e: FormEvent) { e.preventDefault(); setError(""); if (password !== confirm) { setError("As senhas não conferem."); return; } setBusy(true);
    const { error } = await supabase.auth.updateUser({ password, ...(!recovery ? { current_password: current } : {}) }); setBusy(false);
    if (error) setError("Não foi possível alterar a senha. Confira o link ou a senha atual."); else setDone(true);
  }
  return <main className="min-h-screen bg-background flex items-center justify-center p-4"><Card className="w-full max-w-md"><CardHeader><CardTitle>Redefinir senha</CardTitle></CardHeader><CardContent className="space-y-4">
    {loading ? <p>Verificando link…</p> : !user ? <p role="alert">O link expirou ou não é válido. Solicite outro na tela de entrada.</p> : done ? <p role="status">Senha alterada com sucesso.</p> : <form onSubmit={submit} className="space-y-3">
      {!recovery && <div><Label htmlFor="current">Senha atual</Label><Input id="current" type="password" autoComplete="current-password" required value={current} onChange={e => setCurrent(e.target.value)} /></div>}
      <div><Label htmlFor="new">Nova senha</Label><Input id="new" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></div>
      <div><Label htmlFor="confirm">Confirmar nova senha</Label><Input id="confirm" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)} /></div>
      {error && <p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy}>Salvar nova senha</Button>
    </form>}<Button asChild variant="outline"><Link to="/auth">Voltar para entrar</Link></Button>
  </CardContent></Card></main>;
}
