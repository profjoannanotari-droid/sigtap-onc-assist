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

export function montarContexto(pergunta: string, limite = 60): ContextoAssistente {
  const todos = listarProcedimentos();
  const escolhidos = new Map<string, Procedimento>();
  const add = (p?: Procedimento) => { if (p && escolhidos.size < limite) escolhidos.set(p.codigo, p); };

  // Códigos explícitos e formas de organização entram sempre
  for (const m of pergunta.match(/\d{9,10}/g) ?? []) add(buscarPorCodigo(m));
  for (const m of pergunta.match(/\b0?(304|605)\d{2}\b/g) ?? []) {
    const curto = m.replace(/^0/, "");
    todos.filter((p) => p.codigo.startsWith(curto)).forEach(add);
  }

  // CID e termos se combinam: com os dois, só entram procedimentos que atendem a ambos
  const cids = pergunta.toUpperCase().match(/\b[C-D]\d{2}(\.?\d)?\b/g) ?? [];
  const porCid = new Set<string>(cids.flatMap((c) => buscarProcedimentos(c).map((p) => p.codigo)));
  const termos = semAcento(pergunta).split(/[^a-z0-9]+/).filter((t) => t.length >= 4 && !PARADAS.has(t));
  const pontos = (p: Procedimento) => {
    const nome = semAcento(p.nome), desc = semAcento(p.descricao ?? "");
    return termos.reduce((s, t) => s + (nome.includes(t) ? 3 : 0) + (desc.includes(t) ? 1 : 0), 0);
  };
  const candidatos = todos
    .filter((p) => !cids.length || porCid.has(p.codigo))
    .map((p) => ({ p, pts: pontos(p) }));
  const comTermo = candidatos.filter((x) => x.pts > 0);
  // Se algum termo casa com o nome, restringe aos que casam no nome (evita ruído vindo só da descrição)
  // e mantém só os que casam com o maior número de termos no nome (ex.: "hormonioterapia" + "mama")
  const noNomeQtd = (p: Procedimento) => termos.filter((t) => semAcento(p.nome).includes(t)).length;
  const maxNome = Math.max(0, ...comTermo.map((x) => noNomeQtd(x.p)));
  const noNome = maxNome ? comTermo.filter((x) => noNomeQtd(x.p) === maxNome) : [];
  const lista = termos.length && comTermo.length ? (noNome.length ? noNome : comTermo) : candidatos;
  lista.sort((a, b) => b.pts - a.pts || a.p.codigo.localeCompare(b.p.codigo)).forEach((x) => add(x.p));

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
        `Descrição oficial: ${p.descricao || "sem descrição"}`,
        `CIDs compatíveis (${p.cidsCompativeis.length}): ${p.cidsCompativeis.join(", ")}`,
        `CBOs: ${p.cbosCompativeis.map((c) => `${c} ${cbosNomes[c] ?? ""}`.trim()).join("; ") || "-"}`,
        `Compatibilidades (${compat.length}):${compat.length ? "" : " nenhuma"}`,
        ...[...new Set(compat.map((c) => c.categoria))].map((cat) => {
          const itens = compat.filter((c) => c.categoria === cat);
          return `  - ${cat} (${itens.length}): ${itens.map((c) => `${c.codigo} ${c.nome}${c.quantidade ? ` [qtd ${c.quantidade}]` : ""} desde ${c.desde}`).join("; ")}`;
        }),
      ].join("\n"));
    }
  }
  return { texto: linhas.join("\n"), procedimentos, codigosValidos };
}
