import { describe, expect, it } from "vitest";
import { compatibilidades } from "@/data/compatibilidade";
import { listarVinculosAfOnco } from "@/lib/afOncoCompatibilidades";

describe("AF-Onco — procedimentos 0304 compatíveis com 0605", () => {
  it("inclui todas as 30 regras oficiais, sem duplicar o sentido inverso", () => {
    const vinculos = listarVinculosAfOnco();
    expect(vinculos).toHaveLength(30);
    for (const [origem, regras] of Object.entries(compatibilidades)) {
      for (const regra of regras.filter((r) => r.codigo.padStart(10, "0").startsWith("0605"))) {
        expect(vinculos.some((v) => v.codigo0304 === origem.padStart(10, "0") && v.codigo0605 === regra.codigo.padStart(10, "0") && v.quantidade === regra.quantidade && v.desde === regra.desde)).toBe(true);
      }
    }
  });
  it("mantém o 0304 como principal e a quantidade oficial do Imatinibe 100 mg", () => {
    const vinculo = listarVinculosAfOnco().find((v) => v.codigo0304 === "0304020311" && v.codigo0605 === "0605010030");
    expect(vinculo?.principal).toBe("0304020311");
    expect(vinculo?.secundario).toBe("0605010030");
    expect(vinculo?.quantidade).toBe(248);
    expect(vinculo?.procedimento?.descricao).toBeTruthy();
  });
});