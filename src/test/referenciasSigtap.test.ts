import { describe, expect, it, vi } from "vitest";
import { responderReferencias } from "../../supabase/functions/referencias-sigtap/handler";
import { limparReferenciasSigtap } from "@/lib/referenciasSigtap";
import { cidsOnco, listarProcedimentos } from "@/data/sigtap";
import { compatibilidades } from "@/data/compatibilidade";
import { cidDescricoesOficiais } from "@/data/cidOficial";
import { readFileSync } from "node:fs";

describe("Referência SIGTAP protegida", () => {
  it("não entrega procedimentos sem token", async () => {
    const validar = vi.fn(); const response = await responderReferencias(new Request("http://app"), validar, {});
    expect(response.status).toBe(401); expect(await response.json()).toEqual({ error: "Login necessário." }); expect(validar).not.toHaveBeenCalled();
  });
  it("não entrega dados com token inválido ou chave pública", async () => {
    const response = await responderReferencias(new Request("http://app", { headers: { authorization: "Bearer invalido" } }), async () => false, {});
    expect(response.status).toBe(401); expect(await response.json()).not.toHaveProperty("procedimentos");
  });
  it("entrega a base preservada para uma conta validada sem cache público", async () => {
    const response = await responderReferencias(new Request("http://app", { headers: { authorization: "Bearer valido" } }), async () => true, {});
    expect(response.status).toBe(200); expect(response.headers.get("Cache-Control")).toBe("private, no-store"); expect((await response.json()).procedimentos).toHaveLength(216);
  });
  it("limpa referências da memória ao sair da área autenticada", () => {
    expect(listarProcedimentos()).toHaveLength(216); limparReferenciasSigtap();
    expect(listarProcedimentos()).toHaveLength(0); expect(cidsOnco).toHaveLength(0); expect(compatibilidades).toEqual({}); expect(cidDescricoesOficiais).toEqual({});
  });
  it("não inclui a base nos módulos públicos nem importa os dados do servidor", () => {
    for (const name of ["sigtap", "compatibilidade", "cidOficial", "nomesProcedimentoOficial"]) {
      const source = readFileSync(`src/data/${name}.ts`, "utf8");
      expect(source).not.toContain('"304010367"'); expect(source).not.toContain('"C50.0"'); expect(source).not.toContain("supabase/functions");
    }
  });
});
