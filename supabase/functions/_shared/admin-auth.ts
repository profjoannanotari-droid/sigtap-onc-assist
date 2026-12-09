// Confere no servidor se quem chama é uma administradora (papel admin em user_roles).
import { createClient } from "npm:@supabase/supabase-js@2";

export async function exigirAdministradora(req: Request): Promise<{ ok: true } | { ok: false; status: number; erro: string }> {
  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token) return { ok: false, status: 401, erro: "Login necessário." };
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: u, error } = await sb.auth.getUser(token);
  if (error || !u?.user) return { ok: false, status: 401, erro: "Login necessário." };
  const { data } = await sb.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
  if (!data) return { ok: false, status: 403, erro: "Acesso exclusivo da administradora." };
  return { ok: true };
}
