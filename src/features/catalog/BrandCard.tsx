import { ArrowUpRight, Tag } from "lucide-react";
import type { StorefrontBrand } from "@/data/storefront";
import styles from "./BrandCard.module.css";

export function BrandCard({
  brand,
  onOpen,
  onRequest,
}: {
  brand: StorefrontBrand;
  onOpen: (brand: StorefrontBrand) => void;
  onRequest: (brand: StorefrontBrand) => void;
}) {
  return (
    <article className={styles.card}>
      <div
        aria-label={brand.name}
        className={styles.cover}
        role="img"
        style={{ backgroundImage: `url("${brand.imageUrl}")` }}
      >
        <div className={styles.coverShade} />
        <div className={styles.coverText}>
          <strong>{brand.name}</strong>
          <span className={styles.company}>{brand.company}</span>
          <span className={styles.category}><Tag size={11} />{brand.category}</span>
          <div className={styles.commissionBlock}>
            <span className={styles.commissionLabel}>COMISSÃO DE ATÉ</span>
            <strong className={styles.commission}>{brand.commissionLabel}</strong>
          </div>
          <div className={styles.cardActions}>
            <button className={styles.secondaryButton} onClick={() => onOpen(brand)} type="button">
              Ver detalhes
            </button>
            <button className={styles.primaryButton} onClick={() => onRequest(brand)} type="button">
              Solicitar afiliação <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
