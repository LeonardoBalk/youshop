import { ASSISTANT_INSTRUCTIONS } from "@/lib/agent/instructions";
import type { AgentCatalogProduct, AgentMessage, AssistantAgentRequest, SocialAnalyticsSnapshot } from "@/lib/agent/types";

const maxRequestLength = 40_000;
const maxMessages = 12;
const defaultGeminiModels = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash"];
const defaultGroqModels = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile"];

function getModels(listKey: string, legacyKey: string, defaults: string[]) {
  const configured = process.env[listKey]
    ?.split(",")
    .map((model) => model.trim())
    .filter(Boolean);
  const models = configured?.length ? configured : [process.env[legacyKey], ...defaults].filter((model): model is string => Boolean(model));
  return [...new Set(models)];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCompleteAnswer(value: string) {
  const answer = value.trim().replace(/[`*_~]+$/g, "").trim();
  return /[.!?…][)\]}'\u201d\u2019]*$/u.test(answer);
}

function parseHistory(value: unknown): AgentMessage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-maxMessages).flatMap((item) => {
    if (!isRecord(item) || (item.role !== "user" && item.role !== "assistant") || typeof item.content !== "string") return [];
    return [{ role: item.role, content: item.content.slice(0, 3000) }];
  });
}

function parseCatalogProducts(value: unknown): AgentCatalogProduct[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 100).filter(isRecord).map((product) => ({
    name: typeof product.name === "string" ? product.name.slice(0, 160) : "Produto sem nome",
    description: typeof product.description === "string" ? product.description.slice(0, 700) : "",
    price: typeof product.price === "number" ? product.price : null,
    priceIsSimulated: product.priceIsSimulated === true,
    commissionRate: typeof product.commissionRate === "number" ? product.commissionRate : 0,
    tags: Array.isArray(product.tags) ? product.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 20) : [],
    features: Array.isArray(product.features) ? product.features.filter((feature): feature is string => typeof feature === "string").slice(0, 12) : [],
    brandName: typeof product.brandName === "string" ? product.brandName.slice(0, 160) : "Marca nao informada",
    category: typeof product.category === "string" ? product.category.slice(0, 120) : "Categoria nao informada",
  }));
}

function normalizeProductName(value: string) {
  return value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function isContextualFollowUp(message: string) {
  const normalized = normalizeProductName(message);
  return /(compar|outra opcao|guia de divulg|analisar a comiss|e (esse|essa|ele|ela)|desse produto|dessa opcao)/.test(normalized);
}

function findConversationProduct(history: AgentMessage[], products: AgentCatalogProduct[]) {
  for (const message of [...history].reverse()) {
    if (message.role !== "user") continue;
    const normalizedMessage = normalizeProductName(message.content);
    const match = products
      .filter((product) => normalizedMessage.includes(normalizeProductName(product.name)))
      .sort((first, second) => second.name.length - first.name.length)[0];
    if (match) return match;
  }
  return null;
}

function sanitizeSocialSnapshot(value: unknown): SocialAnalyticsSnapshot | null {
  if (!isRecord(value) || !isRecord(value.account) || !isRecord(value.period) || !isRecord(value.totals)) return null;
  const platforms = ["instagram", "youtube", "tiktok"];
  const sources = ["platform_api", "mcp", "manual", "demo"];
  if (!platforms.includes(String(value.account.platform)) || !sources.includes(String(value.source))) return null;
  if (typeof value.account.handle !== "string" || typeof value.period.start !== "string" || typeof value.period.end !== "string") return null;

  const numericMetrics = ["views", "reach", "likes", "comments", "shares", "saves", "linkClicks", "followerChange"] as const;
  const totals: SocialAnalyticsSnapshot["totals"] = {};
  for (const key of numericMetrics) {
    const metric = value.totals[key];
    if (typeof metric === "number" && Number.isFinite(metric)) totals[key] = metric;
  }

  const posts = Array.isArray(value.posts) ? value.posts.slice(0, 30).flatMap((post) => {
    if (!isRecord(post) || typeof post.id !== "string" || typeof post.publishedAt !== "string") return [];
    const clean: SocialAnalyticsSnapshot["posts"][number] = {
      id: post.id.slice(0, 120),
      publishedAt: post.publishedAt.slice(0, 40),
    };
    for (const key of ["url", "format", "captionSummary"] as const) {
      if (typeof post[key] === "string") clean[key] = post[key].slice(0, key === "captionSummary" ? 500 : 300);
    }
    for (const key of ["views", "reach", "likes", "comments", "shares", "saves", "linkClicks"] as const) {
      if (typeof post[key] === "number" && Number.isFinite(post[key])) clean[key] = post[key];
    }
    return [clean];
  }) : [];

  return {
    source: value.source as SocialAnalyticsSnapshot["source"],
    collectedAt: typeof value.collectedAt === "string" ? value.collectedAt.slice(0, 40) : "",
    period: { start: value.period.start.slice(0, 40), end: value.period.end.slice(0, 40) },
    account: {
      platform: value.account.platform as SocialAnalyticsSnapshot["account"]["platform"],
      handle: value.account.handle.slice(0, 120),
      ...(typeof value.account.followers === "number" && Number.isFinite(value.account.followers) ? { followers: value.account.followers } : {}),
    },
    totals,
    posts,
  };
}

function parseRequest(value: unknown): AssistantAgentRequest | null {
  if (!isRecord(value) || typeof value.message !== "string" || !value.message.trim()) return null;
  if (!isRecord(value.profile)) return null;
  const { niche, audience, format, maxPrice, description } = value.profile;
  if ([niche, audience, format, description].some((item) => typeof item !== "string") || typeof maxPrice !== "number") return null;

  const activeProduct = isRecord(value.activeProduct) ? value.activeProduct as AssistantAgentRequest["activeProduct"] : null;
  const catalogProducts = Array.isArray(value.catalogProducts)
    ? value.catalogProducts.slice(0, 100).filter(isRecord).map((product) => ({
        name: typeof product.name === "string" ? product.name.slice(0, 160) : "Produto sem nome",
        description: typeof product.description === "string" ? product.description.slice(0, 700) : "",
        price: typeof product.price === "number" ? product.price : null,
        priceIsSimulated: product.priceIsSimulated === true,
        commissionRate: typeof product.commissionRate === "number" ? product.commissionRate : 0,
        tags: Array.isArray(product.tags) ? product.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 20) : [],
        features: Array.isArray(product.features) ? product.features.filter((feature): feature is string => typeof feature === "string").slice(0, 12) : [],
        brandName: typeof product.brandName === "string" ? product.brandName.slice(0, 160) : "Marca não informada",
        category: typeof product.category === "string" ? product.category.slice(0, 120) : "Categoria não informada",
      }))
    : [];
  const compatibleProducts = parseCatalogProducts(value.compatibleProducts);

  return {
    message: value.message.trim().slice(0, 3000),
    history: parseHistory(value.history),
    profile: { niche, audience, format, maxPrice, description } as AssistantAgentRequest["profile"],
    activeProduct,
    catalogProducts,
    compatibleProducts,
    socialAnalytics: sanitizeSocialSnapshot(value.socialAnalytics),
  };
}

export async function POST(request: Request) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;
  if (!geminiKey && !groqKey) return Response.json({ error: "Nenhuma chave de IA está configurada no servidor." }, { status: 503 });

  const rawBody = await request.text();
  if (rawBody.length > maxRequestLength) return Response.json({ error: "Contexto muito grande para analisar." }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const input = parseRequest(body);
  if (!input) return Response.json({ error: "Mensagem ou perfil inválido." }, { status: 400 });

  const activeCatalogProduct = input.activeProduct
    ? input.catalogProducts.find((product) => normalizeProductName(product.name) === normalizeProductName(input.activeProduct!.name)) ?? null
    : null;
  const conversationFocusProduct = activeCatalogProduct ?? (
    isContextualFollowUp(input.message)
      ? findConversationProduct(input.history, input.catalogProducts)
      : null
  );

  const context = {
    profile: input.profile,
    activeProduct: input.activeProduct,
    conversationFocusProduct,
    catalogProducts: input.catalogProducts,
    compatibleProducts: input.compatibleProducts,
    socialAnalytics: input.socialAnalytics,
  };
  const userPrompt = `Pergunta: ${input.message}\n\nSe conversationFocusProduct estiver preenchido, preserve esse produto como o assunto da continuação. Em um pedido para comparar com outra opção, compare-o com apenas uma alternativa adequada do catálogo, explique o encaixe de ambos e não substitua o produto em foco por uma comparação genérica entre outros itens.\n\nDados disponíveis para esta análise (JSON):\n${JSON.stringify(context)}`;
  const geminiConversation = [
    ...input.history.map(({ role, content }) => ({
      role: role === "assistant" ? "model" : "user",
      parts: [{ text: content }],
    })),
    { role: "user", parts: [{ text: userPrompt }] },
  ];

  if (geminiKey) {
    for (const model of getModels("GEMINI_MODELS", "GEMINI_MODEL", defaultGeminiModels)) {
      try {
        const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          headers: { "x-goog-api-key": geminiKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: ASSISTANT_INSTRUCTIONS }] },
            contents: geminiConversation,
            generationConfig: { maxOutputTokens: 900 },
          }),
          signal: AbortSignal.timeout(18_000),
        });

        if (!upstream.ok) {
          if ([400, 401, 403].includes(upstream.status)) break;
          continue;
        }

        const result = await upstream.json() as {
          candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string }> } }>;
        };
        const candidate = result.candidates?.[0];
        const text = candidate?.content?.parts
          ?.map((part) => part.text)
          .filter((part): part is string => typeof part === "string")
          .join("\n");
        if (candidate?.finishReason && candidate.finishReason !== "STOP") continue;
        if (text?.trim() && isCompleteAnswer(text)) return Response.json({ text: text.trim(), mode: "ai" });
      } catch {
        continue;
      }
    }
  }

  if (groqKey) {
    const groqMessages = [
      { role: "system", content: ASSISTANT_INSTRUCTIONS },
      ...input.history.map(({ role, content }) => ({ role, content })),
      { role: "user", content: userPrompt },
    ];

    for (const model of getModels("GROQ_MODELS", "GROQ_MODEL", defaultGroqModels)) {
      try {
        const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, messages: groqMessages, max_completion_tokens: 900 }),
          signal: AbortSignal.timeout(18_000),
        });

        if (!upstream.ok) {
          if ([400, 401, 403].includes(upstream.status)) break;
          continue;
        }

        const result = await upstream.json() as {
          choices?: Array<{ finish_reason?: string | null; message?: { content?: string | null } }>;
        };
        const choice = result.choices?.[0];
        const text = choice?.message?.content;
        if (choice?.finish_reason && choice.finish_reason !== "stop") continue;
        if (typeof text === "string" && text.trim() && isCompleteAnswer(text)) {
          return Response.json({ text: text.trim(), mode: "ai" });
        }
      } catch {
        continue;
      }
    }
  }

  return Response.json({ error: "A IA não conseguiu responder agora. Tente novamente em instantes." }, { status: 502 });
}
