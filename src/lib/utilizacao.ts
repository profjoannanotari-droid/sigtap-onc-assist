import { supabase } from "@/integrations/supabase/client";

export const AREAS_USO: Record<string, string> = {
  "/": "Pesquisa SIGTAP", "/cid": "Pesquisar CID", "/estadiamento": "Estadiamento",
  "/precisao": "Precisão", "/esquemas": "Esquemas", "/af-onco": "AF-Onco",
  "/analise": "Análise", "/compatibilidade": "Compatibilidade", "/comparativo": "Comparativo",
  "/atualizacoes": "Atualizações", "/assistente": "Assistente", "/auditoria": "Auditoria",
  "/admin": "Administração", "/utilizacao": "Utilização",
};
export function destinoSeguro(value: unknown): string {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(AREAS_USO, value) ? value : "/";
}
// No search terms, report names, query strings or patient information are accepted.
export async function registrarUso(area: string, tipo: "page" | "pdf", id = crypto.randomUUID()): Promise<boolean> {
  if (!Object.prototype.hasOwnProperty.call(AREAS_USO, area)) return false;
  const { error } = await supabase.rpc("record_usage", { _area: area, _event_type: tipo, _event_id: id });
  return !error;
}
export function mesBrasilia(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).formatToParts(date);
  return `${parts.find(p => p.type === "year")!.value}-${parts.find(p => p.type === "month")!.value}`;
}
