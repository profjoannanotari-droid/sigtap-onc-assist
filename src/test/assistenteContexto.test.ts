import { it, expect } from "vitest";
import { montarContexto } from "@/lib/assistenteContexto";

it("pedido de hormonioterapia de mama C50 traz só e todos os 9 procedimentos de hormonioterapia de mama", () => {
  const c = montarContexto("todos os procedimentos de hormonioterapia de mama c50 com todas as informações");
  expect(c.procedimentos).toHaveLength(9);
  expect(c.procedimentos.every((p) => p.nome.startsWith("HORMONIOTERAPIA DO CARCINOMA DE MAMA"))).toBe(true);
});
