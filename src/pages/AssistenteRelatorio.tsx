import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Sparkles, FileDown, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { chamarFuncaoCloud } from "@/lib/lovableFunctions";
import { montarContexto } from "@/lib/assistenteContexto";
import { gerarRelatorioPDF, type SecaoRelatorio } from "@/lib/pdfReport";
import { atualizacaoInfo } from "@/data/atualizacao";
import type { Procedimento } from "@/data/sigtap";

interface Relatorio {
  titulo: string;
  respondivel: boolean;
  resumo: string;
  secoes: { titulo: string; texto: string; itens: string[] }[];
  codigosCitados: string[];
  limitacoes: string;
}

const EXEMPLOS = [
  "Quais procedimentos de radioterapia são compatíveis com o CID C50 e seus valores?",
  "Relatório sobre o Mesilato de Imatinibe 100 mg: descrição, quantidade e procedimentos principais.",
  "Quais medicamentos do subgrupo 0605 existem e a quais quimioterapias estão vinculados?",
];

export default function AssistenteRelatorio() {
  const navigate = useNavigate();
  const [pergunta, setPergunta] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [rel, setRel] = useState<Relatorio | null>(null);
  const [base, setBase] = useState<Procedimento[]>([]);
  const [invalidos, setInvalidos] = useState<string[]>([]);

  async function gerar() {
    if (!pergunta.trim()) return;
    setCarregando(true);
    setRel(null);
    try {
      const ctx = montarContexto(pergunta);
      const r = await chamarFuncaoCloud<{ relatorio: Relatorio }>("assistente-relatorio", {
        body: { pergunta, contexto: ctx.texto },
      });
      // Confere se todo código citado existe na base do sistema
      const norm = (c: string) => c.replace(/\D/g, "").replace(/^0+/, "");
      setInvalidos(r.relatorio.codigosCitados.filter((c) => !ctx.codigosValidos.has(norm(c))));
      setRel(r.relatorio);
      setBase(ctx.procedimentos);
    } catch (e) {
      toast({ title: "Não foi possível gerar o relatório", description: (e as Error).message, variant: "destructive" });
    }
    setCarregando(false);
  }

  async function exportar() {
    if (!rel) return;
    const secoes: SecaoRelatorio[] = [
      { tipo: "paragrafo", titulo: "Pedido", texto: pergunta },
      { tipo: "paragrafo", titulo: "Resposta", texto: rel.resumo },
    ];
    for (const s of rel.secoes) {
      if (s.texto) secoes.push({ tipo: "paragrafo", titulo: s.titulo, texto: s.texto });
      if (s.itens.length) secoes.push({ tipo: "lista", titulo: s.texto ? undefined : s.titulo, itens: s.itens });
    }
    if (base.length) {
      secoes.push({
        tipo: "tabela",
        titulo: "Dados do sistema consultados",
        cabecalho: ["Código", "Procedimento", "Valor (R$)"],
        linhas: base.map((p) => [p.codigo.padStart(10, "0"), p.nome, p.valor.toFixed(2)]),
        larguras: [18, 64, 18],
      });
    }
    if (rel.limitacoes) secoes.push({ tipo: "paragrafo", titulo: "Limitações", texto: rel.limitacoes });
    await gerarRelatorioPDF({
      titulo: rel.titulo,
      subtitulo: `Relatório personalizado · Base SIGTAP ${atualizacaoInfo.competencia}`,
      badges: [`Competência ${atualizacaoInfo.competencia}`, `${base.length} procedimentos consultados`],
      contextoIA: null,
      secoes,
      nomeArquivo: `relatorio-personalizado-${new Date().toISOString().slice(0, 10)}`,
      disclaimer: "Gerado exclusivamente a partir dos dados do sistema · Não substitui o julgamento profissional.",
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-primary-foreground hover:bg-primary-foreground/10">
            <ArrowLeft className="w-4 h-4 mr-1" />Voltar
          </Button>
          <h1 className="text-lg sm:text-xl font-semibold">Assistente de relatórios</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6 space-y-6 max-w-4xl">
        <Card>
          <CardHeader><CardTitle className="text-base">O que você deseja no relatório?</CardTitle>
            <p className="text-sm text-muted-foreground">As respostas usam somente a base SIGTAP {atualizacaoInfo.competencia} do sistema (0304 e 0605). Quando a informação não existir, o assistente avisa.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea rows={4} value={pergunta} onChange={(e) => setPergunta(e.target.value)} placeholder="Ex.: Quais procedimentos são compatíveis com o CID C61 e qual o valor de cada um?" />
            <div className="flex flex-wrap gap-2">
              {EXEMPLOS.map((ex) => (
                <Button key={ex} variant="outline" size="sm" className="h-auto whitespace-normal text-left text-xs" onClick={() => setPergunta(ex)}>{ex}</Button>
              ))}
            </div>
            <Button onClick={gerar} disabled={carregando || !pergunta.trim()}>
              <Sparkles className="w-4 h-4 mr-1" />{carregando ? "Consultando a base…" : "Gerar resposta"}
            </Button>
          </CardContent>
        </Card>

        {rel && (
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-base">{rel.titulo}</CardTitle>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant={rel.respondivel ? "secondary" : "destructive"}>{rel.respondivel ? "Respondido com dados do sistema" : "Dados insuficientes"}</Badge>
                  <Badge variant="outline">{base.length} procedimentos consultados</Badge>
                </div>
              </div>
              <Button size="sm" onClick={exportar}><FileDown className="w-4 h-4 mr-1" />Exportar PDF</Button>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {invalidos.length > 0 && (
                <div className="flex gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-destructive">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>Atenção: os códigos {invalidos.join(", ")} citados não existem na base do sistema. Desconsidere-os.</p>
                </div>
              )}
              <p className="whitespace-pre-line">{rel.resumo}</p>
              {rel.secoes.map((s, i) => (
                <div key={i} className="space-y-1">
                  <h3 className="font-semibold text-primary">{s.titulo}</h3>
                  {s.texto && <p className="whitespace-pre-line">{s.texto}</p>}
                  {s.itens.length > 0 && <ul className="list-disc pl-5 space-y-0.5">{s.itens.map((it, j) => <li key={j}>{it}</li>)}</ul>}
                </div>
              ))}
              {rel.limitacoes && <p className="text-muted-foreground"><strong>Limitações:</strong> {rel.limitacoes}</p>}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
