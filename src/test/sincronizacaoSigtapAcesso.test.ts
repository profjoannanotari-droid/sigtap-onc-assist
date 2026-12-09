import { beforeEach, describe, expect, it, vi } from "vitest";
const { getSession, from, chamar, aplicar } = vi.hoisted(() => ({ getSession: vi.fn(), from: vi.fn(), chamar: vi.fn(), aplicar: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession }, from } }));
vi.mock("@/lib/lovableFunctions", () => ({ chamarFuncaoCloud: chamar }));
vi.mock("@/lib/referenciasSigtap", () => ({ aplicarReferenciasSigtap: aplicar }));
import { carregarBaseMaisRecente } from "@/lib/sincronizacaoSigtap";
describe("Leitura autenticada da base SIGTAP", () => {
  beforeEach(() => { vi.clearAllMocks(); chamar.mockResolvedValue({ autorizado: true }); });
  it("não consulta nem recebe referências sem sessão", async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    await expect(carregarBaseMaisRecente()).rejects.toThrow("Login necessário");
    expect(from).not.toHaveBeenCalled(); expect(chamar).not.toHaveBeenCalled();
  });
  it("entrega a referência autenticada antes de consultar a competência nova", async () => {
    getSession.mockResolvedValue({ data: { session: { user: { id: "conta" } } } });
    const consulta = { select: vi.fn(), order: vi.fn(), limit: vi.fn() };
    consulta.select.mockReturnValue(consulta); consulta.order.mockReturnValue(consulta); consulta.limit.mockResolvedValue({ data: [] }); from.mockReturnValue(consulta);
    await carregarBaseMaisRecente(1);
    expect(chamar).toHaveBeenCalledWith("referencias-sigtap", { method: "GET" });
    expect(aplicar).toHaveBeenCalledWith({ autorizado: true }); expect(from).toHaveBeenCalledWith("sigtap_bases");
  });
  it("não aplica dados de uma sessão encerrada durante a consulta", async () => {
    getSession.mockResolvedValueOnce({ data: { session: { user: { id: "conta" } } } }).mockResolvedValueOnce({ data: { session: null } });
    await expect(carregarBaseMaisRecente()).rejects.toThrow("Login necessário"); expect(aplicar).not.toHaveBeenCalled(); expect(from).not.toHaveBeenCalled();
  });
});
