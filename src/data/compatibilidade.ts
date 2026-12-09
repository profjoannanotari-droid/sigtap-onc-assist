// Compatibilidade de Procedimentos - SIGTAP Competência 11/2026 — subgrupos 0304 e 0605

import { buscarPorCodigo } from "./sigtap";

export interface Compatibilidade {
  categoria: string;
  codigo: string;
  nome: string;
  quantidade: number;
  desde: string;
}

export const compatibilidades: Record<string, Compatibilidade[]> = {};

// Normaliza o código removendo zeros à esquerda e qualquer caractere não numérico
function normalizar(codigo: string): string {
  return codigo.replace(/\D/g, "").replace(/^0+/, "");
}

// Índice reverso: para cada procedimento "B" listado dentro do array de "A",
// registra "A" como compatibilidade equivalente de "B".
// As categorias do SIGTAP (Excludente, Concomitantes, Compativel Principal×Secundário)
// são simétricas no nível Principal×Principal, então podem ser espelhadas diretamente.
// Para Principal×Secundário invertemos para Secundário×Principal apenas no rótulo.
function construirIndiceReverso(): Record<string, Compatibilidade[]> {
  const idx: Record<string, Compatibilidade[]> = {};
  // Cache de nomes oficiais quando o procedimento "A" aparece como chave em outro registro
  const nomesPorCodigo: Record<string, string> = {};
  for (const [codA, lista] of Object.entries(compatibilidades)) {
    for (const item of lista) {
      if (!nomesPorCodigo[item.codigo]) nomesPorCodigo[item.codigo] = item.nome;
    }
    if (!nomesPorCodigo[codA]) {
      // Tenta achar o nome em qualquer outra ocorrência
      const ocorrencia = Object.values(compatibilidades)
        .flat()
        .find((c) => normalizar(c.codigo) === normalizar(codA));
      if (ocorrencia) nomesPorCodigo[codA] = ocorrencia.nome;
    }
  }
  for (const [codA, lista] of Object.entries(compatibilidades)) {
    for (const item of lista) {
      const codB = normalizar(item.codigo);
      if (!idx[codB]) idx[codB] = [];
      // Inverte rótulo de Principal×Secundário (a relação reversa enxerga o secundário compatível)
      let categoriaInvertida = item.categoria;
      if (item.categoria.includes("Principal) x APAC (Proc. Secundário)")) {
        categoriaInvertida = item.categoria.replace(
          "APAC (Proc. Principal) x APAC (Proc. Secundário)",
          "APAC (Proc. Secundário) x APAC (Proc. Principal)"
        );
      }
      idx[codB].push({
        categoria: categoriaInvertida,
        codigo: codA,
        nome: nomesPorCodigo[codA] || buscarPorCodigo(codA)?.nome || codA,
        quantidade: item.quantidade,
        desde: item.desde,
      });
    }
  }
  return idx;
}

let indiceReverso = construirIndiceReverso();

/** Substitui os vínculos pela competência baixada e refaz também o índice reverso. */
export function aplicarCompatibilidadesNuvem(novas: Record<string, Compatibilidade[]>) {
  for (const codigo of Object.keys(compatibilidades)) delete compatibilidades[codigo];
  Object.assign(compatibilidades, novas);
  indiceReverso = construirIndiceReverso();
}

export function getCompatibilidades(codigoProcedimento: string): Compatibilidade[] {
  const norm = normalizar(codigoProcedimento);
  const diretas = compatibilidades[norm] || [];
  const reversas = indiceReverso[norm] || [];
  // Deduplica por (categoria + codigo)
  const vistos = new Set<string>();
  const merged: Compatibilidade[] = [];
  for (const c of [...diretas, ...reversas]) {
    const chave = `${c.categoria}|${normalizar(c.codigo)}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    merged.push(c);
  }
  return merged;
}