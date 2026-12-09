import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, from } = vi.hoisted(() => ({ getSession: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession }, from } }));
vi.mock("@/data/sigtap", () => ({ aplicarBaseNuvem: vi.fn() }));
vi.mock("@/data/compatibilidade", () => ({ aplicarCompatibilidadesNuvem: vi.fn() }));
vi.mock("@/data/atualizacao", () => ({ atualizacaoInfo: { competencia: "11/2026", versaoImportador: 1 } }));
import { carregarBaseMaisRecente } from "@/lib/sincronizacaoSigtap";

describe("Leitura autenticada da base SIGTAP", () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it("não consulta a base sem sessão", async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    await carregarBaseMaisRecente();
    expect(from).not.toHaveBeenCalled();
  });
  it("consulta a base quando existe sessão", async () => {
    getSession.mockResolvedValue({ data: { session: { user: { id: "conta" } } } });
    const consulta = { select: vi.fn(), order: vi.fn(), limit: vi.fn() };
    consulta.select.mockReturnValue(consulta);
    consulta.order.mockReturnValue(consulta);
    consulta.limit.mockResolvedValue({ data: [] });
    from.mockReturnValue(consulta);
    await carregarBaseMaisRecente(1);
    expect(from).toHaveBeenCalledWith("sigtap_bases");
    expect(consulta.limit).toHaveBeenCalledWith(5);
  });
});