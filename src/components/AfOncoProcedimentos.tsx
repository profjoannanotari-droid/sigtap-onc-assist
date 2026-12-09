import { useState } from "react";
import { atualizacaoInfo } from "@/data/atualizacao";
import { listarVinculosAfOnco, type Procedimento } from "@/lib/afOncoCompatibilidades";
import { ProcedimentoDetail } from "@/components/ProcedimentoDetail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formatar = (codigo: string) => codigo.replace(/(\d{2})(\d{2})(\d{2})(\d{3})(\d)/, "$1.$2.$3.$4-$5");
const normalizar = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function AfOncoProcedimentos() {
  const [busca, setBusca] = useState("");
  const [medicamento, setMedicamento] = useState("todos");
  const [detalhe, setDetalhe] = useState<Procedimento | null>(null);
  const vinculos = listarVinculosAfOnco();
  const medicamentos = [...new Map(vinculos.map((v) => [v.codigo0605, v.nome0605])).entries()];
  const filtrados = vinculos.filter((v) => {
    if (medicamento !== "todos" && v.codigo0605 !== medicamento) return false;
    const q = normalizar(busca.trim());
    return !q || normalizar(`${v.codigo0304} ${v.nome0304} ${v.codigo0605} ${v.nome0605} ${v.procedimento?.cidsCompativeis.join(" ") ?? ""}`).includes(q)
      || (q.replace(/\D/g, "").length >= 6 && `${v.codigo0304} ${v.codigo0605}`.includes(q.replace(/\D/g, "")));
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Procedimentos 0304 compatíveis com 0605</CardTitle>
        <p className="text-sm text-muted-foreground">Todos os vínculos oficiais da competência {atualizacaoInfo.competencia}, independentemente do medicamento selecionado acima. A compatibilidade de cobrança não substitui os critérios clínicos do PCDT.</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{new Set(filtrados.map((v) => v.codigo0304)).size} procedimentos 0304</Badge>
          <Badge variant="outline">{filtrados.length} regras de compatibilidade</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="busca-0304">Buscar procedimento, medicamento ou CID-10</Label><Input id="busca-0304" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Código, nome ou CID-10" /></div>
          <div className="space-y-2"><Label>Medicamento/apresentação 0605</Label><Select value={medicamento} onValueChange={setMedicamento}><SelectTrigger aria-label="Filtrar vínculos por medicamento 0605"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os medicamentos 0605</SelectItem>{medicamentos.map(([codigo, nome]) => <SelectItem key={codigo} value={codigo}>{formatar(codigo)} · {nome}</SelectItem>)}</SelectContent></Select></div>
        </div>
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted"><tr><th className="p-3">Procedimento 0304</th><th className="p-3">Medicamento 0605</th><th className="p-3">Regra oficial</th><th className="p-3">Quantidade máxima</th><th className="p-3">Desde</th></tr></thead>
            <tbody>{filtrados.map((v) => <tr key={`${v.codigo0304}:${v.codigo0605}:${v.categoria}:${v.quantidade}:${v.desde}`} className="border-t align-top">
              <td className="min-w-[230px] p-3"><span className="block font-medium">{formatar(v.codigo0304)}</span><span className="block">{v.nome0304}</span>{v.procedimento && <Button variant="link" className="h-auto px-0 py-1" onClick={() => setDetalhe(v.procedimento!)}>Ver ficha completa</Button>}</td>
              <td className="min-w-[200px] p-3"><span className="block font-medium">{formatar(v.codigo0605)}</span>{v.nome0605}</td>
              <td className="min-w-[200px] p-3">{v.categoria}<span className="mt-1 block text-xs text-muted-foreground">Principal: {formatar(v.principal)} · Secundário/vinculado: {formatar(v.secundario)}</span></td>
              <td className="p-3">{v.quantidade > 0 ? v.quantidade : "Não informada na regra"}</td><td className="whitespace-nowrap p-3">{v.desde || "Não informada"}</td>
            </tr>)}</tbody>
          </table>
          {!filtrados.length && <p className="p-4 text-sm text-muted-foreground">Nenhum vínculo encontrado para estes filtros.</p>}
        </div>
        <p className="text-xs text-muted-foreground">A quantidade refere-se ao medicamento vinculado, na unidade de sua apresentação SIGTAP, e não ao número de ciclos. Abra a ficha completa para descrição, valores, CIDs, CBOs, idade, sexo e demais compatibilidades.</p>
      </CardContent>
      <ProcedimentoDetail procedimento={detalhe} open={Boolean(detalhe)} onOpenChange={(open) => { if (!open) setDetalhe(null); }} />
    </Card>
  );
}