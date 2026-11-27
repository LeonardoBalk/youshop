"use client";

import { useState } from "react";
import { Camera, Check, ChevronDown, Pencil, Plus, Video } from "lucide-react";
import { useAssistant } from "@/components/assistant/AssistantContext";
import styles from "./ProfilePage.module.css";

const niches = ["Tecnologia", "Beleza", "Games", "Fitness", "Moda", "Casa e decoração", "Alimentação", "Outro"];
const formats = ["Reviews", "Tutoriais", "Humor", "Comparativos", "Recomendações"];

export function ProfilePage() {
  const { preferences, setPreferences } = useAssistant();
  const [saved, setSaved] = useState(false);
  const selectedFormats = preferences.format.split(" e ").filter(Boolean);

  const update = (field: keyof typeof preferences, value: string | number) => {
    setPreferences((current) => ({ ...current, [field]: value }));
    setSaved(false);
  };

  const toggleFormat = (format: string) => {
    const nextFormats = selectedFormats.includes(format)
      ? selectedFormats.filter((item) => item !== format)
      : [...selectedFormats, format];
    setPreferences((current) => ({ ...current, format: nextFormats.join(" e ") || "Recomendações" }));
    setSaved(false);
  };

  const save = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className={styles.profilePage}>
      <section className={styles.section}>
        <div className={styles.sectionTitle}><h2>Dados de identificação</h2><span>dados simulados</span></div>
        <div className={styles.readonlyGrid}>
          <div className={styles.readonlyRow}><span>Nome</span><strong>Creator de demonstração</strong></div>
          <div className={styles.readonlyRow}><span>E-mail</span><strong>creator@exemplo.com</strong></div>
          <div className={styles.readonlyRow}><span>CPF válido</span><strong>••••••••</strong></div>
          <div className={styles.readonlyRow}><span>Status</span><strong className={styles.pending}>Pendente</strong></div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}><h2>Redes sociais</h2></div>
        <div className={styles.socialNotice}>
          <div><strong>Redes Sociais</strong><p>Suas redes ajudam marcas e produtores a conhecer sua presença online.</p></div>
          <button type="button"><Plus size={16} /> Adicionar rede social</button>
        </div>
        <div className={styles.socialChips}>
          <span><Camera size={15} /> Instagram</span>
          <span><Video size={15} /> YouTube</span>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <div><h2>Perfil para recomendações</h2><p>Informações opcionais usadas para personalizar a vitrine demonstrativa.</p></div>
          <span className={styles.newFeature}>novo no conceito</span>
        </div>
        <div className={styles.formCard}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Nicho principal</span>
              <span className={styles.selectWrap}>
                <select onChange={(event) => update("niche", event.target.value)} value={preferences.niche}>
                  {niches.map((niche) => <option key={niche}>{niche}</option>)}
                </select>
                <ChevronDown size={15} />
              </span>
            </label>
            <label className={styles.field}>
              <span>Faixa de preço preferida</span>
              <span className={styles.priceInput}><span>R$</span><input min="0" onChange={(event) => update("maxPrice", Number(event.target.value))} type="number" value={preferences.maxPrice} /><span>máximo</span></span>
            </label>
            <label className={`${styles.field} ${styles.fullField}`}>
              <span>Descreva seu conteúdo e seu público</span>
              <textarea maxLength={500} onChange={(event) => update("description", event.target.value)} placeholder="Ex.: meu público gosta de tecnologia acessível e acessórios para celular." value={preferences.description} />
              <small>{preferences.description.length}/500</small>
            </label>
            <label className={`${styles.field} ${styles.fullField}`}>
              <span>Interesses do público</span>
              <input onChange={(event) => update("audience", event.target.value)} value={preferences.audience} />
            </label>
            <div className={`${styles.field} ${styles.fullField}`}>
              <span>Formatos de conteúdo</span>
              <div className={styles.formatOptions}>
                {formats.map((format) => (
                  <button
                    aria-pressed={selectedFormats.includes(format)}
                    className={selectedFormats.includes(format) ? styles.formatSelected : ""}
                    key={format}
                    onClick={() => toggleFormat(format)}
                    type="button"
                  >
                    {selectedFormats.includes(format) && <Check size={13} />}{format}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className={styles.formFooter}>
            <span>Você pode alterar ou remover essas preferências a qualquer momento.</span>
            <button className={styles.saveButton} onClick={save} type="button">{saved ? <><Check size={15} /> Salvo</> : <><Pencil size={14} /> Salvar perfil</>}</button>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}><h2>Notificações</h2></div>
        <div className={styles.notificationList}>
          {["Pedido aprovado (CC/Pix/Boleto)", "Pix gerado", "Boleto gerado"].map((item) => (
            <label className={styles.notification} key={item}>
              <input defaultChecked type="checkbox" />
              <span><strong>{item}</strong><small>YouShop Plim</small></span>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
