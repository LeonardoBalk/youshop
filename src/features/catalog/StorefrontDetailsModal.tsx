"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Moon, Share } from "lucide-react";
import Image from "next/image";
import type { StorefrontBrand } from "@/data/storefront";
import styles from "./StorefrontDetailsModal.module.css";

const botica = {
  store: "Nuvemshop: Botica Vivien Bonicelli",
  url: "https://www.boticavb.com.br/",
  commission: "20%",
  invitation: "✨ CONVITE ESPECIAL | CREATOR BOTICA",
  description: "Você já pensou em transformar o seu conteúdo em uma oportunidade de negócio, divulgando uma marca que conversa com pessoas que buscam saúde e bem-estar?",
};

export function StorefrontDetailsModal({
  brand,
  onClose,
}: {
  brand: StorefrontBrand;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isBotica = brand.id === "creators-botica";

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className={styles.overlay} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section aria-label={`Convite de afiliação de ${brand.name}`} aria-modal="true" className={styles.modal} role="dialog">
        <header className={styles.header}>
          <button className={styles.backButton} onClick={onClose} type="button">‹ voltar</button>
          <div aria-hidden="true" className={styles.headerActions}>
            <span><Moon size={19} /></span>
            <span><Share size={18} /></span>
          </div>
        </header>
        <Image alt="YouShop creators" className={styles.brandLogo} height={81} priority src="/creator-light.png" width={322} />
        <div className={styles.heading}>
          <h2>Convite de afiliação</h2>
          <p><strong>{brand.company}</strong> convidou você para ser afiliado</p>
        </div>
        <div className={styles.noticeBar}><AlertCircle size={14} /><span>Ganhe dinheiro divulgando os produtos desta marca. Compartilhe seus links exclusivos e receba comissões por cada venda realizada.</span></div>
        <div className={styles.content}>
          <article className={styles.inviteCard}>
            <div className={styles.inviteImage} role="img" aria-label={brand.name} style={{ backgroundImage: `url("${brand.imageUrl}")` }} />
            <div className={styles.inviteShade} />
            <div className={styles.inviteCopy}>
              <strong className={styles.brandName}>{brand.name}</strong>
              <span className={styles.company}>{brand.company}</span>
              <span className={styles.category}>♧ {brand.category}</span>
              <p className={styles.invitation}>{isBotica ? botica.invitation : `✨ CONHEÇA ${brand.name.toLocaleUpperCase("pt-BR")}`}</p>
              <p className={`${styles.description} ${expanded ? styles.descriptionExpanded : ""}`}>
                {isBotica ? botica.description : `Conheça a marca ${brand.company} e confira as oportunidades de divulgação para creators.`}
              </p>
              <button className={styles.moreButton} onClick={() => setExpanded((value) => !value)} type="button">{expanded ? "Ver menos" : "Ver mais"}</button>
              <button className={styles.applyButton} type="button">Solicitar afiliação</button>
            </div>
          </article>
          <section className={styles.stores}>
            <div className={styles.storesHeading}><h3>Lojas</h3><span>{isBotica ? "1 Loja" : "—"}</span></div>
            {isBotica ? (
              <article className={styles.storeCard}>
                <strong>{botica.store}</strong>
                <a href={botica.url} rel="noreferrer" target="_blank">{botica.url}</a>
                <div className={styles.storeCommission}><span>$</span> Comissão&nbsp; {botica.commission}</div>
              </article>
            ) : (
              <div className={styles.storeUnavailable}>A captura enviada não inclui os dados das lojas vinculadas a esta marca.</div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
