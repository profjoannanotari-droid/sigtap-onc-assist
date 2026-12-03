// Assistente de relatórios: responde apenas com base nos dados do sistema enviados pelo app.
import { streamResponse, GatewayError } from "npm:@lovable.dev/ai-gateway@0.1.21";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SYSTEM = `Você é o assistente do sistema NotariSIGTAP-QT. Responda em português do Brasil, em tom técnico e sóbrio.
REGRAS OBRIGATÓRIAS:
- Use EXCLUSIVAMENTE os DADOS DO SISTEMA fornecidos. Não use conhecimento externo, diretrizes, estatísticas, portarias ou fontes que não estejam nos dados.
- Nunca invente códigos, valores, quantidades, CIDs ou nomes. Copie-os exatamente como aparecem.
- Se os dados não bastarem para responder, diga claramente o que falta em "limitacoes" e marque "respondivel" como false ou responda só a parte coberta.
- Em "codigosCitados" liste todos os códigos de procedimento que você mencionou.
- Quando o pedido abranger vários procedimentos, apresente TODOS os procedimentos dos dados, um por seção, com descrição, valor, idade, sexo, CBOs, CIDs e compatibilidades por tipo. Os dados fornecidos são completos: não diga que faltam informações que estão neles.
- Não use markdown.`;

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["titulo", "respondivel", "resumo", "secoes", "codigosCitados", "limitacoes"],
  properties: {
    titulo: { type: "string" },
    respondivel: { type: "boolean" },
    resumo: { type: "string" },
    secoes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["titulo", "texto", "itens"],
        properties: { titulo: { type: "string" }, texto: { type: "string" }, itens: { type: "array", items: { type: "string" } } },
      },
    },
    codigosCitados: { type: "array", items: { type: "string" } },
    limitacoes: { type: "string" },
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { pergunta, contexto } = await req.json();
    if (typeof pergunta !== "string" || !pergunta.trim() || typeof contexto !== "string")
      return json({ error: "Escreva o que deseja no relatório." }, 400);

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: SYSTEM,
      input: [{ role: "user", content: `PEDIDO DA USUÁRIA:\n${pergunta.slice(0, 2000)}\n\nDADOS DO SISTEMA:\n${contexto.slice(0, 400000)}` }],
      text: { format: { type: "json_schema", name: "relatorio", schema, strict: true } },
    });
    let texto = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") texto += ev.delta;
    }
    return json({ ok: true, relatorio: JSON.parse(texto) });
  } catch (e) {
    if (e instanceof GatewayError) {
      const status = e.httpStatus ?? 502;
      const msg = status === 402 ? "Créditos de IA esgotados no workspace." : status === 429 ? "Muitas solicitações. Aguarde um instante." : "Não foi possível gerar a resposta agora.";
      return json({ error: msg }, status);
    }
    return json({ error: (e as Error).message }, 500);
  }
});
