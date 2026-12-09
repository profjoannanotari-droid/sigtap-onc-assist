import { useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { gerarRelatorioPDF } from "@/lib/pdfReport";
import { montarRelatorioCompletoAfOnco } from "@/lib/afOncoRelatorio";

export function AfOncoRelatorio({ medicamentoId, nome }: { medicamentoId: string; nome: string }) {
  const [gerando, setGerando] = useState(false);
  async function exportar(id?: string) {
    setGerando(true);
    try {
      await gerarRelatorioPDF(montarRelatorioCompletoAfOnco(id));
      toast({ title: "Relatório completo gerado", description: "Inclui as informações clínicas cadastradas e os códigos de quimioterapia compatíveis por medicamento." });
    } catch (erro) {
      toast({ title: "Não foi possível gerar o relatório", description: (erro as Error).message, variant: "destructive" });
    } finally { setGerando(false); }
  }
  return <Card>
    <CardHeader className="pb-3"><CardTitle className="text-base">Relatório completo AF-Onco</CardTitle></CardHeader>
    <CardContent className="space-y-3">
      <p className="text-sm text-muted-foreground">Todas as informações clínicas cadastradas dos PCDTs e fontes oficiais: inclusão, exclusão, exames, documentos, apresentações, doses e ciclos por indicação. Inclui os códigos 0304 compatíveis com cada medicamento, indicação da QT, quantidades, vigência e fichas completas SIGTAP.</p>
      <div className="flex flex-wrap gap-2">
        <Button className="h-auto min-h-10 max-w-full whitespace-normal py-2 text-left" disabled={gerando} onClick={() => exportar()}><FileDown className="mr-1 h-4 w-4 shrink-0" />{gerando ? "Gerando relatório…" : "Gerar PDF completo — todos os medicamentos"}</Button>
        <Button className="h-auto min-h-10 max-w-full whitespace-normal py-2 text-left" variant="outline" disabled={gerando} onClick={() => exportar(medicamentoId)}><FileDown className="mr-1 h-4 w-4 shrink-0" />Gerar PDF — {nome}</Button>
      </div>
      <p className="text-xs text-muted-foreground">O PDF inclui todas as indicações e apresentações do escopo escolhido, sem os filtros da tela. Não reproduz os PCDTs na íntegra: traz o conteúdo cadastrado com os links dos documentos originais. A compatibilidade de cobrança não substitui a avaliação clínica.</p>
    </CardContent>
  </Card>;
}