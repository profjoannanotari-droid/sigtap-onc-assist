import { describe, expect, it } from "vitest";
import { medicamentosAfOnco, montarChecklistAfOnco } from "@/data/afOnco";
import { buscarPorCodigo } from "@/data/sigtap";

describe("AF-Onco — exigências e check-list", () => {
  it("cobre os 11 procedimentos do subgrupo 0605 existentes na base", () => {
    const procedimentos = medicamentosAfOnco.flatMap((m) => m.procedimentos);
    expect(procedimentos).toHaveLength(11);
    expect(new Set(procedimentos.map((p) => p.codigo)).size).toBe(11);
    for (const procedimento of procedimentos) {
      expect(buscarPorCodigo(procedimento.codigo)?.subgrupo).toBe("060501");
    }
  });

  it("mantém os limites mensais específicos das apresentações de Imatinibe", () => {
    const imatinibe = medicamentosAfOnco.find((m) => m.id === "imatinibe")!;
    expect(imatinibe.procedimentos.find((p) => p.codigo === "0605010030")?.limiteMensal).toBe("Até 248 comprimidos/mês");
    expect(imatinibe.procedimentos.find((p) => p.codigo === "0605010080")?.limiteMensal).toBe("Até 62 comprimidos/mês");
  });

  it("distingue as três finalidades de Imatinibe no GIST e suas durações", () => {
    const indicacoes = medicamentosAfOnco.find((m) => m.id === "imatinibe")!.indicacoes;
    expect(indicacoes.find((i) => i.id === "gist-neoadjuvante")?.ciclos).toContain("6–12 meses");
    expect(indicacoes.find((i) => i.id === "gist-adjuvante")?.ciclos).toContain("36 meses");
    expect(indicacoes.find((i) => i.id === "gist-avancado")?.ciclos).toContain("sem número fixo de ciclos");
  });

  it("gera check-list completo para Pertuzumabe com fonte oficial e limite de 1.260 mg", () => {
    const med = medicamentosAfOnco.find((m) => m.id === "pertuzumabe")!;
    const grupos = montarChecklistAfOnco(med.indicacoes[0], med.procedimentos[0]);
    expect(grupos.map((g) => g.id)).toEqual(["inclusao", "exclusao", "exames", "documentos", "prescricao"]);
    expect(grupos.every((g) => g.itens.length > 0)).toBe(true);
    expect(grupos.flatMap((g) => g.itens).some((item) => item.texto.includes("Até 1.260 mg"))).toBe(true);
    expect(med.indicacoes[0].fontes.every((f) => f.url.startsWith("https://www.gov.br/"))).toBe(true);
  });

  it("informa seis ciclos de FCR e mudança de dose do Rituximabe na LLC", () => {
    const rituximabe = medicamentosAfOnco.find((m) => m.id === "rituximabe")!;
    const llc = rituximabe.indicacoes.find((i) => i.id === "llc-primeira")!;
    expect(llc.ciclos).toContain("6 ciclos");
    expect(llc.posologia).toContain("375 mg/m²");
    expect(llc.posologia).toContain("500 mg/m²");
  });
});
