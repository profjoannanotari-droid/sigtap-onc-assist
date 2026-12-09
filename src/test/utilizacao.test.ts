import { describe, expect, it, vi, beforeEach } from "vitest";
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { destinoSeguro, mesBrasilia, registrarUso } from "@/lib/utilizacao";
describe("Registros de utilização", () => {
  beforeEach(() => { rpc.mockReset(); rpc.mockResolvedValue({ error: null }); });
  it("envia apenas área, tipo e identificador sem pesquisa ou paciente", async () => {
    await registrarUso("/af-onco", "pdf", "00000000-0000-4000-8000-000000000001");
    expect(rpc).toHaveBeenCalledWith("record_usage", { _area: "/af-onco", _event_type: "pdf", _event_id: "00000000-0000-4000-8000-000000000001" });
  });
  it("recusa caminhos com pesquisas ou informações não previstas", async () => {
    expect(await registrarUso("/cid?paciente=Nome&cid=C50", "page")).toBe(false);
    expect(await registrarUso("/auth", "page")).toBe(false);
    expect(await registrarUso("__proto__", "page")).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("informa falha quando o registro não foi persistido", async () => {
    rpc.mockResolvedValue({ error: { message: "Login necessário" } });
    expect(await registrarUso("/", "page")).toBe(false);
  });
  it("calcula o mês no horário de Brasília na virada do mês", () => {
    expect(mesBrasilia(new Date("2027-01-01T02:30:00Z"))).toBe("2026-12");
    expect(mesBrasilia(new Date("2027-01-01T03:00:00Z"))).toBe("2027-01");
  });
  it("permite apenas destinos internos conhecidos após login", () => {
    expect(destinoSeguro("/af-onco")).toBe("/af-onco");
    for (const path of ["https://outro.site", "//outro.site", "/auth", "/reset-password", "__proto__", undefined]) expect(destinoSeguro(path)).toBe("/");
  });
});
