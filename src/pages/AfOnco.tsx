import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileDown,
  FileText,
  FlaskConical,
  Pill,
  RotateCcw,
  Search,
  Stethoscope,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  AF_ONCO_REVISAO,
  FONTES_AF_ONCO_GERAIS,
  medicamentosAfOnco,
  montarChecklistAfOnco,
  type IndicacaoAfOnco,
  type IntencaoAfOnco,
  type MedicamentoAfOnco,
} from "@/data/afOnco";
import { buscarPorCodigo } from "@/data/sigtap";
import { atualizacaoInfo } from "@/data/atualizacao";
import { gerarRelatorioPDF, type SecaoRelatorio } from "@/lib/pdfReport";
import { AfOncoProcedimentos } from "@/components/AfOncoProcedimentos";
import { AfOncoRelatorio } from "@/components/AfOncoRelatorio";

const normalizar = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const codigoFormatado = (codigo: string) => codigo.replace(/(\d{2})(\d{2})(\d{2})(\d{3})(\d)/, "$1.$2.$3.$4-$5");
const intencoes: Array<"Todas" | IntencaoAfOnco> = ["Todas", "Neoadjuvante", "Adjuvante", "Paliativa", "Curativa", "Controle de doença/sintomas"];

function ListaExigencia({ itens }: { itens: string[] }) {
  return (
    <ul className="space-y-2">
      {itens.map((item, index) => (
        <li key={index} className="flex gap-2 text-sm leading-relaxed">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Fontes({ indicacao }: { indicacao: IndicacaoAfOnco }) {
  return (
    <div className="space-y-3">
      {indicacao.fontes.map((fonte) => (
        <a
          key={fonte.url}
          href={fonte.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-start gap-2 rounded-md border border-border p-3 text-sm transition-colors hover:bg-muted"
        >
          <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{fonte.titulo}</span>
            <span className="block text-xs text-muted-foreground">{fonte.referencia}</span>
          </span>
          <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
        </a>
      ))}
    </div>
  );
}

export default function AfOnco() {
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [medicamentoId, setMedicamentoId] = useState(medicamentosAfOnco[0].id);
  const [codigo, setCodigo] = useState(medicamentosAfOnco[0].procedimentos[0].codigo);
  const [indicacaoId, setIndicacaoId] = useState(medicamentosAfOnco[0].indicacoes[0].id);
  const [intencao, setIntencao] = useState<(typeof intencoes)[number]>("Todas");
  const [aba, setAba] = useState<"exigencias" | "checklist" | "procedimentos">("exigencias");
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});
  const [gerando, setGerando] = useState(false);
  const [paciente, setPaciente] = useState({ nome: "", cns: "", unidade: "", responsavel: "", observacoes: "" });

  const medicamentosFiltrados = useMemo(() => {
    const q = normalizar(busca.trim());
    if (!q) return medicamentosAfOnco;
    return medicamentosAfOnco.filter((med) => normalizar([
      med.nome,
      ...med.procedimentos.flatMap((p) => [p.codigo, p.apresentacao]),
      ...med.indicacoes.map((i) => i.nome),
    ].join(" ")).includes(q));
  }, [busca]);

  const medicamento = medicamentosAfOnco.find((m) => m.id === medicamentoId) ?? medicamentosAfOnco[0];
  const procedimento = medicamento.procedimentos.find((p) => p.codigo === codigo) ?? medicamento.procedimentos[0];
  const indicacoesFiltradas = medicamento.indicacoes.filter((i) => intencao === "Todas" || i.intencao === intencao);
  const indicacao = indicacoesFiltradas.find((i) => i.id === indicacaoId) ?? indicacoesFiltradas[0] ?? medicamento.indicacoes[0];
  const checklist = useMemo(() => montarChecklistAfOnco(indicacao, procedimento), [indicacao, procedimento]);
  const totalItens = checklist.reduce((total, grupo) => total + grupo.itens.length, 0);
  const totalMarcados = Object.values(marcados).filter(Boolean).length;
  const percentual = totalItens ? Math.round(totalMarcados / totalItens * 100) : 0;
  const procedimentoSigtap = buscarPorCodigo(procedimento.codigo);

  useEffect(() => {
    setMarcados({});
  }, [medicamentoId, codigo, indicacao.id]);

  function selecionarMedicamento(med: MedicamentoAfOnco) {
    setMedicamentoId(med.id);
    setCodigo(med.procedimentos[0].codigo);
    setIndicacaoId(med.indicacoes[0].id);
    setIntencao("Todas");
  }

  function alterarIntencao(valor: string) {
    const novaIntencao = valor as (typeof intencoes)[number];
    setIntencao(novaIntencao);
    const disponiveis = medicamento.indicacoes.filter((i) => novaIntencao === "Todas" || i.intencao === novaIntencao);
    if (disponiveis.length && !disponiveis.some((i) => i.id === indicacao.id)) setIndicacaoId(disponiveis[0].id);
  }

  function alterarCodigo(novoCodigo: string) {
    setCodigo(novoCodigo);
  }

  async function exportarChecklist() {
    setGerando(true);
    try {
      const secoes: SecaoRelatorio[] = [
        {
          tipo: "kv",
          titulo: "Identificação da solicitação",
          itens: [
            { chave: "Paciente", valor: paciente.nome.trim() || "Não informado" },
            { chave: "CNS", valor: paciente.cns.trim() || "Não informado" },
            { chave: "Unidade", valor: paciente.unidade.trim() || "Não informada" },
            { chave: "Profissional responsável", valor: paciente.responsavel.trim() || "Não informado" },
            { chave: "Medicamento", valor: medicamento.nome },
            { chave: "Procedimento SIGTAP", valor: `${codigoFormatado(procedimento.codigo)} — ${procedimentoSigtap?.nome ?? procedimento.apresentacao}` },
            { chave: "Indicação", valor: indicacao.nome },
            { chave: "CID-10", valor: indicacao.cids },
            { chave: "Intenção", valor: indicacao.intencao },
            { chave: "Apresentação", valor: procedimento.apresentacao },
            { chave: "Limite SIGTAP", valor: procedimento.limiteMensal },
            { chave: "Posologia", valor: indicacao.posologia },
            { chave: "Ciclos/duração", valor: indicacao.ciclos },
          ],
        },
        { tipo: "paragrafo", titulo: "Resultado do preenchimento", texto: `${totalMarcados} de ${totalItens} verificações marcadas como conferidas (${percentual}%). Itens não marcados permanecem pendentes e não representam, por si só, indeferimento.` },
      ];
      for (const grupo of checklist) {
        secoes.push({
          tipo: "tabela",
          titulo: grupo.titulo,
          cabecalho: ["Situação", "Verificação"],
          linhas: grupo.itens.map((item) => [marcados[`${grupo.id}:${item.id}`] ? "[X] Conferido" : "[ ] Pendente", item.texto]),
          larguras: [20, 80],
        });
      }
      if (paciente.observacoes.trim()) secoes.push({ tipo: "paragrafo", titulo: "Observações", texto: paciente.observacoes.trim() });
      secoes.push({
        tipo: "lista",
        titulo: "Fontes oficiais",
        itens: indicacao.fontes.map((fonte) => `${fonte.titulo}. ${fonte.referencia}. ${fonte.url}`),
      });
      secoes.push({ tipo: "paragrafo", titulo: "Revisão documental", texto: `Conteúdo revisado em ${AF_ONCO_REVISAO}. Base SIGTAP ${atualizacaoInfo.competencia}. Confirmar exigências complementares e o fluxo vigente na Secretaria Estadual de Saúde e no serviço habilitado.` });
      await gerarRelatorioPDF({
        titulo: `Check-list AF-Onco — ${medicamento.nome}`,
        subtitulo: `${codigoFormatado(procedimento.codigo)} · ${indicacao.nome}`,
        badges: [`SIGTAP ${atualizacaoInfo.competencia}`, indicacao.intencao, `${totalMarcados}/${totalItens} conferidos`],
        contextoIA: null,
        secoes,
        nomeArquivo: `checklist-af-onco-${procedimento.codigo}-${new Date().toISOString().slice(0, 10)}`,
        disclaimer: "Check-list de apoio à conferência e autorização · Não substitui o PCDT, a prescrição médica ou a regulação do serviço.",
      });
      toast({ title: "Check-list gerado", description: "O PDF foi criado no layout padrão do sistema." });
    } catch (erro) {
      toast({ title: "Não foi possível gerar o PDF", description: (erro as Error).message, variant: "destructive" });
    } finally {
      setGerando(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="gradient-medical text-primary-foreground">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowLeft className="mr-1 h-4 w-4" /> Voltar
            </Button>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold sm:text-2xl">Exigências AF-Onco</h1>
              <p className="text-xs text-primary-foreground/80 sm:text-sm">Medicamentos do subgrupo 0605 · critérios oficiais e check-list</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl space-y-5 px-4 py-6">
        <Alert>
          <BookOpenCheck className="h-4 w-4" />
          <AlertTitle>Fontes oficiais e revisão em {AF_ONCO_REVISAO}</AlertTitle>
          <AlertDescription>
            Resumo de apoio baseado nos PCDTs, relatórios da Conitec e notas do Ministério da Saúde. A lista de documentos organiza os comprovantes das exigências clínicas; o serviço e a Secretaria Estadual podem exigir formulários adicionais. Consulte sempre a fonte vinculada.
          </AlertDescription>
        </Alert>

        <AfOncoRelatorio medicamentoId={medicamento.id} nome={medicamento.nome} />

        <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Medicamento, código ou indicação" className="pl-9" aria-label="Buscar medicamento AF-Onco" />
            </div>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-sm">
                  <span>Medicamentos 0605</span>
                  <Badge variant="secondary">{medicamentosFiltrados.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {medicamentosFiltrados.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => selecionarMedicamento(med)}
                    className={`w-full rounded-md border p-3 text-left transition-colors ${med.id === medicamento.id ? "border-primary bg-secondary" : "border-transparent hover:bg-muted"}`}
                  >
                    <span className="block text-sm font-medium">{med.nome}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{med.procedimentos.length} {med.procedimentos.length === 1 ? "procedimento" : "apresentações"}</span>
                  </button>
                ))}
                {medicamentosFiltrados.length === 0 && <p className="p-3 text-sm text-muted-foreground">Nenhum medicamento encontrado.</p>}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 text-xs leading-relaxed text-muted-foreground">
                <strong className="text-foreground">11 procedimentos cadastrados</strong>
                <p className="mt-1">Os limites mensais exibidos vêm da base SIGTAP {atualizacaoInfo.competencia} e não equivalem ao número de ciclos.</p>
              </CardContent>
            </Card>
          </aside>

          <section className="min-w-0 space-y-5">
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg"><Pill className="h-5 w-5 text-primary" />{medicamento.nome}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">{procedimento.apresentacao}</p>
                  </div>
                  <Badge variant="outline">{procedimento.limiteMensal}</Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Procedimento/apresentação</Label>
                  <Select value={procedimento.codigo} onValueChange={alterarCodigo}>
                    <SelectTrigger aria-label="Selecionar procedimento AF-Onco"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {medicamento.procedimentos.map((p) => <SelectItem key={p.codigo} value={p.codigo}>{codigoFormatado(p.codigo)} · {p.apresentacao}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Filtrar por intenção</Label>
                  <Select value={intencao} onValueChange={alterarIntencao}>
                    <SelectTrigger aria-label="Filtrar por intenção terapêutica"><SelectValue /></SelectTrigger>
                    <SelectContent>{intencoes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Indicação clínica</Label>
                  <Select value={indicacao.id} onValueChange={setIndicacaoId}>
                    <SelectTrigger aria-label="Selecionar indicação clínica"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {indicacoesFiltradas.map((item) => <SelectItem key={item.id} value={item.id}>{item.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">CID-10: {indicacao.cids} · {indicacao.intencao}</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
              <Button variant={aba === "exigencias" ? "default" : "outline"} onClick={() => setAba("exigencias")}><FileText className="mr-1 h-4 w-4" />Exigências completas</Button>
              <Button variant={aba === "checklist" ? "default" : "outline"} onClick={() => setAba("checklist")}><ClipboardCheck className="mr-1 h-4 w-4" />Gerar check-list</Button>
              <Button variant={aba === "procedimentos" ? "default" : "outline"} onClick={() => setAba("procedimentos")}><FileText className="mr-1 h-4 w-4" />Procedimentos 0304 compatíveis</Button>
            </div>

            {aba === "procedimentos" ? <AfOncoProcedimentos /> : aba === "exigencias" ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Stethoscope className="h-4 w-4 text-primary" />Critérios de inclusão</CardTitle></CardHeader>
                    <CardContent><ListaExigencia itens={indicacao.criteriosInclusao} /></CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><AlertTriangle className="h-4 w-4 text-destructive" />Critérios de exclusão</CardTitle></CardHeader>
                    <CardContent><ListaExigencia itens={indicacao.criteriosExclusao} /></CardContent>
                  </Card>
                </div>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><FlaskConical className="h-4 w-4 text-primary" />Exames e avaliações</CardTitle></CardHeader>
                  <CardContent><ListaExigencia itens={indicacao.exames} /></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4 text-primary" />Documentos e autorização</CardTitle></CardHeader>
                  <CardContent><ListaExigencia itens={indicacao.documentos} /></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base">Apresentação, dose e ciclos</CardTitle></CardHeader>
                  <CardContent className="space-y-3 text-sm leading-relaxed">
                    <div><strong>Apresentação:</strong> {procedimento.apresentacao}</div>
                    <div><strong>Posologia:</strong> {indicacao.posologia}</div>
                    <div><strong>Quantidade de ciclos/duração:</strong> {indicacao.ciclos}</div>
                    <div><strong>Limite no SIGTAP:</strong> {procedimento.limiteMensal}</div>
                  </CardContent>
                </Card>
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Pontos de atenção</AlertTitle>
                  <AlertDescription><ul className="list-disc space-y-1 pl-5">{indicacao.alertas.map((alerta) => <li key={alerta}>{alerta}</li>)}</ul></AlertDescription>
                </Alert>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base">Fontes desta indicação</CardTitle></CardHeader>
                  <CardContent><Fontes indicacao={indicacao} /></CardContent>
                </Card>
                <Button onClick={() => setAba("checklist")}><ClipboardCheck className="mr-1 h-4 w-4" />Preencher check-list desta indicação</Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Dados para o relatório <span className="font-normal text-muted-foreground">(opcionais)</span></CardTitle></CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2"><Label htmlFor="paciente">Paciente</Label><Input id="paciente" value={paciente.nome} onChange={(e) => setPaciente({ ...paciente, nome: e.target.value })} /></div>
                    <div className="space-y-2"><Label htmlFor="cns">CNS</Label><Input id="cns" value={paciente.cns} onChange={(e) => setPaciente({ ...paciente, cns: e.target.value })} /></div>
                    <div className="space-y-2"><Label htmlFor="unidade">Unidade de saúde</Label><Input id="unidade" value={paciente.unidade} onChange={(e) => setPaciente({ ...paciente, unidade: e.target.value })} /></div>
                    <div className="space-y-2"><Label htmlFor="responsavel">Profissional responsável</Label><Input id="responsavel" value={paciente.responsavel} onChange={(e) => setPaciente({ ...paciente, responsavel: e.target.value })} /></div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <CardTitle className="text-base">Check-list de conferência</CardTitle>
                        <p className="mt-1 text-sm text-muted-foreground">{totalMarcados} de {totalItens} itens conferidos</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setMarcados({})}><RotateCcw className="mr-1 h-4 w-4" />Limpar marcações</Button>
                    </div>
                    <Progress value={percentual} aria-label={`${percentual}% do check-list preenchido`} />
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {checklist.map((grupo) => (
                      <div key={grupo.id} className="space-y-3">
                        <h3 className="font-semibold text-primary">{grupo.titulo}</h3>
                        <div className="space-y-2">
                          {grupo.itens.map((item) => {
                            const chave = `${grupo.id}:${item.id}`;
                            return (
                              <label key={chave} className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-3 hover:bg-muted/50">
                                <Checkbox
                                  checked={Boolean(marcados[chave])}
                                  onCheckedChange={(checked) => setMarcados((atual) => ({ ...atual, [chave]: checked === true }))}
                                  className="mt-0.5"
                                  aria-label={item.texto}
                                />
                                <span className="text-sm leading-relaxed">{item.texto}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <div className="space-y-2"><Label htmlFor="observacoes">Observações para o relatório</Label><Textarea id="observacoes" rows={3} value={paciente.observacoes} onChange={(e) => setPaciente({ ...paciente, observacoes: e.target.value })} /></div>
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>Os dados digitados e as marcações não são salvos no sistema. O PDF identifica os itens conferidos e os pendentes.</AlertDescription>
                </Alert>
                <Button onClick={exportarChecklist} disabled={gerando}><FileDown className="mr-1 h-4 w-4" />{gerando ? "Gerando PDF…" : "Gerar relatório check-list em PDF"}</Button>
              </div>
            )}
          </section>
        </div>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Referências gerais do AF-Onco</CardTitle></CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {FONTES_AF_ONCO_GERAIS.map((fonte) => (
              <a key={fonte.url} href={fonte.url} target="_blank" rel="noreferrer" className="flex items-start gap-2 rounded-md border p-3 text-sm hover:bg-muted">
                <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="flex-1"><strong className="block">{fonte.titulo}</strong><span className="text-xs text-muted-foreground">{fonte.referencia}</span></span>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </a>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
