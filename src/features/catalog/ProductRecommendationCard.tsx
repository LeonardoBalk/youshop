import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Brand, Product } from "@/data/types";
import styles from "./ProductRecommendationCard.module.css";

export type RecommendedProduct = Product & {
  brand: Brand;
  matchScore: number;
  matchReason: string;
  isEligible: boolean;
};

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function ProductRecommendationCard({
  item,
  onOpen,
}: {
  item: RecommendedProduct;
  onOpen: (brand: Brand, product: Product) => void;
}) {
  return (
    <article className={styles.card}>
      <button className={styles.openButton} type="button" onClick={() => onOpen(item.brand, item)}>
        <span className={styles.productImage}>
          <Image alt={item.name} fill sizes="(max-width: 700px) 90vw, 30vw" src={item.imageUrl} />
        </span>
        <span className={styles.matchBadge}>
          <Sparkles size={13} /> Compatibilidade {item.matchScore >= 80 ? "alta" : item.matchScore >= 70 ? "boa" : "possível"}
        </span>
        <span className={styles.productName}>{item.name}</span>
        <span className={styles.brandName}>{item.brand.company}</span>
        <span className={styles.priceRow}>
          <strong>Comissão de {item.commissionRate}%</strong>
          <span>{item.price === null ? "Preço não informado" : `${item.priceIsSimulated ? "Preço ilustrativo" : "Preço"} ${money(item.price)}`}</span>
        </span>
        <span className={styles.reason}>
          Compatível com {item.matchReason}.
        </span>
        <span className={styles.cardAction}>Ver análise <ArrowUpRight size={15} /></span>
      </button>
    </article>
  );
}
