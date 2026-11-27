"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  BadgeDollarSign,
  ChevronDown,
  CircleUserRound,
  MessageCircle,
  PanelRightClose,
  Sparkles,
  X,
} from "lucide-react";
import { findBrandForProduct, getCatalogProducts, getRecommendedProducts } from "@/data/brands";
import { storefrontBrands, type StorefrontBrand } from "@/data/storefront";
import type { Product } from "@/data/types";
import { StorefrontDetailsModal } from "@/features/catalog/StorefrontDetailsModal";
import type { AssistantAgentResponse } from "@/lib/agent/types";
import { useAssistant } from "@/components/assistant/AssistantContext";
import styles from "./AssistantWidget.module.css";

type Message = { id: number; role: "assistant" | "creator"; text: string };
type AssistantReply = { text: string };
const conversationStorageKey = "creator-assistant-conversation";
const legacyConversationStorageKey = "creator-copilot-conversation";

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function formatInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function formatAssistantText(text: string): ReactNode {
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(<p key={`p-${blocks.length}`}>{formatInline(paragraph.join(" "))}</p>);
    paragraph = [];
  };

  const flushList = () => {
    if (!list) return;
    const List = list.ordered ? "ol" : "ul";
    blocks.push(<List key={`list-${blocks.length}`}>{list.items.map((item, index) => <li key={index}>{formatInline(item)}</li>)}</List>);
    list = null;
  };

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const unordered = trimmed.match(/^[-*•]\s+(.+)/);
    const ordered = trimmed.match(/^\d+[.)]\s+(.+)/);
    if (unordered || ordered) {
      flushParagraph();
      const isOrdered = Boolean(ordered);
      if (list && list.ordered !== isOrdered) flushList();
      list ??= { ordered: isOrdered, items: [] };
      list.items.push((ordered ?? unordered)![1]);
      continue;
    }

    flushList();
    paragraph.push(trimmed.replace(/^#{1,3}\s+/, ""));
  }

  flushParagraph();
  flushList();
  return blocks;
}

function normalizeProductReference(value: string) {
  return value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function getMentionedProducts(text: string) {
  const normalizedText = normalizeProductReference(text);
  return getCatalogProducts().filter((product) => {
    const name = normalizeProductReference(product.name);
    const brand = normalizeProductReference(product.brandName);
    return normalizedText.includes(name) || (brand.length >= 5 && normalizedText.includes(brand));
  });
}

function createPromotionGuide(product: Product, preferences: ReturnType<typeof useAssistant>["preferences"]): AssistantReply {
  const profileText = `${preferences.niche} ${preferences.audience} ${preferences.format} ${preferences.description}`.toLocaleLowerCase("pt-BR");
  const matchingTags = product.tags.filter((tag) => profileText.includes(tag.toLocaleLowerCase("pt-BR")));
  const featureList = product.features.slice(0, 2);
  const focus = matchingTags[0] ?? product.tags[0] ?? preferences.niche.toLocaleLowerCase("pt-BR");
  const audience = preferences.audience.trim() || "não informado";
  const format = preferences.format.toLocaleLowerCase("pt-BR");
  const angle = format.includes("tutorial")
    ? "Demonstração: mostre como uma característica do produto funciona, sem prometer um resultado que não esteja descrito."
    : format.includes("compar")
      ? `Comparativo de critérios: use ${featureList[0]?.toLocaleLowerCase("pt-BR") ?? "as características cadastradas"} e a comissão divulgada como pontos para avaliar. Não invente dados de concorrentes.`
      : format.includes("humor")
        ? `Cena cotidiana: comece com uma situação ligada a ${focus} e use uma característica confirmada para apresentar a oferta.`
        : format.includes("review")
          ? "Review informativo: apresente as características confirmadas e acrescente tua experiência apenas se você realmente testou o produto."
          : `Recomendação contextual: explique por que alguém interessado em ${focus} poderia querer conhecer esta oferta, sem afirmar que serve para todo mundo.`;
  const fitReason = matchingTags.length
    ? `O perfil menciona ${matchingTags.slice(0, 3).join(", ")}, que também aparece entre as tags do produto.`
    : "Revise a descrição do produto e decida se existe uma conexão real com teu público.";

  return {
    text: [
      `GUIA DE DIVULGAÇÃO · ${product.name}`,
      `\n1. CONFIRA A OFERTA\nComissão informada: ${product.commissionRate}%. Consulte a página da oferta para confirmar preço, disponibilidade e condições atuais.`,
      `\n2. AVALIE O ENCAIXE COM TEU PERFIL\nNicho: ${preferences.niche} · Público: ${audience}. ${fitReason} A faixa de preço do perfil é até ${money(preferences.maxPrice)}; confirme o preço na oferta.`,
      `\n3. ESCOLHA UM ÂNGULO\nFormato informado no perfil: ${preferences.format}. ${angle}`,
      `\n4. ORGANIZE O CONTEÚDO\n• Abertura: comece por uma pergunta, situação ou necessidade que faça sentido para teu público.\n• Demonstração: escolha uma característica cadastrada — ${featureList.join("; ") || product.description}.\n• Contexto: explique para quem a oferta pode ser relevante e quais detalhes a pessoa deve conferir.\n• Encerramento: direcione para o link ou cupom e convide o público a consultar as condições.`,
      `\n5. REVISE ANTES DE PUBLICAR\nUse apenas afirmações confirmadas na oferta. Não diga que testou o produto se não testou; confira preço e condições; siga as regras de identificação de publicidade da rede usada.`,
      `\n6. APRENDA COM A DIVULGAÇÃO\nSe houver dados de cliques e vendas, compare os resultados com o rastreamento correto. Sem esses dados, não conclua que uma abordagem vendeu mais.`,
    ].join("\n"),
  };
}

function createResponse(prompt: string, product: Product | null, preferences: ReturnType<typeof useAssistant>["preferences"]): AssistantReply {
  const query = prompt.toLocaleLowerCase("pt-BR");
  const options = getRecommendedProducts(preferences);
  const selected = product ?? options[0];
  const alternative = selected ? options.find((item) => item.id !== selected.id) : undefined;
  const asksForRecommendation = ["recomend", "indica", "sugere", "o que divulgar", "qual produto"].some((term) => query.includes(term));

  if (asksForRecommendation && options.length === 0) {
    return { text: "Não encontrei um produto com encaixe claro para teu perfil entre os dados disponíveis. Prefiro não forçar uma recomendação. Ajusta o nicho ou os interesses, ou explora a vitrine completa." };
  }

  if (query.includes("compar")) {
    if (!selected || !alternative) return { text: "Não encontrei duas opções com encaixe claro para comparar agora. Prefiro não inventar uma alternativa." };
    const describeProduct = (item: Product) => {
      const price = item.price === null
        ? "preço não informado"
        : `${money(item.price)}${item.priceIsSimulated ? " (ilustrativo)" : ""}`;
      return `- **${item.name}** — ${price}; comissão de **${item.commissionRate}%**.`;
    };
    return {
      text: [
        "**Comparação de ofertas**",
        `${describeProduct(selected)}\n${describeProduct(alternative)}`,
        `**Resumo**\n\nOs dois produtos combinam com os temas do teu perfil. A comissão do ${alternative.commissionRate > selected.commissionRate ? alternative.name : selected.name} é maior; comissão, sozinha, não prevê vendas. Confirma preço e condições na oferta.`,
      ].join("\n\n"),
    };
  }

  if (query.includes("comiss")) {
    if (!selected) return { text: "Não encontrei uma oferta compatível no catálogo demonstrativo para analisar a comissão." };
    return { text: `${selected.name}: comissão informada de ${selected.commissionRate}%. O valor recebido por venda depende do preço e das condições vigentes na oferta.` };
  }

  if (query.includes("roteiro") || query.includes("conteúdo") || query.includes("divulg")) {
    if (!selected) return { text: "Ainda não encontramos uma oferta com encaixe claro para montar um guia de divulgação. Ajusta teu perfil ou escolhe um produto na vitrine." };
    return createPromotionGuide(selected, preferences);
  }

  if (!selected) return { text: "Ainda não encontrei produtos com encaixe claro para teu perfil. Posso reavaliar quando houver mais informações ou opções no catálogo." };
  const brand = findBrandForProduct(selected.id);
  if (!brand) return { text: `O produto selecionado é ${selected.name}. Confira os detalhes e as condições na oferta antes de decidir.` };
  return { text: `${selected.name} pertence à categoria ${brand.category.toLocaleLowerCase("pt-BR")} e combina com os temas informados no perfil. Confira os detalhes e o preço na oferta antes de decidir.` };
}
export function AssistantWidget() {
  const router = useRouter();
  const { activeProduct, preferences, socialAnalytics, assistantOpen: open, setAssistantOpen: setOpen } = useAssistant();
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [selectedStorefront, setSelectedStorefront] = useState<StorefrontBrand | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(conversationStorageKey) ?? window.localStorage.getItem(legacyConversationStorageKey);
      if (saved) {
        if (!window.localStorage.getItem(conversationStorageKey)) window.localStorage.setItem(conversationStorageKey, saved);
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const restored = parsed.filter((item): item is Message =>
            typeof item === "object" && item !== null &&
            typeof item.id === "number" &&
            (item.role === "assistant" || item.role === "creator") &&
            typeof item.text === "string",
          );
          // restore browser history after hydration
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setMessages(restored.slice(-30));
        }
      }
    } catch {
      window.localStorage.removeItem(conversationStorageKey);
      window.localStorage.removeItem(legacyConversationStorageKey);
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    try {
      window.localStorage.setItem(conversationStorageKey, JSON.stringify(messages.slice(-30)));
    } catch {
      return;
    }
  }, [historyReady, messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const submitPrompt = async (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || sending) return;
    const creatorMessage: Message = { id: Date.now(), role: "creator", text: trimmed };
    setMessages((current) => [...current, creatorMessage]);
    setDraft("");
    setSending(true);
    const compatibleProducts = getRecommendedProducts(preferences).map(({ brand, ...product }) => ({
      ...product,
      brandName: brand.company,
      category: brand.category,
    }));
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-12).map((message) => ({
            role: message.role === "creator" ? "user" : "assistant",
            content: message.text,
          })),
          profile: preferences,
          activeProduct,
          catalogProducts: getCatalogProducts(),
          compatibleProducts,
          socialAnalytics,
        }),
      });
      const result = await response.json() as Partial<AssistantAgentResponse> & { error?: string };
      let text: string;
      if (response.ok && typeof result.text === "string") {
        text = result.text;
      } else if (response.status === 503) {
        text = `${createResponse(trimmed, activeProduct, preferences).text}\n\nModo demonstrativo. Configure uma chave de IA no servidor para ativar respostas por IA.`;
      } else if (response.status === 502) {
        text = `${createResponse(trimmed, activeProduct, preferences).text}\n\nModo demonstrativo. A resposta da IA veio incompleta.`;
      } else {
        text = result.error || "Não consegui responder agora. Tenta de novo em alguns instantes.";
      }
      setMessages((current) => [...current, { id: Date.now() + 1, role: "assistant", text }]);
    } catch {
      setMessages((current) => [...current, { id: Date.now() + 1, role: "assistant", text: "Não consegui conectar ao serviço de IA. Confere a conexão e tenta de novo." }]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitPrompt(draft);
  };

  return (
    <>
      {open && (
        <section className={styles.panel} aria-label="Creator Assistant" aria-live="polite">
          <header className={styles.panelHeader}>
            <div className={styles.botMark}><Image alt="" height={38} src="/creator-assistant-emblem.png" width={38} /></div>
            <div className={styles.headerText}><strong>Creator Assistant</strong></div>
            <button className={styles.closeButton} onClick={() => setOpen(false)} type="button" aria-label="Fechar assistente"><X size={17} /></button>
          </header>
          <div className={styles.contextBar}>
            <CircleUserRound size={14} />
            {activeProduct ? <span>Analisando <strong>{activeProduct.name}</strong></span> : <span>Perfil: <strong>{preferences.niche}</strong></span>}
            <button onClick={() => setMessages([])} type="button" aria-label="Limpar conversa"><PanelRightClose size={14} /></button>
          </div>
          <div className={styles.messageList} ref={scrollRef}>
            {messages.length === 0 && (
              <div className={styles.welcomeMessage}>
                <div className={styles.messageIcon}><Image alt="" height={26} src="/creator-assistant-emblem.png" width={26} /></div>
                <div><strong>Oi! Como posso ajudar?</strong><p>Posso explicar uma oferta, comparar produtos ou te guiar no planejamento de uma divulgação.</p></div>
              </div>
            )}
            {messages.map((message) => (
              <div className={`${styles.message} ${message.role === "creator" ? styles.creatorMessage : styles.assistantMessage}`} key={message.id}>
                {message.role === "assistant" && <div className={styles.messageIcon}><Image alt="" height={26} src="/creator-assistant-emblem.png" width={26} /></div>}
                {message.role === "assistant" ? (
                  <div className={styles.messageContent}>
                    <div className={styles.messageText}>{formatAssistantText(message.text)}</div>
                    {getMentionedProducts(message.text).map((product) => {
                    const storefrontBrand = storefrontBrands.find((brand) => normalizeProductReference(brand.name) === normalizeProductReference(product.brandName));
                    return (
                      <button
                        aria-label={`Ver ${product.name} na vitrine`}
                        className={styles.mentionedProduct}
                        key={product.id}
                        onClick={() => storefrontBrand ? setSelectedStorefront(storefrontBrand) : router.push("/vitrine")}
                        type="button"
                      >
                        <span className={styles.mentionedProductImage}>
                          <Image alt="" fill sizes="56px" src={product.imageUrl} />
                        </span>
                        <span className={styles.mentionedProductInfo}>
                          <strong>{product.name}</strong>
                          <small>{product.brandName}</small>
                          <span>{product.commissionRate}% de comissão{product.priceIsSimulated && product.price !== null ? ` · ${money(product.price)} ilustrativo` : ""}</span>
                        </span>
                        <span className={styles.mentionedProductAction}>Ver na vitrine <ArrowUpRight size={14} /></span>
                      </button>
                    );
                    })}
                  </div>
                ) : <div className={styles.messageText}><p>{message.text}</p></div>}
              </div>
            ))}
            {sending && <div className={styles.typing}><span /><span /><span /></div>}
          </div>
          <div className={styles.footer}>
            <div className={styles.quickActions}>
              <button disabled={sending} onClick={() => submitPrompt("Comparar com outra opção")} type="button">Comparar produtos <ChevronDown size={13} /></button>
              <button disabled={sending} onClick={() => submitPrompt("Analisar a comissão")} type="button">Analisar comissão <BadgeDollarSign size={13} /></button>
              <button disabled={sending} onClick={() => submitPrompt("Guia de divulgação")} type="button">Guia de divulgação <Sparkles size={13} /></button>
            </div>
            <form className={styles.composer} onSubmit={handleSubmit}>
              <input aria-label="Pergunte ao assistente" onChange={(event) => setDraft(event.target.value)} placeholder="Pergunte qualquer coisa..." value={draft} />
              <button aria-label="Enviar mensagem" disabled={!draft.trim() || sending} type="submit"><ArrowUp size={17} /></button>
            </form>
          </div>
        </section>
      )}
      <button className={`${styles.launcher} ${open ? styles.launcherOpen : ""}`} onClick={() => setOpen((current) => !current)} type="button" aria-label={open ? "Recolher assistente" : "Abrir Creator Assistant"}>
        {open ? <ChevronDown size={19} /> : <><span className={styles.launcherEmblem}><Image alt="" height={34} src="/creator-assistant-emblem.png" width={34} /></span><span>Creator Assistant</span><MessageCircle className={styles.launcherBubble} size={17} /></>}
      </button>
      {selectedStorefront && <StorefrontDetailsModal brand={selectedStorefront} onClose={() => setSelectedStorefront(null)} />}
    </>
  );
}

