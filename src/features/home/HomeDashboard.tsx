"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  Eye,
  Link2,
  ShoppingBag,
  ShoppingCart,
  TicketPercent,
  TrendingUp,
} from "lucide-react";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { getRecommendedProducts } from "@/data/brands";
import { storefrontBrands, type StorefrontBrand } from "@/data/storefront";
import type { Brand, Product } from "@/data/types";
import { ProductRecommendationCard } from "@/features/catalog/ProductRecommendationCard";
import styles from "./HomeDashboard.module.css";
import { StorefrontDetailsModal } from "@/features/catalog/StorefrontDetailsModal";

const shortcuts = [
  { label: "Minhas vendas", icon: TrendingUp },
  { label: "Meus cupons", icon: TicketPercent },
  { label: "Meu link na Bio", icon: Link2 },
  { label: "Carrinhos\nabandonados", icon: ShoppingCart },
];

export function HomeDashboard() {
  const { preferences, setActiveProduct, setAssistantOpen } = useAssistant();
  const [selectedStorefront, setSelectedStorefront] = useState<StorefrontBrand | null>(null);
  const recommendations = getRecommendedProducts(preferences).slice(0, 3);

  const openProduct = (_brand: Brand, product: Product) => {
    setActiveProduct(product);
    setAssistantOpen(true);
  };

  return (
    <div className={styles.dashboard}>
      <section className={styles.heroGrid} aria-label="Resumo do creator">
        <div className={styles.summaryColumn}>
          <div className={styles.shortcutGrid}>
            {shortcuts.map(({ label, icon: Icon }) => (
              <button className={styles.shortcut} key={label} type="button">
                <Icon size={21} strokeWidth={1.8} />
                <span>{label.split("\n").map((part) => <span key={part}>{part}</span>)}</span>
              </button>
            ))}
          </div>
          <div className={styles.commissionPanel}>
            <div className={styles.commissionTop}>
              <div>
                <span>Comissões de vendas aprovadas</span>
                <strong>R$ 0,00</strong>
              </div>
              <Eye size={19} />
            </div>
            <Link className={styles.commissionButton} href="/vitrine">Visualizar comissões</Link>
          </div>
        </div>
        <div className={styles.tutorialBanner}>
          <Image
            alt="Seus primeiros passos na plataforma YouShop Creators"
            fill
            priority
            sizes="(max-width: 1000px) 100vw, 48vw"
            src="/youshop/creator-onboarding.png"
          />
        </div>
      </section>

      <section className={styles.recommendationsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Oportunidades para você</h2>
            <p>Considera nicho, público, descrição, formato e preço antes de sugerir um produto.</p>
          </div>
          <Link className={styles.seeAll} href="/vitrine">Ver vitrine <ArrowRight size={15} /></Link>
        </div>
        <div className={styles.recommendationGrid}>
          {recommendations.length > 0
            ? recommendations.map((item) => (
                <ProductRecommendationCard item={item} key={item.id} onOpen={openProduct} />
              ))
            : <p className={styles.noRecommendations}>Ainda não encontrei uma combinação clara entre teu nicho, público, descrição, formato e faixa de preço. Revise o perfil ou explore a vitrine completa.</p>}
        </div>
      </section>

      <section className={styles.featuredSection}>
        <div className={styles.sectionHeading}>
          <h2>Marcas em destaque</h2>
          <Link className={styles.seeAll} href="/vitrine">Ver todos <ArrowRight size={15} /></Link>
        </div>
        <div className={styles.brandCarousel}>
          {storefrontBrands.slice(0, 5).map((brand) => (
            <button className={styles.featuredBrand} key={brand.id} onClick={() => setSelectedStorefront(brand)} type="button">
              <span className={styles.featuredImage} style={{ backgroundImage: `url("${brand.imageUrl}")` }} />
              <span className={styles.featuredDetails}>
                <strong>{brand.name}</strong>
                <small>Comissão de até {brand.commissionLabel}</small>
              </span>
            </button>
          ))}
          <Link className={styles.moreBrands} href="/vitrine"><ShoppingBag size={21} /><span>Explorar<br />marcas</span></Link>
        </div>
      </section>

      {selectedStorefront && (
        <StorefrontDetailsModal brand={selectedStorefront} onClose={() => setSelectedStorefront(null)} />
      )}
    </div>
  );
}
