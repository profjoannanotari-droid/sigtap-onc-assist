// Sincronização automática da Tabela Unificada SIGTAP (DATASUS) — subgrupos 0304 e 0605.
// Fonte oficial: ftp://ftp2.datasus.gov.br/pub/sistemas/tup/downloads/
// Cada execução registra em sigtap_sincronizacao: sucesso, sem_novidade ou falha (com crítica para ajuste).
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { unzipSync } from "npm:fflate@0.8.2";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { exigirAdministradora } from "../_shared/admin-auth.ts";

const HOST = "ftp2.datasus.gov.br";
const DIR = "/pub/sistemas/tup/downloads/";
const PADRAO_ARQUIVO = /^TabelaUnificada_(\d{4})(\d{2})_v(\d+)\.zip$/i;
const ARQUIVOS_NECESSARIOS = [
  "tb_procedimento.txt",
  "tb_procedimento_layout.txt",
  "rl_procedimento_cid.txt",
  "rl_procedimento_cid_layout.txt",
  "rl_procedimento_ocupacao.txt",
  "rl_procedimento_ocupacao_layout.txt",
  "tb_descricao.txt",
  "tb_descricao_layout.txt",
  "rl_procedimento_compativel.txt",
  "rl_procedimento_compativel_layout.txt",
];
const SUBGRUPOS = ["0304", "0605"];
const VERSAO_IMPORTADOR = 2;
const MINIMO_ESPERADO_0304 = 100;
const MINIMO_ESPERADO_0605 = 1;
const noRecorte = (codigo: string) => SUBGRUPOS.some((s) => codigo.startsWith(s));

function comPrazo<T>(p: Promise<T>, ms: number, oQue: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<never>((_, r) => setTimeout(() => r(new Error(`tempo esgotado em ${oQue}`)), ms)),
  ]);
}

class Critica extends Error {
  constructor(public etapa: string, mensagem: string, public ajuste: string) {
    super(mensagem);
  }
}

// ---------------- Cliente FTP mínimo (modo passivo) ----------------
class Ftp {
  private conn!: Deno.TcpConn;
  private buf = "";
  private dec = new TextDecoder("latin1");
  private enc = new TextEncoder();

  async conectar() {
    console.log("conectando FTP");
    this.conn = await comPrazo(Deno.connect({ hostname: HOST, port: 21 }), 15000, "conexão");
    console.log("conectado");
    await this.esperar([220]);
    await this.cmd("USER anonymous", [331, 230]);
    await this.cmd("PASS anonymous@notarisigtap", [230, 202]);
    await this.cmd("TYPE I", [200]);
  }

  private async linha(): Promise<string> {
    while (!this.buf.includes("\r\n")) {
      const chunk = new Uint8Array(4096);
      const n = await comPrazo(this.conn.read(chunk), 15000, "resposta do servidor");
      if (n === null) throw new Error("conexão encerrada pelo servidor");
      this.buf += this.dec.decode(chunk.subarray(0, n));
    }
    const i = this.buf.indexOf("\r\n");
    const l = this.buf.slice(0, i);
    this.buf = this.buf.slice(i + 2);
    return l;
  }

  private async esperar(codigos: number[]): Promise<string> {
    let l = await this.linha();
    const codigo = l.slice(0, 3);
    if (l[3] === "-") {
      while (!(l.startsWith(codigo) && l[3] === " ")) l = await this.linha();
    }
    const c = Number(codigo);
    if (!codigos.includes(c)) throw new Error(`resposta inesperada do servidor: ${l}`);
    return l;
  }

  private async cmd(c: string, codigos: number[]) {
    await this.conn.write(this.enc.encode(c + "\r\n"));
    return await this.esperar(codigos);
  }

  private async dados(comando: string): Promise<Uint8Array> {
    const r = await this.cmd("PASV", [227]);
    const m = r.match(/(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)/);
    if (!m) throw new Error("resposta PASV inválida");
    const port = Number(m[5]) * 256 + Number(m[6]);
    const ipPasv = `${m[1]}.${m[2]}.${m[3]}.${m[4]}`;
    const privado = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)/.test(ipPasv);
    console.log("PASV", ipPasv, port);
    const data = await comPrazo(Deno.connect({ hostname: privado ? HOST : ipPasv, port }), 10000, "canal de dados");
    await this.cmd(comando, [125, 150]);
    const partes: Uint8Array[] = [];
    let total = 0;
    const chunk = new Uint8Array(65536);
    while (true) {
      const n = await comPrazo(data.read(chunk), 30000, "transferência");
      if (n === null) break;
      partes.push(chunk.slice(0, n));
      total += n;
    }
    try { data.close(); } catch { /* já fechada */ }
    await this.esperar([226, 250]);
    const out = new Uint8Array(total);
    let off = 0;
    for (const p of partes) { out.set(p, off); off += p.length; }
    return out;
  }

  async listar(dir: string): Promise<string[]> {
    let raw: Uint8Array | null = null;
    let erro: unknown;
    for (let i = 0; i < 3 && !raw; i++) {
      try { raw = await this.dados(`NLST ${dir}`); } catch (e) { erro = e; }
    }
    if (!raw) throw erro;
    return this.dec.decode(raw).split(/\r?\n/).map((s) => s.trim().split("/").pop()!).filter(Boolean);
  }

  async baixar(caminho: string) {
    return await this.dados(`RETR ${caminho}`);
  }

  fechar() {
    try { this.conn.write(this.enc.encode("QUIT\r\n")); this.conn.close(); } catch { /* ignore */ }
  }
}

// ---------------- Parser de arquivos de largura fixa ----------------
type Layout = Record<string, { inicio: number; fim: number }>;

function lerLayout(txt: string, arquivo: string, colunas: string[]): Layout {
  const layout: Layout = {};
  for (const l of txt.split(/\r?\n/)) {
    const p = l.split(",").map((s) => s.trim());
    if (p.length < 4 || !/^\d+$/.test(p[2])) continue;
    layout[p[0].toUpperCase()] = { inicio: Number(p[2]), fim: Number(p[3]) };
  }
  const faltando = colunas.filter((c) => !layout[c]);
  if (faltando.length) {
    throw new Critica(
      "layout",
      `O layout de ${arquivo} não traz as colunas esperadas: ${faltando.join(", ")}.`,
      "O DATASUS alterou a estrutura dos arquivos. É preciso revisar os nomes das colunas no módulo de sincronização.",
    );
  }
  return layout;
}

function campo(l: string, lay: Layout, c: string) {
  return l.slice(lay[c].inicio - 1, lay[c].fim).trim();
}

function idade(meses: string): string {
  const n = Number(meses);
  if (!Number.isFinite(n) || n >= 9999) return "";
  if (n >= 12) {
    const anos = Math.floor(n / 12);
    const meses = n % 12;
    return meses > 0 ? `${anos} Ano(s) e ${meses} Mes(es)` : `${anos} Ano(s)`;
  }
  return `${n} Mes(es)`;
}

function sexo(s: string) {
  return s === "F" ? "Feminino" : s === "M" ? "Masculino" : "Ambos";
}

function valor(v: string) {
  const n = Number(v);
  return Number.isFinite(n) ? n / 100 : 0;
}

const REGISTROS: Record<string, string> = {
  "01": "BPA (Consolidado)",
  "02": "BPA (Individualizado)",
  "03": "AIH (Proc. Principal)",
  "04": "AIH (Proc. Especial)",
  "05": "AIH (Proc. Secundário)",
  "06": "APAC (Proc. Principal)",
  "07": "APAC (Proc. Secundário)",
};

function categoriaCompatibilidade(registroPrincipal: string, registroCompativel: string, tipo: string): string {
  const principal = REGISTROS[registroPrincipal];
  const compativel = REGISTROS[registroCompativel];
  if (!principal || !compativel) {
    throw new Critica(
      "compatibilidade",
      `Foi encontrado um modo de registro não reconhecido (${registroPrincipal} > ${registroCompativel}).`,
      "O DATASUS incluiu um modo de registro novo. Revisar o dicionário de categorias da sincronização.",
    );
  }
  const tipos: Record<string, string> = {
    "1": "Compativel",
    "2": "Excludente",
    "3": "Concomitantes - APACs diferentes para o mesmo paciente",
  };
  if (!tipos[tipo]) {
    throw new Critica(
      "compatibilidade",
      `Foi encontrado um tipo de compatibilidade não reconhecido (${tipo}).`,
      "O DATASUS incluiu um tipo de vínculo novo. Revisar o dicionário de categorias da sincronização.",
    );
  }
  return `${principal} x ${compativel} - ${tipos[tipo]}`;
}

function competenciaCurta(valor: string): string {
  return valor.length === 6 ? `${valor.slice(4)}/${valor.slice(0, 4)}` : "";
}

// ---------------- Execução ----------------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (b: unknown, s = 200) =>
    new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  // Só a rotina automática ou uma administradora podem disparar a sincronização.
  if (authenticateCronRequest(req) !== null) {
    const acesso = await exigirAdministradora(req);
    if (!acesso.ok) return json({ error: acesso.erro }, acesso.status);
  }
  const texto = await req.text();
  // O DATASUS bloqueia IPs estrangeiros: fora de sa-east-1, reencaminha a mesma chamada para lá.
  const regiao = Deno.env.get("SB_REGION");
  if (regiao && regiao !== "sa-east-1" && !req.headers.get("x-reencaminhado")) {
    const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/sincronizar-sigtap`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: req.headers.get("authorization") ?? "",
        apikey: req.headers.get("apikey") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "",
        "x-region": "sa-east-1",
        "x-reencaminhado": "1",
      },
      body: texto || "{}",
    });
    return new Response(await r.text(), { status: r.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const body = (() => { try { return JSON.parse(texto || "{}"); } catch { return {}; } })() as { diagnostico?: boolean; forcar?: boolean };
  const diagnostico = body.diagnostico === true;
  const forcar = body.forcar === true;
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // trava: impede duas execuções simultâneas (a inspeção técnica não grava histórico)
  if (!diagnostico) {
    const { data: emCurso } = await sb
      .from("sigtap_sincronizacao")
      .select("id")
      .eq("status", "executando")
      .gte("created_at", new Date(Date.now() - 15 * 60_000).toISOString())
      .limit(1);
    if (emCurso && emCurso.length) return json({ status: "executando", mensagem: "Já existe uma sincronização em andamento." });
  }

  const { data: reg } = diagnostico ? { data: null } : await sb
    .from("sigtap_sincronizacao")
    .insert({ status: "executando", mensagem: "Sincronização iniciada." })
    .select("id")
    .single();
  const finalizar = async (status: string, mensagem: string, competencia: string | null, detalhes: unknown) => {
    if (reg?.id) await sb.from("sigtap_sincronizacao").update({ status, mensagem, competencia, detalhes }).eq("id", reg.id);
    return json({ status, mensagem, competencia, detalhes });
  };

  const ftp = new Ftp();
  let competencia: string | null = null;
  try {
    try {
      await ftp.conectar();
    } catch (e) {
      throw new Critica(
        "conexao",
        `Não foi possível conectar ao servidor do DATASUS (${HOST}): ${(e as Error).message}.`,
        "O servidor pode estar fora do ar (nova tentativa amanhã) ou o endereço oficial mudou. Se a falha persistir por vários dias, revisar o endereço da fonte.",
      );
    }

    let nomes: string[];
    try {
      nomes = await ftp.listar(DIR);
    } catch (e) {
      throw new Critica(
        "listagem",
        `A pasta ${DIR} não pôde ser lida: ${(e as Error).message}.`,
        "O DATASUS pode ter mudado a pasta onde publica a Tabela Unificada. Revisar o caminho da fonte.",
      );
    }

    const candidatos = nomes
      .map((n) => ({ n, m: n.match(PADRAO_ARQUIVO) }))
      .filter((x) => x.m)
      .map((x) => ({ nome: x.n, chave: Number(x.m![1] + x.m![2]), ano: x.m![1], mes: x.m![2], versao: x.m![3] }))
      .sort((a, b) => b.chave - a.chave || b.versao.localeCompare(a.versao));

    if (!candidatos.length) {
      throw new Critica(
        "arquivo",
        `Nenhum arquivo no padrão "TabelaUnificada_AAAAMM_vXXXX.zip" foi encontrado (${nomes.length} itens na pasta).`,
        "O DATASUS mudou o nome dos arquivos publicados. É preciso ajustar o padrão de busca.",
      );
    }

    const alvo = candidatos[0];
    competencia = `${alvo.mes}/${alvo.ano}`;

    const { data: existente } = await sb.from("sigtap_bases").select("arquivo, versao_importador").eq("competencia", competencia).maybeSingle();
    if (!diagnostico && !forcar && existente && existente.arquivo === alvo.nome && existente.versao_importador >= VERSAO_IMPORTADOR) {
      ftp.fechar();
      return await finalizar("sem_novidade", `Competência ${competencia} já está atualizada (${alvo.nome}).`, competencia, null);
    }

    let zip: Uint8Array;
    try {
      zip = await ftp.baixar(DIR + alvo.nome);
    } catch (e) {
      throw new Critica("download", `Falha ao baixar ${alvo.nome}: ${(e as Error).message}.`, "Nova tentativa automática no próximo dia.");
    }
    ftp.fechar();

    if (diagnostico) {
      const todos = unzipSync(zip);
      const decDiagnostico = new TextDecoder("latin1");
      const textos = Object.fromEntries(Object.entries(todos).map(([n, v]) => [n.toLowerCase(), decDiagnostico.decode(v)]));
      const layouts = Object.fromEntries(Object.entries(textos).filter(([n]) => /_(layout)\.txt$/.test(n) && /compat|descric|forma_organizacao|sub_grupo|tb_procedimento/.test(n)));
      const linhas0605 = (prefixo: string) => (textos[prefixo] ?? "").split(/\r?\n/).filter((l) => l.startsWith("0605"));
      const compat0605 = linhas0605("rl_procedimento_compativel.txt");
      const tipos: Record<string, number> = {};
      for (const l of compat0605) {
        const k = `${l.slice(10, 12)}>${l.slice(22, 24)} tipo=${l.slice(24, 25)}`;
        tipos[k] = (tipos[k] ?? 0) + 1;
      }
      return json({
        competencia,
        layouts,
        totais0605: {
          procedimentos: linhas0605("tb_procedimento.txt").length,
          descricoes: linhas0605("tb_descricao.txt").length,
          compatibilidades: compat0605.length,
          formas: linhas0605("tb_forma_organizacao.txt").length,
        },
        amostras0605: {
          procedimentos: linhas0605("tb_procedimento.txt").slice(0, 3),
          descricoes: linhas0605("tb_descricao.txt").slice(0, 1).map((l) => l.slice(0, 800)),
          compatibilidades: compat0605.slice(0, 5),
          formas: linhas0605("tb_forma_organizacao.txt").slice(0, 5),
        },
        tiposCompatibilidade0605: tipos,
      });
    }

    let arquivos: Record<string, Uint8Array>;
    try {
      arquivos = unzipSync(zip, { filter: (f) => ARQUIVOS_NECESSARIOS.includes(f.name.toLowerCase().split("/").pop()!) });
    } catch (e) {
      throw new Critica("descompactar", `O arquivo ${alvo.nome} não pôde ser aberto: ${(e as Error).message}.`, "O formato do pacote mudou ou o download veio corrompido.");
    }
    const dec = new TextDecoder("latin1");
    const txt: Record<string, string> = {};
    for (const [k, v] of Object.entries(arquivos)) txt[k.toLowerCase().split("/").pop()!] = dec.decode(v);
    const faltam = ARQUIVOS_NECESSARIOS.filter((f) => !(f in txt));
    if (faltam.length) {
      throw new Critica("conteudo", `O pacote ${alvo.nome} não contém: ${faltam.join(", ")}.`, "O DATASUS reorganizou os arquivos da Tabela Unificada. Revisar os nomes esperados.");
    }

    const layP = lerLayout(txt["tb_procedimento_layout.txt"], "tb_procedimento", ["CO_PROCEDIMENTO", "NO_PROCEDIMENTO", "TP_SEXO", "VL_IDADE_MINIMA", "VL_IDADE_MAXIMA", "VL_SH", "VL_SA"]);
    const layC = lerLayout(txt["rl_procedimento_cid_layout.txt"], "rl_procedimento_cid", ["CO_PROCEDIMENTO", "CO_CID"]);
    const layO = lerLayout(txt["rl_procedimento_ocupacao_layout.txt"], "rl_procedimento_ocupacao", ["CO_PROCEDIMENTO", "CO_OCUPACAO"]);
    const layD = lerLayout(txt["tb_descricao_layout.txt"], "tb_descricao", ["CO_PROCEDIMENTO", "DS_PROCEDIMENTO"]);
    const layComp = lerLayout(txt["rl_procedimento_compativel_layout.txt"], "rl_procedimento_compativel", [
      "CO_PROCEDIMENTO_PRINCIPAL", "CO_REGISTRO_PRINCIPAL", "CO_PROCEDIMENTO_COMPATIVEL",
      "CO_REGISTRO_COMPATIVEL", "TP_COMPATIBILIDADE", "QT_PERMITIDA", "DT_COMPETENCIA",
    ]);

    const cids = new Map<string, string[]>();
    for (const l of txt["rl_procedimento_cid.txt"].split(/\r?\n/)) {
      const c = campo(l, layC, "CO_PROCEDIMENTO");
      if (!noRecorte(c)) continue;
      const k = c.replace(/^0+/, "");
      (cids.get(k) ?? cids.set(k, []).get(k)!).push(campo(l, layC, "CO_CID"));
    }
    const cbos = new Map<string, string[]>();
    for (const l of txt["rl_procedimento_ocupacao.txt"].split(/\r?\n/)) {
      const c = campo(l, layO, "CO_PROCEDIMENTO");
      if (!noRecorte(c)) continue;
      const k = c.replace(/^0+/, "");
      (cbos.get(k) ?? cbos.set(k, []).get(k)!).push(campo(l, layO, "CO_OCUPACAO"));
    }
    const descricoes = new Map<string, string>();
    for (const l of txt["tb_descricao.txt"].split(/\r?\n/)) {
      const c = campo(l, layD, "CO_PROCEDIMENTO");
      if (!noRecorte(c)) continue;
      const descricao = campo(l, layD, "DS_PROCEDIMENTO").replace(/\s*\|\|\s*/g, " ").replace(/\s+/g, " ").trim();
      descricoes.set(c.replace(/^0+/, ""), descricao);
    }

    const nomesProcedimentos = new Map<string, string>();
    const procedimentos: Record<string, unknown>[] = [];
    for (const l of txt["tb_procedimento.txt"].split(/\r?\n/)) {
      const c = campo(l, layP, "CO_PROCEDIMENTO");
      if (c.length !== 10) continue;
      const codigo = c.replace(/^0+/, "");
      const nome = campo(l, layP, "NO_PROCEDIMENTO");
      nomesProcedimentos.set(codigo, nome);
      if (!noRecorte(c)) continue;
      const sa = valor(campo(l, layP, "VL_SA"));
      const sh = valor(campo(l, layP, "VL_SH"));
      procedimentos.push({
        codigo,
        nome,
        descricao: descricoes.get(codigo) ?? "",
        valor: sa > 0 ? sa : sh,
        cbosCompativeis: [...new Set(cbos.get(codigo) ?? [])].sort(),
        cidsCompativeis: [...new Set(cids.get(codigo) ?? [])].sort(),
        idadeMinima: idade(campo(l, layP, "VL_IDADE_MINIMA")),
        idadeMaxima: idade(campo(l, layP, "VL_IDADE_MAXIMA")),
        sexo: sexo(campo(l, layP, "TP_SEXO")),
        subgrupo: c.slice(0, 6),
      });
    }

    const compatibilidades: Record<string, Record<string, unknown>[]> = {};
    let vinculos0605 = 0;
    for (const l of txt["rl_procedimento_compativel.txt"].split(/\r?\n/)) {
      const principal10 = campo(l, layComp, "CO_PROCEDIMENTO_PRINCIPAL");
      const compativel10 = campo(l, layComp, "CO_PROCEDIMENTO_COMPATIVEL");
      if (!noRecorte(principal10)) continue;
      const principal = principal10.replace(/^0+/, "");
      const compativel = compativel10.replace(/^0+/, "");
      if (noRecorte(compativel10) && compativel10.startsWith("0605")) vinculos0605++;
      const categoria = categoriaCompatibilidade(
        campo(l, layComp, "CO_REGISTRO_PRINCIPAL"),
        campo(l, layComp, "CO_REGISTRO_COMPATIVEL"),
        campo(l, layComp, "TP_COMPATIBILIDADE"),
      );
      const item = {
        categoria,
        codigo: compativel,
        nome: nomesProcedimentos.get(compativel) ?? compativel,
        quantidade: Number(campo(l, layComp, "QT_PERMITIDA")) || 0,
        desde: competenciaCurta(campo(l, layComp, "DT_COMPETENCIA")),
      };
      (compatibilidades[principal] ??= []).push(item);
    }
    for (const lista of Object.values(compatibilidades)) {
      lista.sort((a, b) => String(a.codigo).localeCompare(String(b.codigo)) || String(a.categoria).localeCompare(String(b.categoria)));
    }

    const total0304 = procedimentos.filter((p) => String(p.codigo).startsWith("304")).length;
    const total0605 = procedimentos.filter((p) => String(p.codigo).startsWith("605")).length;
    const semDescricao0605 = procedimentos.filter((p) => String(p.codigo).startsWith("605") && !p.descricao).length;
    const totalVinculos = Object.values(compatibilidades).reduce((s, lista) => s + lista.length, 0);
    if (total0304 < MINIMO_ESPERADO_0304 || total0605 < MINIMO_ESPERADO_0605 || semDescricao0605 > 0 || vinculos0605 === 0) {
      throw new Critica(
        "validacao",
        `A leitura ficou incompleta: ${total0304} procedimentos 0304, ${total0605} medicamentos 0605, ${semDescricao0605} descrições 0605 ausentes e ${vinculos0605} vínculos com 0605.`,
        "As posições das colunas ou o conteúdo do pacote podem ter mudado. A base não foi substituída; revisar a leitura dos procedimentos, descrições e compatibilidades.",
      );
    }

    const { error } = await sb.from("sigtap_bases").upsert({
      competencia,
      arquivo: alvo.nome,
      total_procedimentos: procedimentos.length,
      procedimentos,
      compatibilidades,
      versao_importador: VERSAO_IMPORTADOR,
      created_at: new Date().toISOString(),
    });
    if (error) throw new Critica("gravacao", `Falha ao gravar a base: ${error.message}.`, "Problema no armazenamento; nova tentativa automática amanhã.");

    return await finalizar(
      "sucesso",
      `Competência ${competencia} importada do DATASUS: ${total0304} procedimentos 0304 e ${total0605} medicamentos 0605, com descrições e ${totalVinculos} vínculos de compatibilidade.`,
      competencia,
      { arquivo: alvo.nome, total: procedimentos.length, total0304, total0605, totalVinculos, vinculos0605 },
    );
  } catch (e) {
    ftp.fechar();
    const c = e instanceof Critica ? e : new Critica("inesperado", (e as Error).message, "Erro não previsto; revisar o módulo de sincronização.");
    return await finalizar("falha", c.message, competencia, { etapa: c.etapa, ajuste: c.ajuste });
  }
});
