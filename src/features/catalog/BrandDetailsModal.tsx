"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Moon, Share2, X } from "lucide-react";
import type { Brand, Product } from "@/data/types";
import { useAssistant } from "@/components/assistant/AssistantContext";
import styles from "./BrandDetailsModal.module.css";

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function BrandDetailsModal({
  brand,
  initialProduct,
  onClose,
}: {
  brand: Brand;
  initialProduct?: Product | null;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const { setActiveProduct, setAssistantOpen } = useAssistant();

  useEffect(() => {
    if (initialProduct) setActiveProduct(initialProduct);
  }, [initialProduct, setActiveProduct]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className={styles.overlay} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={styles.modal} aria-label={`Detalhes de ${brand.name}`} aria-modal="true" role="dialog">
        <div className={styles.modalHeader}>
          <button className={styles.backButton} onClick={onClose} type="button">‹ voltar</button>
          <div className={styles.headerActions}>
            <button className={styles.headerIcon} aria-label="Tema" type="button"><Moon size={18} /></button>
            <button className={styles.headerIcon} aria-label="Compartilhar" type="button"><Share2 size={18} /></button>
            <button className={styles.headerIcon} aria-label="Fechar" onClick={onClose} type="button"><X size={18} /></button>
          </div>
        </div>
        <div className={styles.modalIntro}>
          <div className={styles.miniWordmark}><span>YOUSHOP</span><strong>creators</strong></div>
          <h2>Convite de afiliação</h2>
          <p><strong>{brand.company}</strong> está disponível para creators.</p>
          <div className={styles.infoStrip}>Ganhe comissão divulgando produtos desta marca. As informações abaixo são demonstrativas.</div>
        </div>
        <div className={styles.modalGrid}>
          <div className={styles.brandPanel}>
            <Image alt={brand.name} className={styles.brandImage} fill priority sizes="(max-width: 760px) 90vw, 45vw" src={brand.products[0].imageUrl} />
            <div className={styles.brandOverlay} />
            <div className={styles.brandCopy}>
              <span className={styles.brandCategory}>{brand.category}</span>
              <h3>{brand.name}</h3>
              <p>{brand.description}</p>
              <button className={styles.textButton} type="button">Ver mais</button>
            </div>
          </div>
          <div className={styles.offerPanel}>
            <div className={styles.commissionBox}>
              <span>Comissão de até</span>
              <strong>{brand.products.length ? `${brand.products[0].commissionRate}%` : "—"}</strong>
              <small>por venda válida</small>
            </div>
            <div className={styles.productsHeading}>
              <h3>Produtos da marca</h3>
              <span>{brand.products.length} produtos</span>
            </div>
            <div className={styles.productsList}>
              {brand.products.map((product) => {
                const isExpanded = expanded === product.id;
                return (
                  <article className={styles.productItem} key={product.id}>
                    <div className={styles.productSummary}>
                      <span className={styles.productThumbnail}>
                        <Image alt={product.name} fill sizes="74px" src={product.imageUrl} />
                      </span>
                      <div>
                        <strong>{product.name}</strong>
                        <p>{product.description}</p>
                        <span>Comissão de {product.commissionRate}%</span>
                      </div>
                    </div>
                    <button
                      className={styles.offerToggle}
                      aria-expanded={isExpanded}
                      onClick={() => setExpanded(isExpanded ? null : product.id)}
                      type="button"
                    >
                      Ofertas <span>{isExpanded ? "⌃" : "⌄"}</span>
                    </button>
                    {isExpanded && (
                      <div className={styles.offerDetails}>
                        <div><span>{product.priceIsSimulated ? "Preço ilustrativo" : "Preço"}</span><strong>{product.price === null ? "Consulte a oferta" : money(product.price)}</strong></div>
                        <div><span>Comissão</span><strong>{product.commissionRate}%</strong></div>
                        
                      </div>
                    )}
                    <button className={styles.productAction} onClick={() => { setActiveProduct(product); onClose(); setAssistantOpen(true); }} type="button">
                      Perguntar ao Assistant <ArrowUpRight size={14} />
                    </button>
                  </article>
                );
              })}
            </div>
            <button className={styles.applyButton} type="button">Solicitar afiliação</button>
          </div>
        </div>
      </section>
    </div>
  );
}

