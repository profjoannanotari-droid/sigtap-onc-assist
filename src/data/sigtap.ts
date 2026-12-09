// Base SIGTAP - Subgrupos 0304 (Tratamento em Oncologia) e 0605 (Assistência Farmacêutica em Oncologia)
// Dados carregados em memória somente após validação da conta pelo serviço.

export interface CID {
  codigo: string;
  descricao: string;
}

export interface Procedimento {
  codigo: string;
  nome: string;
  descricao: string;
  valor: number;
  cbosCompativeis: string[];
  cidsCompativeis: string[];
  idadeMinima?: string;
  idadeMaxima?: string;
  sexo?: string;
  subgrupo: string;
}

export const cbosNomes: Record<string, string> = {};

export const indicacoes: { codigo: string; nome: string }[] = [];

export const cidsOnco: CID[] = [];

export function filtrarCids(termo: string): CID[] {
  const t = termo.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const tNorm = termo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return cidsOnco.filter((c) => {
    const codNorm = c.codigo.replace(".", "");
    const descNorm = c.descricao.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return codNorm.includes(t) || descNorm.includes(tNorm);
  }).slice(0, 20);
}

export const capitulosCid: { codigo: string; nome: string; prefixos: string[] }[] = [];

export function cidsPorCapitulo(prefixos: string[]): CID[] {
  return cidsOnco.filter((c) => prefixos.some((p) => c.codigo.startsWith(p)));
}

export function buscarCidExato(codigo: string): CID | undefined {
  const norm = codigo.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cidsOnco.find((c) => c.codigo.toUpperCase().replace(/[^A-Z0-9]/g, "") === norm);
}

const procedimentos: Procedimento[] = [];

export function buscarProcedimentos(cidBusca: string, indicacao?: string): Procedimento[] {
  const cidNorm = cidBusca.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return procedimentos.filter((p) => {
    const matchSubgrupo = !indicacao || p.subgrupo === indicacao;
    const matchCid = p.cidsCompativeis.some((c) => {
      const cNorm = c.toUpperCase().replace(/[^A-Z0-9]/g, "");
      return cNorm === cidNorm || cidNorm.startsWith(cNorm) || cNorm.startsWith(cidNorm);
    });
    return matchSubgrupo && matchCid;
  });
}

export function indicacoesCompativeis(cidBusca: string): string[] {
  if (!cidBusca) return [];
  const cidNorm = cidBusca.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const subgrupos = new Set<string>();
  for (const p of procedimentos) {
    const matchCid = p.cidsCompativeis.some((c) => {
      const cNorm = c.toUpperCase().replace(/[^A-Z0-9]/g, "");
      return cNorm === cidNorm || cidNorm.startsWith(cNorm) || cNorm.startsWith(cidNorm);
    });
    if (matchCid) subgrupos.add(p.subgrupo);
  }
  return Array.from(subgrupos);
}

export function buscarPorCodigo(codigo: string): Procedimento | undefined {
  const norm = codigo.replace(/[^0-9]/g, "").replace(/^0+/, "");
  return procedimentos.find((p) => p.codigo === norm);
}

export function listarProcedimentos(): Procedimento[] {
  return procedimentos;
}

export function filtrarProcedimentos(texto: string): Procedimento[] {
  const textoLower = texto.toLowerCase();
  const numOnly = texto.replace(/[^0-9]/g, "").replace(/^0+/, "");
  if (texto.length < 2) return [];
  return procedimentos.filter((p) =>
    (numOnly.length >= 2 && (p.codigo.includes(numOnly) || p.codigo.startsWith(numOnly))) ||
    p.nome.toLowerCase().includes(textoLower)
  ).slice(0, 20);
}
// Substitui os dois subgrupos em memória por uma competência baixada do DATASUS.
// Mantém a descrição compilada apenas quando o arquivo oficial não trouxer esse campo.
export function aplicarBaseNuvem(novos: (Omit<Procedimento, "descricao"> & { descricao?: string })[]) {
  const desc = new Map(procedimentos.map((p) => [p.codigo, p.descricao]));
  const foraDoRecorte = procedimentos.filter((p) => !p.subgrupo.startsWith("0304") && !p.subgrupo.startsWith("0605"));
  const lista: Procedimento[] = novos.map((p) => ({ ...p, descricao: p.descricao || desc.get(p.codigo) || "" }));
  procedimentos.splice(0, procedimentos.length, ...lista, ...foraDoRecorte);
}

export function aplicarReferenciasCids(dados: { cids: CID[]; cbos: Record<string, string>; indicacoes: typeof indicacoes; capitulos: typeof capitulosCid }) {
  cidsOnco.splice(0, cidsOnco.length, ...dados.cids);
  for (const chave of Object.keys(cbosNomes)) delete cbosNomes[chave];
  Object.assign(cbosNomes, dados.cbos);
  indicacoes.splice(0, indicacoes.length, ...dados.indicacoes);
  capitulosCid.splice(0, capitulosCid.length, ...dados.capitulos);
}
