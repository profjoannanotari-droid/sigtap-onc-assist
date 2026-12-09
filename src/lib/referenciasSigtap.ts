import { aplicarBaseNuvem, aplicarReferenciasCids, type CID, type Procedimento, indicacoes, capitulosCid } from "@/data/sigtap";
import { aplicarCompatibilidadesNuvem, type Compatibilidade } from "@/data/compatibilidade";
import { cidDescricoesOficiais } from "@/data/cidOficial";
import { nomesProcedimentoOficial } from "@/data/nomesProcedimentoOficial";
import { atualizacaoInfo, mudancasCompatibilidadeDetalhe, mudancasProcedimentos } from "@/data/atualizacao";

export interface ReferenciasSigtap {
  cids: CID[];
  cbos: Record<string, string>;
  indicacoes: typeof indicacoes;
  capitulos: typeof capitulosCid;
  procedimentos: Procedimento[];
  compatibilidades: Record<string, Compatibilidade[]>;
  cidDescricoesOficiais: Record<string, string>;
  nomesProcedimentoOficial: Record<string, string>;
  atualizacao: { atualizacaoInfo: typeof atualizacaoInfo; mudancasCompatibilidadeDetalhe: typeof mudancasCompatibilidadeDetalhe; mudancasProcedimentos: typeof mudancasProcedimentos };
}
function substituir(alvo: Record<string, string>, dados: Record<string, string>) {
  for (const chave of Object.keys(alvo)) delete alvo[chave];
  Object.assign(alvo, dados);
}
export function aplicarReferenciasSigtap(dados: ReferenciasSigtap) {
  aplicarReferenciasCids(dados);
  aplicarBaseNuvem(dados.procedimentos);
  aplicarCompatibilidadesNuvem(dados.compatibilidades);
  substituir(cidDescricoesOficiais, dados.cidDescricoesOficiais);
  substituir(nomesProcedimentoOficial, dados.nomesProcedimentoOficial);
  Object.assign(atualizacaoInfo, dados.atualizacao.atualizacaoInfo);
  mudancasCompatibilidadeDetalhe.splice(0, mudancasCompatibilidadeDetalhe.length, ...dados.atualizacao.mudancasCompatibilidadeDetalhe);
  mudancasProcedimentos.splice(0, mudancasProcedimentos.length, ...dados.atualizacao.mudancasProcedimentos);
}
export function limparReferenciasSigtap() {
  aplicarReferenciasCids({ cids: [], cbos: {}, indicacoes: [], capitulos: [] });
  aplicarBaseNuvem([]);
  aplicarCompatibilidadesNuvem({});
  substituir(cidDescricoesOficiais, {});
  substituir(nomesProcedimentoOficial, {});
  mudancasCompatibilidadeDetalhe.splice(0);
  mudancasProcedimentos.splice(0);
}
