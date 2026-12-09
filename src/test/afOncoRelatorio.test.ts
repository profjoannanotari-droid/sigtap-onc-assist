import { describe, expect, it } from "vitest";
import { medicamentosAfOnco } from "@/data/afOnco";
import { montarRelatorioCompletoAfOnco } from "@/lib/afOncoRelatorio";

describe("Relatório completo AF-Onco", () => {
  it("exporta todos os medicamentos, apresentações e indicações, com as 30 regras sem duplicação", () => {
    const relatorio = montarRelatorioCompletoAfOnco();
    expect(relatorio.badges).toContain("8 medicamentos");
    expect(relatorio.badges).toContain("11 apresentações");
    const indicacoes = relatorio.secoes.filter((s) => s.titulo?.startsWith("Indicação clínica "));
    expect(indicacoes).toHaveLength(medicamentosAfOnco.reduce((n, m) => n + m.indicacoes.length, 0));
    const tabelas = relatorio.secoes.filter((s) => s.tipo === "tabela" && s.titulo === "Códigos compatíveis e indicação da QT");
    expect(tabelas.reduce((n, s) => n + (s.tipo === "tabela" ? s.linhas.length : 0), 0)).toBe(30);
    expect(relatorio.contextoIA).toBeNull();
  });
  it("inclui cada campo clínico e cada fonte sem cortes", () => {
    const relatorio = montarRelatorioCompletoAfOnco("imatinibe");
    const med = medicamentosAfOnco.find((m) => m.id === "imatinibe")!;
    const textos = relatorio.secoes.flatMap((s) => s.tipo === "lista" ? s.itens : s.tipo === "paragrafo" ? [s.texto] : s.tipo === "kv" ? s.itens.map((i) => i.valor) : []);
    for (const i of med.indicacoes) {
      for (const valor of [...i.criteriosInclusao, ...i.criteriosExclusao, ...i.exames, ...i.documentos, ...i.alertas, i.posologia, i.ciclos, i.cids, i.intencao]) expect(textos).toContain(valor);
      for (const fonte of i.fontes) expect(textos.some((t) => t.includes(fonte.url) && t.includes(fonte.referencia))).toBe(true);
    }
    expect(relatorio.secoes.filter((s) => s.titulo === "Apresentação e limite de dispensação")).toHaveLength(2);
  });
  it("restringe o PDF individual ao medicamento escolhido e mantém os papéis oficiais", () => {
    const relatorio = montarRelatorioCompletoAfOnco("pertuzumabe");
    expect(relatorio.badges).toContain("1 medicamento");
    const tabelas = relatorio.secoes.filter((s) => s.tipo === "tabela" && s.titulo === "Códigos compatíveis e indicação da QT");
    expect(tabelas).toHaveLength(1);
    const tabela = tabelas[0];
    if (tabela.tipo !== "tabela") throw new Error("Tabela esperada");
    expect(tabela.linhas.length).toBeGreaterThan(0);
    for (const linha of tabela.linhas) {
      const celulas = linha as string[];
      expect(celulas[1]).toContain("06.05.01.009-9");
      expect(celulas[2]).toContain("Principal: 03.04.");
      expect(celulas[2]).toContain("Secundário/vinculado: 06.05.01.009-9");
    }
  });
});