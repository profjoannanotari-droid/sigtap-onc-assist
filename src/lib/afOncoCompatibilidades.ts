import { compatibilidades } from "@/data/compatibilidade";
import { buscarPorCodigo, type Procedimento } from "@/data/sigtap";

export function listarVinculosAfOnco() {
  const vistos = new Set<string>();
  const vinculos = [];
  for (const [origem, regras] of Object.entries(compatibilidades)) {
    for (const regra of regras) {
      const a = origem.padStart(10, "0");
      const b = regra.codigo.padStart(10, "0");
      const codigo0304 = a.startsWith("0304") && b.startsWith("0605") ? a
        : b.startsWith("0304") && a.startsWith("0605") ? b : null;
      if (!codigo0304 || !/compativel|compatível/i.test(regra.categoria) || /excludente|incompat/i.test(regra.categoria)) continue;
      const codigo0605 = a.startsWith("0605") ? a : b;
      const chave = `${codigo0304}|${codigo0605}|${regra.categoria}|${regra.quantidade}|${regra.desde}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const procedimento = buscarPorCodigo(codigo0304);
      const medicamento = buscarPorCodigo(codigo0605);
      vinculos.push({
        codigo0304, codigo0605, procedimento, medicamento,
        nome0304: procedimento?.nome ?? (b === codigo0304 ? regra.nome : codigo0304),
        nome0605: medicamento?.nome ?? (b === codigo0605 ? regra.nome : codigo0605),
        principal: a, secundario: b,
        categoria: regra.categoria, quantidade: regra.quantidade, desde: regra.desde,
      });
    }
  }
  return vinculos.sort((a, b) => a.codigo0304.localeCompare(b.codigo0304) || a.codigo0605.localeCompare(b.codigo0605));
}

export type VinculoAfOnco = ReturnType<typeof listarVinculosAfOnco>[number];
export type { Procedimento };