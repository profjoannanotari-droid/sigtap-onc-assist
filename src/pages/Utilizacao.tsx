import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AREAS_USO, mesBrasilia } from "@/lib/utilizacao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
type Row = { user_id: string; name: string; email: string; registered_at: string; first_access: string | null; last_access: string | null; visits: number; returns: number; pages: number; pdfs: number; areas: { area: string; pages: number; pdfs: number }[] };
const date = (v: string | null) => v ? new Date(v).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "Sem acesso registrado";
export default function Utilizacao() {
  const [params, setParams] = useSearchParams();
  const value = params.get("mes"); const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(value ?? "") ? value! : mesBrasilia();
  const query = useQuery({ queryKey: ["utilizacao", month], queryFn: async () => { const { data, error } = await supabase.rpc("admin_usage_month", { _month: `${month}-01` }); if (error) throw error; return data as unknown as Row[]; } });
  const rows = query.data ?? [];
  return <main className="min-h-screen bg-background"><div className="container mx-auto p-4 sm:p-8 space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-primary">Utilização do sistema</h1><p className="text-muted-foreground">Acompanhamento exclusivo da administradora por conta e mês.</p></div><Button asChild variant="outline"><Link to="/">Voltar ao início</Link></Button></div>
    <div className="flex flex-wrap items-end gap-3"><div><Label htmlFor="mes">Mês de utilização</Label><Input id="mes" type="month" value={month} onChange={e => setParams(p => { p.set("mes", e.target.value); return p; })} /></div><Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}>Atualizar dados</Button></div>
    <p className="text-sm text-muted-foreground">Uma visita reúne atividades com menos de 30 minutos de intervalo. Retorno é uma nova visita após a primeira visita registrada da conta. O mês usa o horário de Brasília; primeiro e último acesso consideram todo o histórico. Os registros começam nesta versão, sem identificar visitas anônimas anteriores.</p>
    {query.isLoading ? <p role="status">Carregando utilização…</p> : query.isError ? <p role="alert" className="text-destructive">Não foi possível consultar a utilização. Confira sua permissão e tente atualizar.</p> : <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[["Contas ativas", rows.filter(r => r.pages > 0 || r.pdfs > 0).length], ["Visitas iniciadas no mês", rows.reduce((a,r) => a+r.visits,0)], ["Acessos às áreas",rows.reduce((a,r) => a+r.pages,0)], ["PDFs gerados",rows.reduce((a,r) => a+r.pdfs,0)]].map(([label,n]) => <Card key={label}><CardContent className="pt-5"><p className="text-sm text-muted-foreground">{label}</p><p className="text-2xl font-bold">{n}</p></CardContent></Card>)}</div>
      <div className="overflow-x-auto border rounded-lg"><Table><TableHeader><TableRow>{["Conta", "Primeiro acesso", "Último acesso", "Visitas no mês", "Retornos no mês", "Áreas acessadas no mês", "PDFs no mês"].map(t => <TableHead key={t}>{t}</TableHead>)}</TableRow></TableHeader><TableBody>
        {rows.length === 0 ? <TableRow><TableCell colSpan={7}>Nenhuma conta cadastrada.</TableCell></TableRow> : rows.map(r => <TableRow key={r.user_id}><TableCell><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.email}</p></TableCell><TableCell>{date(r.first_access)}</TableCell><TableCell>{date(r.last_access)}</TableCell><TableCell>{r.visits}</TableCell><TableCell>{r.returns}</TableCell><TableCell>{r.areas.length ? r.areas.map(a => <p key={a.area}>{AREAS_USO[a.area] ?? a.area}: {a.pages} acessos · {a.pdfs} PDFs</p>) : "Sem atividade no mês"}</TableCell><TableCell>{r.pdfs}</TableCell></TableRow>)}
      </TableBody></Table></div>
    </>}
  </div></main>;
}
