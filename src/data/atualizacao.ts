// Auto-gerado pelo script de atualização SIGTAP — não editar manualmente.
// Comparação entre competência anterior (10/2026) e atual (11/2026).

export const atualizacaoInfo = {
  competencia: "11/2026",
  competenciaAnterior: "10/2026",
  mesNome: "Novembro/2026",
  dataAtualizacao: "08/11/2026",
  totalProcedimentos: 216,
  versaoImportador: 2,
} as const;

export interface MudancaProcedimento {
  codigo: string;
  nome: string;
  tipo: "adicionado" | "removido" | "valor" | "nome" | "cids" | "cbos" | "idade" | "sexo";
  detalhe: string;
}

export const mudancasProcedimentos: MudancaProcedimento[] = [

];

export interface MudancaCompatibilidade {
  codigo: string;
  nome: string;
  incluidas: string[];
  removidas: string[];
  quantidade: string[];
}

export const mudancasCompatibilidadeDetalhe: MudancaCompatibilidade[] = [];

export const mudancasCompatibilidades = {
  novosProcedimentosComCompat: 0,
  procedimentosSemCompatAgora: 0,
  procedimentosComCompatModificada: 28,
} as const;

export const resumoMudancas = {
  adicionados: 0,
  removidos: 0,
  valorAlterado: 0,
  nomeAlterado: 0,
  cidsAlterado: 0,
  cbosAlterado: 0,
  compatAlterado: 28,
} as const;
