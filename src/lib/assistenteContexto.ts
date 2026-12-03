// Recupera do próprio sistema os dados relevantes para a pergunta do assistente.
// O modelo só recebe (e só pode citar) o que sai daqui.
import { listarProcedimentos, buscarPorCodigo, buscarProcedimentos, cbosNomes, type Procedimento } from "@/data/sigtap";
import { getCompatibilidades } from "@/data/compatibilidade";
import { formasOrganizacao } from "@/data/formasOrganizacao";
import { atualizacaoInfo } from "@/data/atualizacao";

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PARADAS = new Set(["quais","qual","sobre","para","como","quando","onde","relatorio","procedimento","procedimentos","sigtap","gere","gerar","fazer","todos","todas","entre","pelo","pela","esses","estes","com","sem","que","dos","das","uma","sus","base"]);

export interface ContextoAssistente {
  texto: string;
  procedimentos: Procedimento[];
  codigosValidos: Set<string>;
}

export function montarContexto(pergunta: string, limite = 30): ContextoAssistente {
  const todos = listarProcedimentos();
  const escolhidos = new Map<string, Procedimento>();
  const add = (p?: Procedimento) => { if (p && escolhidos.size < limite) escolhidos.set(p.codigo, p); };

  for (const m of pergunta.match(/\d{9,10}/g) ?? []) add(buscarPorCodigo(m));
  for (const m of pergunta.match(/\b0?(304|605)\d{2}\b/g) ?? []) {
    const curto = m.replace(/^0/, "");
    todos.filter((p) => p.codigo.startsWith(curto)).forEach(add);
  }
  for (const m of pergunta.toUpperCase().match(/\b[C-D]\d{2}(\.?\d)?\b/g) ?? []) buscarProcedimentos(m).forEach(add);

  const termos = semAcento(pergunta).split(/[^a-z0-9]+/).filter((t) => t.length >= 4 && !PARADAS.has(t));
  if (termos.length) {
    todos
      .map((p) => {
        const nome = semAcento(p.nome), desc = semAcento(p.descricao ?? "");
        const pts = termos.reduce((s, t) => s + (nome.includes(t) ? 3 : 0) + (desc.includes(t) ? 1 : 0), 0);
        return { p, pts };
      })
      .filter((x) => x.pts > 0)
      .sort((a, b) => b.pts - a.pts)
      .forEach((x) => add(x.p));
  }

  const procedimentos = [...escolhidos.values()];
  const codigosValidos = new Set<string>(todos.map((p) => p.codigo));
  const linhas: string[] = [
    `Competência SIGTAP em uso: ${atualizacaoInfo.competencia} (atualizada em ${atualizacaoInfo.dataAtualizacao}); total de ${todos.length} procedimentos nos subgrupos 0304 e 0605.`,
    `Formas de organização: ${formasOrganizacao.map((f) => `${f.codigo} ${f.nome} (${todos.filter((p) => p.codigo.startsWith(f.curto)).length} proc.)`).join("; ")}.`,
  ];

  if (procedimentos.length === 0) {
    linhas.push("Nenhum procedimento específico identificado na pergunta. Lista resumida da base (código | nome | valor):");
    todos.forEach((p) => linhas.push(`${p.codigo} | ${p.nome} | R$ ${p.valor.toFixed(2)}`));
  } else {
    linhas.push(`Procedimentos relevantes encontrados (${procedimentos.length}):`);
    for (const p of procedimentos) {
      const compat = getCompatibilidades(p.codigo);
      compat.forEach((c) => codigosValidos.add(c.codigo));
      linhas.push([
        `### ${p.codigo} — ${p.nome}`,
        `Valor: R$ ${p.valor.toFixed(2)} | Idade: ${p.idadeMinima ?? "-"} a ${p.idadeMaxima ?? "-"} meses | Sexo: ${p.sexo ?? "-"}`,
        `Descrição oficial: ${(p.descricao || "sem descrição").slice(0, 1500)}`,
        `CIDs compatíveis (${p.cidsCompativeis.length}): ${p.cidsCompativeis.slice(0, 80).join(", ")}${p.cidsCompativeis.length > 80 ? "…" : ""}`,
        `CBOs: ${p.cbosCompativeis.map((c) => `${c} ${cbosNomes[c] ?? ""}`.trim()).join("; ") || "-"}`,
        `Compatibilidades (${compat.length}): ${compat.slice(0, 40).map((c) => `${c.codigo} ${c.nome} [${c.categoria}; qtd ${c.quantidade}; desde ${c.desde}]`).join(" || ") || "nenhuma"}`,
      ].join("\n"));
    }
  }
  return { texto: linhas.join("\n"), procedimentos, codigosValidos };
}
