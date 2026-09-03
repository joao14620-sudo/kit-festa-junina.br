// Caderneta do Mês — leitura de cupom fiscal por foto.
//
// Função serverless (Vercel / Node 20). O app manda a foto em base64 e recebe
// de volta os itens já classificados.
//
// Variáveis de ambiente:
//   ANTHROPIC_API_KEY  (obrigatória)
//   CLAUDE_MODEL       (opcional) — padrão claude-opus-5.
//                      claude-haiku-4-5 custa ~5x menos por leitura.
//   LEITURAS_MES       (opcional) — teto de leituras por aparelho no mês.

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5";
const TETO = parseInt(process.env.LEITURAS_MES || "0", 10);

const CATEGORIAS = [
  "Mercado", "Hortifruti", "Carnes", "Bebidas", "Limpeza", "Higiene",
  "Farmácia", "Padaria", "Pet", "Casa", "Transporte", "Lazer", "Outros"
];

const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

const PROMPT = `Você está lendo a foto de um cupom fiscal, nota ou etiqueta de compras de um supermercado brasileiro.
Extraia TODOS os itens comprados que conseguir ler.

Responda APENAS com um JSON neste formato, sem nenhum texto antes ou depois:
{"local":"nome do estabelecimento ou null","itens":[{"nome":"Arroz Tipo 1 5kg","cat":"Mercado","valor":33.90}]}

Regras:
- "valor" = total pago naquele item, em reais, como número com ponto decimal.
- "cat" deve ser exatamente uma destas: ${CATEGORIAS.join(", ")}.
- "nome" curto e legível em português, expandindo abreviações do cupom quando der (ex.: "ARR TP1 5KG" vira "Arroz Tipo 1 5kg").
- Ignore linhas de subtotal, total, troco, desconto, CNPJ e impostos.
- Não invente itens que não estejam na imagem. Se a foto não for um cupom de compras, devolva {"local":null,"itens":[]}.`;

// Teto de leituras por aparelho. Em memória: some a cada cold start.
// Para cobrança de verdade, troque por Vercel KV / Upstash / seu banco.
const contador = new Map();

function dentroDoTeto(id) {
  if (!TETO || !id) return true;
  const chave = id + ":" + new Date().toISOString().slice(0, 7);
  const usado = contador.get(chave) || 0;
  if (usado >= TETO) return false;
  contador.set(chave, usado + 1);
  return true;
}

function extrairJSON(texto) {
  try { return JSON.parse(texto); } catch (e) { /* segue */ }
  const cerca = texto.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (cerca) { try { return JSON.parse(cerca[1]); } catch (e) { /* segue */ } }
  const i = texto.indexOf("{"), f = texto.lastIndexOf("}");
  if (i !== -1 && f > i) { try { return JSON.parse(texto.slice(i, f + 1)); } catch (e) { /* segue */ } }
  return null;
}

export default async function handler(req, res) {
  // O app usa este GET para descobrir se existe backend de leitura.
  if (req.method === "GET") {
    return res.status(200).json({ ok: Boolean(process.env.ANTHROPIC_API_KEY) });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ erro: "método não permitido" });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ erro: "ANTHROPIC_API_KEY não configurada" });
  }

  const { media_type, data } = req.body || {};
  if (!data || typeof data !== "string") {
    return res.status(400).json({ erro: "envie a foto em base64 no campo data" });
  }
  const tipo = TIPOS_ACEITOS.includes(media_type) ? media_type : "image/jpeg";
  if (Buffer.byteLength(data, "base64") > MAX_BYTES) {
    return res.status(413).json({ erro: "foto muito grande" });
  }

  const aparelho = String(req.headers["x-aparelho"] || req.headers["x-forwarded-for"] || "");
  if (!dentroDoTeto(aparelho)) {
    return res.status(429).json({ erro: "limite de leituras do mês atingido" });
  }

  // effort só existe nos modelos Opus/Fable/Sonnet 5; Haiku 4.5 recusa.
  const extras = MODEL.startsWith("claude-haiku") ? {} : { output_config: { effort: "low" } };

  try {
    const resposta = await client.messages.create({
      model: MODEL,
      max_tokens: 4000,
      ...extras,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: tipo, data } },
          { type: "text", text: PROMPT }
        ]
      }]
    });

    if (resposta.stop_reason === "refusal") {
      return res.status(422).json({ erro: "não foi possível ler essa imagem" });
    }

    const texto = resposta.content.filter(b => b.type === "text").map(b => b.text).join("");
    const lido = extrairJSON(texto);
    if (!lido) return res.status(502).json({ erro: "resposta ilegível" });

    const itens = (Array.isArray(lido.itens) ? lido.itens : [])
      .map(i => ({
        nome: String(i.nome || "").slice(0, 60) || "Item",
        cat: CATEGORIAS.includes(i.cat) ? i.cat : "Outros",
        valor: Number(i.valor) || 0
      }))
      .filter(i => i.valor > 0)
      .slice(0, 80);

    return res.status(200).json({
      local: lido.local || null,
      itens,
      uso: { entrada: resposta.usage.input_tokens, saida: resposta.usage.output_tokens }
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ erro: "muitas leituras ao mesmo tempo, tente em instantes" });
    }
    if (err instanceof Anthropic.APIStatusError) {
      return res.status(502).json({ erro: "serviço de leitura indisponível" });
    }
    return res.status(500).json({ erro: "falha ao ler o cupom" });
  }
}

export const config = { api: { bodyParser: { sizeLimit: "8mb" } } };
