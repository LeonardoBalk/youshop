"use client";

import { useMemo, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { storefrontBrands, storefrontReportedBrandCount } from "@/data/storefront";
import type { StorefrontBrand } from "@/data/storefront";
import { BrandCard } from "@/features/catalog/BrandCard";
import { StorefrontDetailsModal } from "@/features/catalog/StorefrontDetailsModal";
import styles from "./CatalogPage.module.css";

const categories = [...new Set(storefrontBrands.map((brand) => brand.category))];

export function CatalogPage() {
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [commissionRange, setCommissionRange] = useState<[number, number]>([0, 75]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<StorefrontBrand | null>(null);

  const filteredBrands = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    return storefrontBrands.filter((brand) => {
      const matchesSearch = !normalizedSearch || `${brand.name} ${brand.company} ${brand.category}`.toLocaleLowerCase("pt-BR").includes(normalizedSearch);
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(brand.category);
      const matchesCommission = brand.commissionMax >= commissionRange[0] && brand.commissionMin <= commissionRange[1];
      return matchesSearch && matchesCategory && matchesCommission;
    });
  }, [search, selectedCategories, commissionRange]);

  const isUnfiltered = !search.trim() && selectedCategories.length === 0 && commissionRange[0] === 0 && commissionRange[1] === 75;
  const resultCount = isUnfiltered ? storefrontReportedBrandCount : filteredBrands.length;

  const toggleCategory = (category: string) => {
    setSelectedCategories((current) => current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category]);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setCommissionRange([0, 75]);
  };

  return (
    <div className={styles.catalogPage}>
      <div className={styles.catalogHeading}>
        <h2>Produtos e lojas disponíveis para afiliações</h2>
      </div>
      <div className={styles.searchRow}>
        <label className={styles.searchBox}>
          <Search size={18} />
          <input
            aria-label="Buscar produtos"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por produtos"
            value={search}
          />
          {search && <button aria-label="Limpar busca" onClick={() => setSearch("")} type="button"><X size={15} /></button>}
        </label>
        <button className={styles.filterButton} onClick={() => setFilterOpen((open) => !open)} type="button" aria-expanded={filterOpen}>
          <SlidersHorizontal size={17} /> Filtros
          {selectedCategories.length > 0 && <span>{selectedCategories.length}</span>}
        </button>
        {filterOpen && (
          <div className={styles.filterPanel}>
            <div className={styles.filterTitle}><strong>Filtros</strong><button onClick={() => setFilterOpen(false)} type="button" aria-label="Fechar filtros"><X size={16} /></button></div>
            <fieldset>
              <legend>Categorias</legend>
              <label className={styles.filterOption}>
                <input checked={selectedCategories.length === 0} onChange={() => setSelectedCategories([])} type="checkbox" />
                <span>Todas</span>
              </label>
              {categories.map((category) => (
                <label className={styles.filterOption} key={category}>
                  <input checked={selectedCategories.includes(category)} onChange={() => toggleCategory(category)} type="checkbox" />
                  <span>{category}</span>
                </label>
              ))}
            </fieldset>
            <div className={styles.commissionFilter}>
              <div><span>Faixa de comissão</span><strong>{commissionRange[0]}% – {commissionRange[1]}%</strong></div>
              <label>mínima <input max="75" min="0" onChange={(event) => setCommissionRange(([, max]) => [Math.min(Number(event.target.value), max), max])} type="range" value={commissionRange[0]} /></label>
              <label>máxima <input max="75" min="0" onChange={(event) => setCommissionRange(([min]) => [min, Math.max(Number(event.target.value), min)])} type="range" value={commissionRange[1]} /></label>
            </div>
            <div className={styles.filterActions}>
              <button onClick={clearFilters} type="button">Limpar</button>
              <button onClick={() => setFilterOpen(false)} type="button"><Check size={15} /> Aplicar</button>
            </div>
          </div>
        )}
      </div>
      <div className={styles.resultCount}>Foram encontradas {resultCount} marcas</div>
      {filteredBrands.length ? (
        <div className={styles.brandGrid}>
          {filteredBrands.map((brand) => (
            <BrandCard
              brand={brand}
              key={brand.id}
              onOpen={setSelectedBrand}
              onRequest={() => {}}
            />
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <Search size={24} />
          <strong>Nenhuma marca encontrada</strong>
          <span>Tente mudar a busca ou limpar os filtros.</span>
          <button onClick={() => { setSearch(""); clearFilters(); }} type="button">Limpar filtros</button>
        </div>
      )}
      {selectedBrand && <StorefrontDetailsModal brand={selectedBrand} onClose={() => setSelectedBrand(null)} />}
    </div>
  );
}
