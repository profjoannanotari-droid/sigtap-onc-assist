import { referencias } from "./dados.ts";

export async function responderReferencias(req: Request, validar: (token: string) => Promise<boolean>, cors: Record<string, string>) {
  const headers = { ...cors, "Content-Type": "application/json", "Cache-Control": "private, no-store", Vary: "Authorization, Origin" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET" && req.method !== "POST") return new Response(JSON.stringify({ error: "Método não permitido." }), { status: 405, headers });
  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token || !await validar(token)) return new Response(JSON.stringify({ error: "Login necessário." }), { status: 401, headers });
  return new Response(JSON.stringify(referencias), { headers });
}
