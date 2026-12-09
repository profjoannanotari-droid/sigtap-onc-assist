import { AF_ONCO_REVISAO, FONTES_AF_ONCO_GERAIS, medicamentosAfOnco, type MedicamentoAfOnco } from "@/data/afOnco";
import { buscarPorCodigo, cbosNomes, indicacoes, type Procedimento } from "@/data/sigtap";
import { atualizacaoInfo } from "@/data/atualizacao";
import { listarVinculosAfOnco } from "@/lib/afOncoCompatibilidades";
import type { RelatorioInput, SecaoRelatorio } from "@/lib/pdfReport";

const formatar = (codigo: string) => codigo.padStart(10, "0").replace(/(\d{2})(\d{2})(\d{2})(\d{3})(\d)/, "$1.$2.$3.$4-$5");
const nomeIndicacaoQt = (p?: Procedimento) => indicacoes.find((i) => p?.subgrupo.startsWith(i.codigo))?.nome ?? "Não informada na base";

function fichaSigtap(p: Procedimento | undefined): SecaoRelatorio[] {
  if (!p) return [{ tipo: "paragrafo", texto: "Ficha detalhada não disponível na competência carregada. Não foram inferidos dados." }];
  return [
    { tipo: "paragrafo", texto: `${formatar(p.codigo)} — ${p.nome}` },
    { tipo: "paragrafo", titulo: "Descrição oficial SIGTAP", texto: p.descricao || "Não informada na base" },
    { tipo: "kv", titulo: "Atributos SIGTAP", itens: [
      { chave: "Valor", valor: p.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) },
      { chave: "Indicação/forma de organização", valor: nomeIndicacaoQt(p) },
      { chave: "Idade mínima", valor: p.idadeMinima || "Não informada" },
      { chave: "Idade máxima", valor: p.idadeMaxima || "Não informada" },
      { chave: "Sexo", valor: p.sexo || "Não informado" },
    ] },
    { tipo: "paragrafo", titulo: "CIDs compatíveis", texto: p.cidsCompativeis.join(", ") || "Não informados" },
    { tipo: "lista", titulo: "CBOs compatíveis", itens: p.cbosCompativeis.length ? p.cbosCompativeis.map((cbo) => `${cbo} — ${cbosNomes[cbo] ?? "Descrição não disponível"}`) : ["Não informados"] },
  ];
}

/** Exports the entire curated scope, independent of search, presentation or intent filters. */
export function montarRelatorioCompletoAfOnco(medicamentoId?: string): RelatorioInput {
  const medicamentos: MedicamentoAfOnco[] = medicamentoId
    ? medicamentosAfOnco.filter((m) => m.id === medicamentoId) : medicamentosAfOnco;
  if (!medicamentos.length) throw new Error("Medicamento não encontrado para o relatório.");
  const codigos0605 = new Set(medicamentos.flatMap((m) => m.procedimentos.map((p) => p.codigo)));
  const vinculos = listarVinculosAfOnco().filter((v) => codigos0605.has(v.codigo0605));
  const totalIndicacoes = medicamentos.reduce((n, m) => n + m.indicacoes.length, 0);
  const secoes: SecaoRelatorio[] = [
    { tipo: "paragrafo", titulo: "Escopo e leitura do relatório", texto: `Reúne integralmente as informações clínicas cadastradas na AF-Onco, sintetizadas dos PCDTs, relatórios Conitec e notas oficiais vinculados, e as regras SIGTAP da competência ${atualizacaoInfo.competencia}. Não é a reprodução integral dos documentos originais. Revisão documental: ${AF_ONCO_REVISAO}. Os filtros de busca, apresentação e intenção da tela não limitam este relatório.` },
    { tipo: "paragrafo", texto: "As indicações clínicas do PCDT e as indicações/formas de organização da quimioterapia no SIGTAP são apresentadas separadamente por medicamento. Um vínculo de cobrança não comprova elegibilidade clínica nem autoriza automaticamente todas as indicações. As regras não definem, por si só, correspondência com cada indicação do PCDT; conferir CID, linha, finalidade, descrição do procedimento e critérios oficiais. Não foram criadas associações clínicas por inferência." },
    { tipo: "tabela", titulo: "Medicamentos incluídos", cabecalho: ["Medicamento", "Códigos 0605", "Indicações clínicas"], linhas: medicamentos.map((m) => [m.nome, m.procedimentos.map((p) => formatar(p.codigo)).join("\n"), m.indicacoes.map((i) => `${i.nome} (${i.intencao})`).join("\n")]), larguras: [22, 23, 55] },
  ];
  for (const [index, med] of medicamentos.entries()) {
    secoes.push({ tipo: "paragrafo", titulo: `Medicamento ${index + 1}`, texto: med.nome });
    for (const apresentacao of med.procedimentos) {
      secoes.push({ tipo: "kv", titulo: "Apresentação e limite de dispensação", itens: [
        { chave: "Código 0605", valor: formatar(apresentacao.codigo) },
        { chave: "Apresentação", valor: apresentacao.apresentacao },
        { chave: "Limite SIGTAP", valor: apresentacao.limiteMensal },
      ] }, ...fichaSigtap(buscarPorCodigo(apresentacao.codigo)));
    }
    for (const [i, indicacao] of med.indicacoes.entries()) {
      secoes.push(
        { tipo: "paragrafo", titulo: `Indicação clínica ${i + 1}`, texto: `${med.nome} — ${indicacao.nome}` },
        { tipo: "kv", itens: [{ chave: "CID-10", valor: indicacao.cids }, { chave: "Intenção terapêutica", valor: indicacao.intencao }] },
        { tipo: "lista", titulo: "Critérios de inclusão", itens: indicacao.criteriosInclusao },
        { tipo: "lista", titulo: "Critérios de exclusão", itens: indicacao.criteriosExclusao },
        { tipo: "lista", titulo: "Exames e avaliações", itens: indicacao.exames },
        { tipo: "lista", titulo: "Documentos e autorização", itens: indicacao.documentos },
        { tipo: "paragrafo", titulo: "Posologia", texto: indicacao.posologia },
        { tipo: "paragrafo", titulo: "Ciclos e duração por indicação", texto: indicacao.ciclos },
        { tipo: "lista", titulo: "Pontos de atenção", itens: indicacao.alertas },
        { tipo: "lista", titulo: "Fontes oficiais desta indicação", itens: indicacao.fontes.map((f) => `${f.titulo}. ${f.referencia}. ${f.url}`) },
      );
    }
    const regras = vinculos.filter((v) => med.procedimentos.some((p) => p.codigo === v.codigo0605));
    if (!regras.length) {
      secoes.push({ tipo: "paragrafo", titulo: "Quimioterapias compatíveis", texto: "Nenhuma regra de compatibilidade entre 0304 e 0605 encontrada para este medicamento na competência carregada." });
      continue;
    }
    secoes.push({ tipo: "tabela", titulo: "Códigos compatíveis e indicação da QT", cabecalho: ["Procedimento 0304 / indicação QT", "Medicamento 0605", "Regra / quantidade / vigência"], linhas: regras.map((v) => [
      `${formatar(v.codigo0304)} — ${v.nome0304}\nIndicação QT: ${nomeIndicacaoQt(v.procedimento)}`,
      `${formatar(v.codigo0605)} — ${v.nome0605}`,
      `${v.categoria}\nPrincipal: ${formatar(v.principal)}\nSecundário/vinculado: ${formatar(v.secundario)}\nQuantidade máxima: ${v.quantidade > 0 ? v.quantidade : "Não informada"}\nDesde: ${v.desde || "Não informada"}`,
    ]), larguras: [38, 24, 38] });
    secoes.push({ tipo: "paragrafo", texto: "A quantidade máxima corresponde à unidade da apresentação do medicamento vinculado, não ao número de ciclos. A mesma quimioterapia pode aparecer em mais de uma apresentação; cada regra é listada uma única vez, no sentido oficial." });
    const procedimentosQt = [...new Map(regras.map((v) => [v.codigo0304, v])).values()];
    for (const qt of procedimentosQt) {
      secoes.push({ tipo: "paragrafo", titulo: "Ficha da quimioterapia compatível", texto: `${med.nome} — procedimento ${formatar(qt.codigo0304)}` }, ...fichaSigtap(qt.procedimento));
    }
  }
  secoes.push({ tipo: "lista", titulo: "Referências gerais AF-Onco", itens: FONTES_AF_ONCO_GERAIS.map((f) => `${f.titulo}. ${f.referencia}. ${f.url}`) });
  return {
    titulo: "Relatório completo AF-Onco",
    subtitulo: medicamentoId ? medicamentos[0].nome : "PCDTs, medicamentos e quimioterapias compatíveis — todos os medicamentos",
    badges: [`SIGTAP ${atualizacaoInfo.competencia}`, `${medicamentos.length} ${medicamentos.length === 1 ? "medicamento" : "medicamentos"}`, `${codigos0605.size} ${codigos0605.size === 1 ? "apresentação" : "apresentações"}`, `${totalIndicacoes} ${totalIndicacoes === 1 ? "indicação" : "indicações"}`, `${vinculos.length} ${vinculos.length === 1 ? "regra" : "regras"}`],
    contextoIA: null, secoes,
    nomeArquivo: `relatorio-completo-af-onco-${medicamentoId ?? "todos"}-${new Date().toISOString().slice(0, 10)}`,
    disclaimer: "Apoio à conferência · Consulte os documentos oficiais e a regulação vigente.",
  };
}