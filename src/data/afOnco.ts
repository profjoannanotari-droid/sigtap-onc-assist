// Exigências AF-Onco sintetizadas de documentos oficiais do Ministério da Saúde.
// Revisão documental: 09/12/2026. Não usar IA para completar critérios ausentes.

export interface FonteAfOnco {
  titulo: string;
  referencia: string;
  url: string;
}

export interface ProcedimentoAfOnco {
  codigo: string;
  apresentacao: string;
  limiteMensal: string;
}

export type IntencaoAfOnco = "Neoadjuvante" | "Adjuvante" | "Paliativa" | "Curativa" | "Controle de doença/sintomas";

export interface IndicacaoAfOnco {
  id: string;
  nome: string;
  cids: string;
  intencao: IntencaoAfOnco;
  criteriosInclusao: string[];
  criteriosExclusao: string[];
  exames: string[];
  documentos: string[];
  posologia: string;
  ciclos: string;
  alertas: string[];
  fontes: FonteAfOnco[];
}

export interface MedicamentoAfOnco {
  id: string;
  nome: string;
  procedimentos: ProcedimentoAfOnco[];
  indicacoes: IndicacaoAfOnco[];
}

const FONTES = {
  lmc: {
    titulo: "PCDT da Leucemia Mieloide Crônica do Adulto",
    referencia: "Portaria Conjunta SAES/SCTIE nº 95, de 20/10/2026",
    url: "https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt_leucemia-mieloide-cronica-do-adulto.pdf/@@download/file",
  },
  gist: {
    titulo: "PCDT do Tumor do Estroma Gastrointestinal (GIST)",
    referencia: "Portaria Conjunta SAES/SCTIE nº 102, de 20/10/2026",
    url: "https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt_tumor-do-estroma-gastrointestinal.pdf/@@download/file",
  },
  mama: {
    titulo: "PCDT do Câncer de Mama",
    referencia: "Portaria Conjunta SAES/SCTIE nº 106, de 20/10/2026",
    url: "https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt_cancer-de-mama.pdf/@@download/file",
  },
  estomago: {
    titulo: "PCDT do Adenocarcinoma de Estômago",
    referencia: "Portaria Conjunta SAES/SCTIE nº 100, de 20/10/2026",
    url: "https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt_adenocarcinoma-de-estomago.pdf/@@download/file",
  },
  renal: {
    titulo: "PCDT do Carcinoma Renal de Células Claras",
    referencia: "Portaria Conjunta SAES/SCTIE nº 103, de 20/10/2026",
    url: "https://www.gov.br/saude/pt-br/assuntos/pcdt/c/carcinoma-de-celulas-renais/@@download/file",
  },
  lf: {
    titulo: "PCDT do Linfoma Folicular",
    referencia: "Portaria Conjunta SAES/SCTIE nº 99, de 20/10/2026",
    url: "https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt_linfoma-folicular.pdf/@@download/file",
  },
  ldgcb: {
    titulo: "PCDT do Linfoma Difuso de Grandes Células B",
    referencia: "Portaria SAS/MS nº 956, de 26/09/2014 — versão vigente na página oficial de PCDT",
    url: "https://www.gov.br/saude/pt-br/assuntos/pcdt/l/linfoma-difuso-de-grandes-celulas-b/@@download/file",
  },
  llc: {
    titulo: "Rituximabe + fludarabina e ciclofosfamida na LLC — Relatório Conitec nº 838/2023",
    referencia: "Incorporação pela Portaria SECTICS/MS nº 42, de 21/07/2023; arquivo atualizado em 01/07/2026",
    url: "https://www.gov.br/conitec/pt-br/midias/relatorios/2023/rituximabe-associado-a-quimioterapia-com-fludarabina-e-ciclofosfamida-para-o-tratamento-de-primeira-linha-da-leucemia-linfocitica-cronica/@@display-file/file",
  },
  lanreotida: {
    titulo: "Lanreotida em TNE-GEP funcionais — Relatório Conitec nº 876/2024",
    referencia: "Incorporação pela Portaria SECTICS/MS nº 5, de 05/03/2024",
    url: "https://www.gov.br/conitec/pt-br/midias/relatorios/2024/20240307_Relatorio_876_octreotidalanreotida_tne.pdf/@@download/file",
  },
  nt91: {
    titulo: "Orientações de disponibilização do acetato de lanreotida",
    referencia: "Nota Técnica nº 91/2026-COAFMO/CGAFAE/DAF/SCTIE/MS",
    url: "https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2026/nota-tecnica-no-91-2026-coafmo-cgafae-daf-sctie-ms.pdf/@@download/file",
  },
} satisfies Record<string, FonteAfOnco>;

const DOCUMENTOS_GERAIS = [
  "Relatório médico com diagnóstico, fase ou estadiamento, linha de tratamento e finalidade terapêutica.",
  "Prescrição médica atualizada, com medicamento, dose, via, intervalo e duração ou número de ciclos.",
  "Resultados dos exames que comprovam o diagnóstico, os biomarcadores e a elegibilidade descritos nesta ficha.",
  "Solicitação e autorização no fluxo AF-Onco/Autoriza Onco ou no processo definido pela Secretaria Estadual de Saúde, conforme a implementação local.",
];

const EXAMES_GERAIS_ORAIS = [
  "Hemograma completo.",
  "Avaliação bioquímica de função renal e hepática e demais exames definidos pela equipe conforme o medicamento e as comorbidades.",
];

const EXAMES_ANTI_HER2 = [
  "Laudo histopatológico do carcinoma e resultado de HER2 por imuno-histoquímica e/ou hibridização in situ, quando indicada.",
  "Avaliação cardíaca com fração de ejeção do ventrículo esquerdo (FEVE) antes do tratamento.",
  "Ecocardiograma para monitoramento da função cardíaca a cada 3 meses durante o trastuzumabe; individualizar se FEVE alterada ou limítrofe.",
  "Hemograma, função renal e hepática e avaliação de sinais e sintomas de insuficiência cardíaca.",
];

const EXAMES_RITUXIMABE = [
  "Hemograma completo; bioquímica com função renal e hepática, eletrólitos e DHL.",
  "Sorologias para hepatite B e C, HIV e demais testes indicados no PCDT da doença.",
  "Avaliação histopatológica com imuno-histoquímica/imunofenotipagem que confirme o subtipo e a expressão de CD20.",
  "Exames de imagem para estadiamento e avaliação de resposta, conforme o PCDT e a indicação clínica.",
  "Avaliar risco de reação infusionais, infecção, reativação de hepatite B e síndrome de lise tumoral antes de cada administração.",
];

const LMC_EXAMES = [
  "Hemograma completo com contagem de plaquetas e avaliação de blastos e basófilos.",
  "Confirmação de BCR::ABL1/cromossomo Philadelphia por exame molecular ou citogenético; definir a fase da LMC.",
  "PCR quantitativo de BCR::ABL1 na Escala Internacional para avaliação basal e monitoramento da resposta.",
  "Cariótipo de medula óssea e imunofenotipagem quando indicados, especialmente em fase de transformação ou blástica.",
  ...EXAMES_GERAIS_ORAIS,
];

const LMC_DOCUMENTOS = [
  "Laudo que confirme LMC e informe fase crônica, de transformação ou blástica.",
  "Resultado de BCR::ABL1/cromossomo Philadelphia e relatórios de resposta hematológica, citogenética e molecular.",
  ...DOCUMENTOS_GERAIS,
];

const indicacaoLmcPrimeira: IndicacaoAfOnco = {
  id: "lmc-primeira",
  nome: "Leucemia mieloide crônica — 1ª linha",
  cids: "C92.1",
  intencao: "Controle de doença/sintomas",
  criteriosInclusao: [
    "Adulto com 18 anos ou mais e diagnóstico confirmado de LMC.",
    "Imatinibe como tratamento de primeira linha, com registro da fase da doença e avaliação do risco (ELTS).",
  ],
  criteriosExclusao: [
    "Intolerância, hipersensibilidade, toxicidade ou contraindicação absoluta ao medicamento.",
    "A interrupção para remissão sem tratamento não é automática: exige os critérios clínicos e moleculares específicos do PCDT.",
  ],
  exames: LMC_EXAMES,
  documentos: LMC_DOCUMENTOS,
  posologia: "Imatinibe 400 mg por via oral, uma vez ao dia. Ajustes dependem de resposta e eventos adversos.",
  ciclos: "Uso contínuo diário, não organizado em ciclos. A interrupção só pode ser considerada em casos selecionados, com remissão molecular profunda e estável, tratamento por pelo menos 5 anos e monitoramento intensivo.",
  alertas: [
    "Verificar interações medicamentosas por CYP3A4/CYP3A5 e adesão ao tratamento.",
    "Não confundir o limite mensal SIGTAP com duração total do tratamento.",
  ],
  fontes: [FONTES.lmc],
};

const indicacaoLmcSegunda: IndicacaoAfOnco = {
  id: "lmc-segunda",
  nome: "Leucemia mieloide crônica — 2ª linha",
  cids: "C92.1",
  intencao: "Controle de doença/sintomas",
  criteriosInclusao: [
    "Adulto com 18 anos ou mais e diagnóstico confirmado de LMC.",
    "Falha terapêutica ou toxicidade insuperável ao imatinibe; registrar fase da doença e tratamento prévio.",
    "A escolha entre dasatinibe e nilotinibe deve considerar mutações de BCR::ABL1, comorbidades e perfil de segurança.",
  ],
  criteriosExclusao: [
    "Intolerância, hipersensibilidade, toxicidade ou contraindicação absoluta ao medicamento escolhido.",
    "Nilotinibe: evitar uso concomitante com medicamentos que prolongam o intervalo QT; avaliar risco cardiovascular e metabólico.",
    "Dasatinibe: avaliar particularmente doença pulmonar e risco de complicações pleurais.",
  ],
  exames: [
    ...LMC_EXAMES,
    "Análise de mutações de BCR::ABL1 quando indicada para orientar a segunda linha.",
    "Eletrocardiograma e avaliação de glicemia, lipídios e função pancreática quando clinicamente indicados antes/durante nilotinibe.",
  ],
  documentos: [
    ...LMC_DOCUMENTOS,
    "Documentação da falha ou intolerância ao imatinibe e justificativa para a segunda linha.",
  ],
  posologia: "Dasatinibe: 100 mg/dia, com ou sem alimento. Nilotinibe: 800 mg/dia (400 mg duas vezes ao dia), com água, pelo menos 2 horas após alimento e aguardando pelo menos 1 hora para nova ingestão.",
  ciclos: "Uso contínuo diário, sem ciclos. A interrupção só em condições selecionadas do PCDT; em segunda linha após falha terapêutica anterior não atende ao critério mínimo de remissão sem tratamento.",
  alertas: [
    "Se houver falha à segunda linha, o PCDT prevê avaliação de terceira linha; este check-list não autoriza a troca automaticamente.",
    "O limite mensal do SIGTAP corresponde à apresentação selecionada, não ao número de ciclos.",
  ],
  fontes: [FONTES.lmc],
};

const indicacaoGist = (
  tipo: "neo" | "adj" | "pal",
): IndicacaoAfOnco => {
  const comum = {
    cids: "C15–C26, C47.4, C48.1 e C49.3, conforme sítio e compatibilidade SIGTAP",
    criteriosExclusao: [
      "Análise genética com potencial de resposta desfavorável, intolerância, hipersensibilidade ou contraindicação ao imatinibe.",
      "Não usar em GIST com mutação PDGFRA D842V; outros subtipos resistentes exigem avaliação especializada.",
    ],
    exames: [
      "Laudo histopatológico compatível com GIST, com imuno-histoquímica e expressão de c-KIT quando aplicável.",
      "Análise mutacional de KIT e PDGFRA; avaliar SDH e NF1 nos casos indicados.",
      "Tomografia computadorizada com contraste para avaliação de resposta; exame precoce na neoadjuvância, geralmente em 3–4 semanas.",
      ...EXAMES_GERAIS_ORAIS,
    ],
    documentos: [
      "Laudo anatomopatológico com sítio, tamanho, taxa mitótica e ruptura tumoral, quando aplicável.",
      "Relatório de análise mutacional de KIT/PDGFRA ou justificativa documentada para início enquanto se aguarda o resultado.",
      ...DOCUMENTOS_GERAIS,
    ],
    alertas: ["Uso oral diário; ajustes de dose e pausas devem ser documentados pela equipe assistente."],
    fontes: [FONTES.gist],
  };
  if (tipo === "neo") return {
    ...comum,
    id: "gist-neoadjuvante",
    nome: "GIST irressecável ou com ressecção de alto dano funcional — neoadjuvante",
    intencao: "Neoadjuvante",
    criteriosInclusao: [
      "GIST confirmado, irressecável ou cuja cirurgia causaria dano funcional potencialmente evitável com tratamento prévio.",
      "Objetivo de reduzir o tumor e permitir ressecção completa ou preservação de órgão, com cirurgião envolvido no acompanhamento.",
    ],
    posologia: "Imatinibe 400 mg/dia. Em mutação do éxon 9 de KIT, o PCDT considera razoável avaliar 800 mg/dia na neoadjuvância.",
    ciclos: "Uso diário, sem ciclos. Em geral, cirurgia após 6–12 meses, definida pela resposta e pela equipe cirúrgica; avaliação precoce para não atrasar a cirurgia em doença não responsiva.",
  };
  if (tipo === "adj") return {
    ...comum,
    id: "gist-adjuvante",
    nome: "GIST ressecado com alto risco de recidiva — adjuvante",
    intencao: "Adjuvante",
    criteriosInclusao: [
      "GIST confirmado e ressecado, com alto risco de recidiva pós-operatória e mutação sensível ao imatinibe.",
      "Individualizar pela probabilidade de recidiva: sítio, tamanho, taxa mitótica e ruptura tumoral.",
    ],
    posologia: "Imatinibe 400 mg/dia. O PCDT não recomenda 800 mg/dia como padrão adjuvante, mesmo no éxon 9, por ausência de confirmação em ensaio randomizado nesse cenário.",
    ciclos: "Uso diário, sem ciclos, por 3 anos (36 meses) para GIST de alto risco com mutações sensíveis. O texto também cita pelo menos 36 meses em risco intermediário ou alto conforme critérios apresentados.",
  };
  return {
    ...comum,
    id: "gist-avancado",
    nome: "GIST avançado, metastático ou recidivado — 1ª linha",
    intencao: "Paliativa",
    criteriosInclusao: [
      "GIST metastático ou recidivado após cirurgia, localmente avançado ou inoperável.",
      "Imatinibe como primeira linha para tumores com KIT e a maioria das mutações de PDGFRA, exceto PDGFRA D842V.",
    ],
    posologia: "Imatinibe 400 mg/dia em dose única. No éxon 9 de KIT, o PCDT recomenda avaliar 800 mg/dia na doença avançada.",
    ciclos: "Uso diário contínuo, sem número fixo de ciclos. Manter enquanto houver benefício; interromper por intolerância/toxicidade ou solicitação do paciente, conforme avaliação médica.",
  };
};

const indicacaoMamaAdjuvante: IndicacaoAfOnco = {
  id: "mama-adjuvante",
  nome: "Carcinoma de mama HER2-positivo — adjuvante, estádios I–III",
  cids: "C50.0–C50.6, C50.8 e C50.9",
  intencao: "Adjuvante",
  criteriosInclusao: [
    "Carcinoma invasivo de mama comprovado histologicamente e HER2-positivo.",
    "Tratamento adjuvante conforme estádio, cirurgia, risco e esquema de quimioterapia definido no PCDT.",
  ],
  criteriosExclusao: [
    "Carcinoma in situ ductal ou lobular.",
    "Intolerância, hipersensibilidade ou contraindicação ao medicamento; uso de trastuzumabe na gravidez é contraindicado.",
    "Interromper ou reavaliar diante de cardiotoxicidade ou toxicidade inaceitável, conforme critérios do PCDT.",
  ],
  exames: EXAMES_ANTI_HER2,
  documentos: [
    "Laudo histopatológico com tipo invasivo, estadiamento e HER2.",
    "Relatório do ecocardiograma inicial e dos controles seriados de FEVE.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "Trastuzumabe IV: ataque 8 mg/kg, seguido de 6 mg/kg a cada 3 semanas. Nos esquemas AC-TH e TCH, iniciar com o taxano; no TCH, 6 ciclos com docetaxel/carboplatina e depois manter trastuzumabe.",
  ciclos: "Completar 1 ano (52 semanas) de anti-HER2. TCH: 6 ciclos de 21 dias com trastuzumabe e quimioterapia, seguido de trastuzumabe até completar 1 ano. TH: o apêndice descreve 6 ciclos de trastuzumabe com paclitaxel semanal por 12 semanas; confirmar o esquema prescrito.",
  alertas: [
    "Observação clínica por 30 minutos após as três primeiras infusões.",
    "Queda de FEVE, pausa igual ou superior a 6 semanas ou suspensões sucessivas exigem conduta específica do PCDT; não reiniciar automaticamente.",
  ],
  fontes: [FONTES.mama],
};

const indicacaoMamaPaliativa: IndicacaoAfOnco = {
  id: "mama-paliativa",
  nome: "Carcinoma de mama HER2-positivo avançado/metastático — 1ª linha",
  cids: "C50.0–C50.6, C50.8 e C50.9",
  intencao: "Paliativa",
  criteriosInclusao: [
    "Carcinoma invasivo de mama HER2-positivo, avançado ou metastático, em primeira linha para doença avançada.",
    "Duplo bloqueio: pertuzumabe associado a trastuzumabe e docetaxel ou paclitaxel; o registro 0605 do pertuzumabe corresponde a esta indicação.",
  ],
  criteriosExclusao: [
    "Carcinoma in situ; intolerância, hipersensibilidade ou contraindicação aos medicamentos.",
    "Não há evidência no PCDT para manter trastuzumabe além da progressão; toxicidade inaceitável também determina interrupção.",
  ],
  exames: EXAMES_ANTI_HER2,
  documentos: [
    "Laudo histopatológico com HER2 e documentação de doença avançada/metastática e da linha de tratamento.",
    "Relatório do ecocardiograma inicial e dos controles seriados de FEVE.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "Duplo bloqueio: pertuzumabe 840 mg IV de ataque, depois 420 mg IV a cada 3 semanas; trastuzumabe 8 mg/kg de ataque e 6 mg/kg a cada 3 semanas (ou 4 mg/kg e depois 2 mg/kg semanal); docetaxel 75 mg/m² a cada 3 semanas.",
  ciclos: "Pertuzumabe e trastuzumabe: manter até progressão ou toxicidade inaceitável, sem número fixo de ciclos. Docetaxel no duplo bloqueio: 4–6 ciclos. Trastuzumabe sem pertuzumabe também pode ser usado com os esquemas previstos no PCDT até progressão/toxicidade.",
  alertas: ["Monitorar função cardíaca e reações infusionais; documentar progressão ou toxicidade quando houver interrupção."],
  fontes: [FONTES.mama],
};

const indicacaoEstomago: IndicacaoAfOnco = {
  id: "estomago-paliativa",
  nome: "Adenocarcinoma de estômago/junção esofagogástrica HER2-positivo avançado — 1ª linha",
  cids: "C15.5 e C16.0–C16.9",
  intencao: "Paliativa",
  criteriosInclusao: [
    "Adenocarcinoma de estômago ou junção esofagogástrica avançado/metastático com superexpressão de HER2.",
    "Primeira linha, associando trastuzumabe à quimioterapia com fluoropirimidina e platina; pacientes sem tratamento prévio para doença avançada/metastática.",
  ],
  criteriosExclusao: [
    "Intolerância, hipersensibilidade ou contraindicação às condutas preconizadas.",
    "ECOG 3–4, fragilidade, insuficiência renal/hepática significativa e idade acima de 70 anos exigem avaliação criteriosa; ECOG 3–4 não deve ser generalizado para os esquemas avaliados.",
  ],
  exames: [
    ...EXAMES_ANTI_HER2,
    "Endoscopia/biópsia com confirmação de adenocarcinoma e avaliação de estadiamento.",
    "Avaliação de performance status ECOG e função renal e hepática.",
  ],
  documentos: [
    "Laudo de adenocarcinoma e HER2, documentação do estadiamento e da ausência de tratamento prévio para doença avançada.",
    "Relatórios de FEVE e avaliação de ECOG.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "Trastuzumabe IV 8 mg/kg de ataque; após 3 semanas, 6 mg/kg a cada 3 semanas. Associar a fluoruracila ou capecitabina com cisplatina ou oxaliplatina, conforme esquema do PCDT.",
  ciclos: "Trastuzumabe a cada 21 dias, sem número fixo de ciclos, até progressão ou toxicidade inaceitável; a duração da quimioterapia associada deve seguir o esquema prescrito e a avaliação de benefício/tolerância.",
  alertas: ["Monitorar FEVE: queda de 10 pontos em relação ao exame basal exige avaliação conforme o PCDT."],
  fontes: [FONTES.estomago],
};

const indicacaoLinfomaFolicular = (segunda = false): IndicacaoAfOnco => ({
  id: segunda ? "lf-segunda" : "lf-primeira",
  nome: segunda ? "Linfoma folicular recidivado/refratário — 2ª linha" : "Linfoma folicular — 1ª linha",
  cids: "C82.0–C82.2, C82.7 e C82.9",
  intencao: "Controle de doença/sintomas",
  criteriosInclusao: segunda ? [
    "Adulto com linfoma folicular recidivado ou refratário e indicação de novo tratamento.",
    "Reavaliar necessidade de tratamento, estado geral, tratamento anterior e duração da resposta; reexposição ao rituximabe deve ser individualizada.",
    "Rituximabe + lenalidomida é opção para pacientes previamente tratados; observar os critérios específicos de prevenção de gravidez da lenalidomida.",
  ] : [
    "Adulto (18 anos ou mais) com diagnóstico confirmado por histopatologia.",
    "LF clássico ou graus I, II ou IIIa; LF grau IIIb deve ser tratado como LDGCB.",
    "Doença avançada sintomática ou critérios de início de tratamento; observação pode ser adequada em casos assintomáticos.",
  ],
  criteriosExclusao: [
    "Intolerância, hipersensibilidade ou contraindicação ao medicamento.",
    "O PCDT não preconiza manutenção com rituximabe em monoterapia após resposta à poliquimioterapia de primeira linha.",
  ],
  exames: EXAMES_RITUXIMABE,
  documentos: [
    "Laudo histopatológico com grau e CD20; em recidiva, nova biópsia sempre que possível para excluir transformação.",
    "Documentação de sintomas/critérios de início, estadiamento e tratamentos anteriores.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "R-CHOP ou R-CVP: rituximabe 375 mg/m² IV no D1 antes da quimioterapia, a cada 21 dias. R-lenalidomida: rituximabe 375 mg/m² IV nos D1, D8, D15 e D22 do ciclo 1 e apenas no D1 dos ciclos 2–5; lenalidomida 20 mg VO D1–D21, em ciclos de 28 dias. Monoterapia em pacientes frágeis: 375 mg/m² IV semanal por 8 semanas.",
  ciclos: segunda ? "R-lenalidomida: 12 ciclos de 28 dias, com rituximabe concentrado nos ciclos 1–5 conforme esquema. Outros esquemas de recidiva têm intervalos próprios; o número deve ser definido pelo esquema e resposta, sem inferir um total não especificado no PCDT." : "R-CHOP/R-CVP: ciclos de 21 dias; o apêndice não fixa um número total, que deve ser definido pelo esquema, resposta e tolerância. Monoterapia: 8 administrações semanais (8 semanas).",
  alertas: ["Não aplicar automaticamente o esquema R-lenalidomida a toda segunda linha; confirmar indicação e regras de segurança da lenalidomida."],
  fontes: [FONTES.lf],
});

const indicacaoLdgcb: IndicacaoAfOnco = {
  id: "ldgcb-primeira",
  nome: "Linfoma difuso de grandes células B — 1ª linha",
  cids: "C83.3",
  intencao: "Curativa",
  criteriosInclusao: [
    "Diagnóstico de LDGCB por biópsia, com identificação de marcadores de linfócitos B, incluindo CD20.",
    "R-CHOP como tratamento de primeira linha com finalidade curativa.",
  ],
  criteriosExclusao: [
    "O PCDT vigente não recomenda rituximabe em pacientes com LDGCB e HIV positivo, particularmente com contagem baixa de CD4; encaminhar para avaliação especializada.",
    "Intolerância, hipersensibilidade ou contraindicação aos componentes do esquema.",
  ],
  exames: [
    "Exame físico, hemograma com plaquetas e reticulócitos, Coombs, DHL e beta-2-microglobulina.",
    "Sorologias para hepatite B e C e HIV; biópsia de medula óssea conforme avaliação do PCDT.",
    "TC de tórax/abdome/pelve ou PET-CT; líquor quando houver infiltração de medula, SNC ou cabeça/pescoço.",
    "Biópsia com imuno-histoquímica ou citometria de fluxo confirmando CD20.",
  ],
  documentos: [
    "Laudo histopatológico/imunofenotípico com CD20 e documentação do estadiamento Ann Arbor.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "R-CHOP: rituximabe 375 mg/m² IV antes de ciclofosfamida 750 mg/m², doxorrubicina 50 mg/m², vincristina 1,4 mg/m² (máx. 2 mg) e prednisona, conforme PCDT.",
  ciclos: "6 ciclos de R-CHOP a cada 21 dias, conforme o esquema de primeira linha do PCDT; reavaliar resposta e toxicidade.",
  alertas: ["Este PCDT é anterior às atualizações de 2026 de outros linfomas; a página oficial não apresenta versão mais recente na revisão documental."],
  fontes: [FONTES.ldgcb],
};

const indicacaoLlc: IndicacaoAfOnco = {
  id: "llc-primeira",
  nome: "Leucemia linfocítica crônica — 1ª linha com FCR",
  cids: "C91.1",
  intencao: "Controle de doença/sintomas",
  criteriosInclusao: [
    "LLC confirmada, virgem de tratamento, em Binet C ou doença ativa em Binet A/B.",
    "Boas condições físicas: no estudo clínico de referência, ECOG 0–1, baixa comorbidade e depuração de creatinina adequada.",
    "Rituximabe associado a fludarabina e ciclofosfamida (FCR), não como substituição isolada da quimioterapia.",
  ],
  criteriosExclusao: [
    "Ausência de doença ativa ou indicação de tratamento; pacientes assintomáticos não devem iniciar automaticamente.",
    "Intolerância, hipersensibilidade ou contraindicação; avaliar comorbidades e função renal antes do FCR.",
  ],
  exames: [
    "Hemograma, esfregaço de sangue periférico e imunofenotipagem para diagnóstico.",
    "Avaliação Rai/Binet, função renal e hepática, DHL e sorologias, incluindo hepatite B.",
    "Monitorar citopenias, infecções, reações infusionais e síndrome de lise tumoral.",
  ],
  documentos: [
    "Laudo de imunofenotipagem e documentação de Binet/doença ativa, ECOG, comorbidades e função renal.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "FCR: rituximabe 375 mg/m² no primeiro ciclo e 500 mg/m² do segundo ao sexto; fludarabina 25 mg/m² e ciclofosfamida 400 mg/m² conforme o esquema avaliado no Relatório Conitec nº 838/2023.",
  ciclos: "6 ciclos de FCR. Confirmar dias de cada componente e suporte na prescrição da unidade; a dose de rituximabe muda após o primeiro ciclo.",
  alertas: ["HBsAg ou anti-HBc positivo exige avaliação especializada e prevenção/monitoramento de reativação da hepatite B; não recomendar vacinas vivas durante essa terapia."],
  fontes: [FONTES.llc],
};

const indicacaoLanreotida: IndicacaoAfOnco = {
  id: "tne-funcional",
  nome: "Tumor neuroendócrino gastroenteropancreático funcional com sintomas",
  cids: "C16–C26, conforme sítio e compatibilidade SIGTAP",
  intencao: "Controle de doença/sintomas",
  criteriosInclusao: [
    "Paciente com sintomas associados a TNE-GEP funcional, especialmente síndrome carcinoide.",
    "Manifestações decorrentes da secreção hormonal, como diarreia secretória e rubor súbito (flushing), documentadas pelo médico.",
  ],
  criteriosExclusao: [
    "A incorporação avaliada é para controle de sintomas em TNE-GEP funcionais; não estender automaticamente a tumores não funcionais ou ao tratamento antiproliferativo sem outra fonte oficial aplicável.",
    "Intolerância, hipersensibilidade ou contraindicação ao medicamento.",
  ],
  exames: [
    "Documentar avaliação clínica da síndrome carcinoide, diarreia secretória e/ou flushing e resposta ao tratamento.",
    "Exames de diagnóstico, imagem e marcadores conforme investigação do TNE-GEP e julgamento da equipe; a Nota Técnica nº 91/2026 não cria uma lista laboratorial obrigatória.",
  ],
  documentos: [
    "Declaração médica comprobatória da elegibilidade, obrigatória, com assinatura e registro profissional do médico e CPF do paciente.",
    "Registro dos dados no SisPAF; unidades do piloto também seguem a validação pelo Autoriza Onco.",
    "Aprovação pela Secretaria Estadual de Saúde e posteriormente pelo Ministério da Saúde no fluxo transitório da Nota Técnica nº 91/2026.",
    "Prescrição com apresentação, dose, via e intervalo; usar a versão mais atual da planilha/modelo disponibilizada.",
  ],
  posologia: "Acetato de lanreotida 120 mg, solução injetável de liberação prolongada em seringa preenchida, por via subcutânea profunda, conforme prescrição e documento oficial aplicável.",
  ciclos: "Uso em administrações mensais, não descrito como ciclos na Nota Técnica. A programação logística considera quantitativos para 3 meses de tratamento; isso não é limite de duração terapêutica.",
  alertas: [
    "A fonte operacional vigente é uma Nota Técnica + Relatório Conitec, não um PCDT específico de TNE-GEP.",
    "Limite SIGTAP do procedimento 0605010145: até 2 seringas por vínculo mensal registrado; não confundir com o envio trimestral descrito na Nota Técnica.",
  ],
  fontes: [FONTES.lanreotida, FONTES.nt91],
};

const indicacaoPazopanibe: IndicacaoAfOnco = {
  id: "renal-primeira",
  nome: "Carcinoma renal de células claras metastático — 1ª linha",
  cids: "C64",
  intencao: "Paliativa",
  criteriosInclusao: [
    "Diagnóstico de carcinoma renal de células claras metastático, com indicação de terapia sistêmica de primeira linha.",
    "Avaliação prognóstica e condição clínica; o PCDT apresenta pazopanibe como alternativa ao sunitinibe na primeira linha.",
  ],
  criteriosExclusao: [
    "Intolerância, hipersensibilidade ou contraindicação ao pazopanibe.",
    "O SIGTAP 0605 vigente permite registro a partir de 5 anos, mas o PCDT informa que não há evidência para definir idade mínima segura no uso pediátrico; casos de menores exigem avaliação especializada e não são autorizados por este check-list.",
  ],
  exames: [
    "Histopatológico confirmando carcinoma de células claras e exames de imagem para doença metastática.",
    "Hemograma, função renal, eletrólitos, cálcio, fósforo, glicose, DHL e exames necessários aos escores prognósticos.",
    "Função hepática antes do início e monitoramento periódico durante o tratamento.",
    "Pressão arterial, proteinúria/função renal, tireoide e avaliação cardíaca conforme condição clínica e eventos adversos.",
  ],
  documentos: [
    "Laudo histopatológico de células claras, estadiamento metastático, avaliação prognóstica e registro da primeira linha.",
    "Resultados basais de função hepática e demais exames de segurança.",
    ...DOCUMENTOS_GERAIS,
  ],
  posologia: "Pazopanibe 800 mg/dia por via oral: 4 comprimidos de 200 mg ou 2 comprimidos de 400 mg, conforme o PCDT.",
  ciclos: "Uso contínuo diário, sem número fixo de ciclos; manter conforme benefício, progressão e tolerância, com monitoramento clínico e laboratorial.",
  alertas: ["Revisar interações e eventos hepáticos, hipertensão, sangramento, trombose, proteinúria e disfunção tireoidiana conforme avaliação da equipe."],
  fontes: [FONTES.renal],
};

export const medicamentosAfOnco: MedicamentoAfOnco[] = [
  {
    id: "imatinibe",
    nome: "Mesilato de imatinibe",
    procedimentos: [
      { codigo: "0605010030", apresentacao: "Comprimido de 100 mg", limiteMensal: "Até 248 comprimidos/mês" },
      { codigo: "0605010080", apresentacao: "Comprimido de 400 mg", limiteMensal: "Até 62 comprimidos/mês" },
    ],
    indicacoes: [indicacaoGist("neo"), indicacaoGist("adj"), indicacaoGist("pal"), indicacaoLmcPrimeira],
  },
  {
    id: "dasatinibe",
    nome: "Dasatinibe",
    procedimentos: [
      { codigo: "0605010056", apresentacao: "Comprimido revestido de 20 mg", limiteMensal: "Até 62 comprimidos/mês" },
      { codigo: "0605010064", apresentacao: "Comprimido revestido de 100 mg", limiteMensal: "Até 31 comprimidos/mês" },
    ],
    indicacoes: [indicacaoLmcSegunda],
  },
  {
    id: "nilotinibe",
    nome: "Nilotinibe",
    procedimentos: [
      { codigo: "0605010072", apresentacao: "Cápsula de 200 mg", limiteMensal: "Até 124 cápsulas/mês" },
    ],
    indicacoes: [indicacaoLmcSegunda],
  },
  {
    id: "trastuzumabe",
    nome: "Trastuzumabe",
    procedimentos: [
      { codigo: "0605010048", apresentacao: "Registro por miligrama (mg) efetivamente dispensada", limiteMensal: "Até 2.100 mg por competência/vínculo" },
    ],
    indicacoes: [indicacaoMamaAdjuvante, indicacaoMamaPaliativa, indicacaoEstomago],
  },
  {
    id: "pertuzumabe",
    nome: "Pertuzumabe",
    procedimentos: [
      { codigo: "0605010099", apresentacao: "Registro por miligrama (mg) efetivamente dispensada", limiteMensal: "Até 1.260 mg por competência/vínculo" },
    ],
    indicacoes: [indicacaoMamaPaliativa],
  },
  {
    id: "rituximabe",
    nome: "Rituximabe",
    procedimentos: [
      { codigo: "0605010137", apresentacao: "Registro por miligrama (mg) efetivamente dispensada", limiteMensal: "Até 1.100 mg por competência/vínculo" },
    ],
    indicacoes: [indicacaoLinfomaFolicular(false), indicacaoLinfomaFolicular(true), indicacaoLdgcb, indicacaoLlc],
  },
  {
    id: "lanreotida",
    nome: "Acetato de lanreotida",
    procedimentos: [
      { codigo: "0605010145", apresentacao: "Solução injetável de liberação prolongada 120 mg, seringa preenchida", limiteMensal: "Até 2 seringas por competência/vínculo" },
    ],
    indicacoes: [indicacaoLanreotida],
  },
  {
    id: "pazopanibe",
    nome: "Cloridrato de pazopanibe",
    procedimentos: [
      { codigo: "0605010153", apresentacao: "Comprimido de 200 mg", limiteMensal: "Até 124 comprimidos/mês" },
      { codigo: "0605010161", apresentacao: "Comprimido de 400 mg", limiteMensal: "Até 62 comprimidos/mês" },
    ],
    indicacoes: [indicacaoPazopanibe],
  },
];

export const AF_ONCO_REVISAO = "09/12/2026";

export const FONTES_AF_ONCO_GERAIS: FonteAfOnco[] = [
  {
    titulo: "Elenco de medicamentos disponibilizados pelo AF-Onco",
    referencia: "Ministério da Saúde — DAF/COAFMO",
    url: "https://www.gov.br/saude/pt-br/composicao/sectics/daf/af-onco/publicacoes/lista-de-medicamentos/@@download/file",
  },
  {
    titulo: "Perguntas frequentes do AF-Onco",
    referencia: "Ministério da Saúde — página atualizada em 26/11/2026",
    url: "https://www.gov.br/saude/pt-br/composicao/sectics/daf/af-onco/faq",
  },
];

export interface GrupoChecklistAfOnco {
  id: string;
  titulo: string;
  itens: { id: string; texto: string }[];
}

export function montarChecklistAfOnco(indicacao: IndicacaoAfOnco, procedimento: ProcedimentoAfOnco): GrupoChecklistAfOnco[] {
  const grupo = (id: string, titulo: string, textos: string[], prefixo = ""): GrupoChecklistAfOnco => ({
    id,
    titulo,
    itens: textos.map((texto, index) => ({ id: `${id}-${index}`, texto: `${prefixo}${texto}` })),
  });
  return [
    grupo("inclusao", "Critérios de inclusão — confirmar", indicacao.criteriosInclusao, "Confirmar: "),
    grupo("exclusao", "Critérios de exclusão — verificar ausência ou conduta", indicacao.criteriosExclusao, "Avaliar: "),
    grupo("exames", "Exames e avaliações", indicacao.exames),
    grupo("documentos", "Documentos e autorização", indicacao.documentos),
    grupo("prescricao", "Prescrição, apresentação e dispensação", [
      `Apresentação/código conferidos: ${procedimento.codigo} — ${procedimento.apresentacao}.`,
      `Posologia conferida com a prescrição: ${indicacao.posologia}`,
      `Duração/ciclos registrados: ${indicacao.ciclos}`,
      `Quantidade AF-Onco/SIGTAP conferida: ${procedimento.limiteMensal}.`,
      ...indicacao.alertas,
    ]),
  ];
}
