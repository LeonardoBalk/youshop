import type { Brand, CreatorPreferences, Product } from "@/data/types";

export const demoBrands: Brand[] = [
  {
    id: "sweet-therapy",
    name: "Creators Sweet Therapy",
    company: "SWEET THERAPY COSMETICS",
    category: "Cabelos & Tratamento Capilar",
    maxCommissionRate: 15,
    visual: "skincare",
    color: "#f5e4d1",
    description: "Produtos de tratamento capilar da marca disponível na vitrine YouShop.",
    products: [
      {
        id: "serum-fortalecedor",
        name: "Sérum Fortalecedor",
        description: "Sérum capilar da linha Sweet Therapy.",
        price: 89.9,
        priceIsSimulated: true,
        commissionRate: 15,
        imageUrl: "/youshop/products/sweet-therapy.webp",
        visual: "skincare",
        tags: ["beleza", "cabelos", "tratamento capilar", "autocuidado", "reviews"],
        features: ["Tratamento capilar", "Linha Sweet Therapy"],
      },
    ],
  },
  {
    id: "cicatribem",
    name: "Creators Cicatribem",
    company: "CICATRIBEM",
    category: "Skincare & Cuidados com a Pele",
    maxCommissionRate: 25,
    visual: "skincare",
    color: "#dce9f7",
    description: "Produtos de cuidados com a pele da marca disponível na vitrine YouShop.",
    products: [
      {
        id: "gel-redutor-cicatribem",
        name: "Gel Redutor Cicatribem",
        description: "Produto de cuidado corporal apresentado pela marca na vitrine.",
        price: 119.9,
        priceIsSimulated: true,
        commissionRate: 25,
        imageUrl: "/youshop/products/cicatribem.webp",
        visual: "skincare",
        tags: ["beleza", "skincare", "cuidados com a pele", "autocuidado", "reviews"],
        features: ["Cuidado corporal", "Linha Cicatribem"],
      },
    ],
  },
  {
    id: "astro-crew",
    name: "Astro Crew",
    company: "ASTRO FOODZ",
    category: "Alimentos & Bebidas",
    maxCommissionRate: 5,
    visual: "bottle",
    color: "#f7e0df",
    description: "Molhos e produtos alimentícios da marca disponível na vitrine YouShop.",
    products: [
      {
        id: "kit-desafio-pimentados",
        name: "Kit Desafio Pimentados",
        description: "Kit de molhos Astro Foodz apresentado pela marca na vitrine.",
        price: 64.9,
        priceIsSimulated: true,
        commissionRate: 5,
        imageUrl: "/youshop/products/astro-foodz.webp",
        visual: "bottle",
        tags: ["alimentos", "bebidas", "gastronomia", "culinária", "reviews"],
        features: ["Kit de molhos", "Marca Astro Foodz"],
      },
    ],
  },
];

export const defaultPreferences: CreatorPreferences = {
  niche: "Beleza e autocuidado",
  audience: "Pessoas interessadas em beleza, bem-estar e produtos de cuidado pessoal",
  format: "Reviews e demonstrações",
  maxPrice: 150,
  description: "Crio conteúdo sobre beleza, autocuidado e produtos que fazem parte da rotina.",
};

const ignoredTerms = new Set([
  "a", "ao", "aos", "as", "com", "da", "das", "de", "do", "dos", "e", "em", "eu", "meu", "minha", "o", "os", "para", "pessoas", "por", "que", "seu", "sua", "um", "uma",
  "nao", "nada", "sou", "faco", "faz", "fazer", "conteudo", "publico", "gosta", "gostam", "interessadas", "interessados", "produtos",
]);

const relatedTerms: Record<string, string> = {
  autocuidado: "beleza",
  cabelo: "beleza",
  cabelos: "beleza",
  capilar: "beleza",
  cuidados: "beleza",
  cuidado: "beleza",
  skincare: "beleza",
  pele: "beleza",
  tratamento: "beleza",
  alimentos: "alimentacao",
  alimento: "alimentacao",
  culinaria: "alimentacao",
  gastronomia: "alimentacao",
  bebidas: "alimentacao",
  bebida: "alimentacao",
  molho: "alimentacao",
  molhos: "alimentacao",
  reviews: "review",
  tutoriais: "tutorial",
  comparativos: "comparativo",
  recomendacoes: "recomendacao",
  demonstracoes: "demonstracao",
};

const contentFormats = new Set(["review", "tutorial", "humor", "comparativo", "recomendacao", "demonstracao", "unboxing"]);

function getTerms(value: string) {
  return value
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 2 && !ignoredTerms.has(term))
    .map((term) => relatedTerms[term] ?? term);
}

function hasSharedTerm(profileValue: string, productTerms: Set<string>) {
  return getTerms(profileValue).some((term) => productTerms.has(term));
}

function evaluateRecommendation(product: Product, preferences: CreatorPreferences) {
  const productTerms = new Set(getTerms([
    product.description,
    ...product.tags,
    ...product.features,
  ].join(" ")));
  const nicheMatch = hasSharedTerm(preferences.niche, productTerms);
  const audienceMatch = hasSharedTerm(preferences.audience, productTerms);
  const descriptionMatch = hasSharedTerm(preferences.description, productTerms);
  const formatTerms = getTerms(preferences.format);
  const formatMatch = formatTerms.some((term) => productTerms.has(term));
  const catalogHasFormat = product.tags.some((tag) => getTerms(tag).some((term) => contentFormats.has(term)));
  const priceWithinLimit = Number.isFinite(product.price)
    && product.price !== null
    && Number.isFinite(preferences.maxPrice)
    && preferences.maxPrice >= 0
    && product.price <= preferences.maxPrice;
  const coreMatches = [nicheMatch, audienceMatch, descriptionMatch].filter(Boolean).length;
  const score = Math.min(100, coreMatches * 30 + (catalogHasFormat && formatMatch ? 8 : 0) + (priceWithinLimit ? 12 : 0));
  const reasons = [
    nicheMatch && "nicho",
    audienceMatch && "interesses do público",
    descriptionMatch && "descrição do perfil",
    catalogHasFormat && formatMatch && "formato de conteúdo",
    priceWithinLimit && "preço ilustrativo dentro da faixa",
  ].filter((reason): reason is string => Boolean(reason));

  return {
    score,
    eligible: coreMatches >= 2 && priceWithinLimit,
    reason: reasons.join(", "),
  };
}

export function getRecommendationScore(product: Product, preferences: CreatorPreferences) {
  return evaluateRecommendation(product, preferences).score;
}

export function getRecommendedProducts(preferences: CreatorPreferences) {
  return demoBrands
    .flatMap((brand) => brand.products.map((product) => ({ ...product, brand })))
    .map((product) => {
      const evaluation = evaluateRecommendation(product, preferences);
      return { ...product, matchScore: evaluation.score, matchReason: evaluation.reason, isEligible: evaluation.eligible };
    })
    .filter((product) => product.isEligible)
    .sort((first, second) => second.matchScore - first.matchScore);
}

export function getCatalogProducts() {
  return demoBrands.flatMap((brand) => brand.products.map((product) => ({
    ...product,
    brandName: brand.name,
    category: brand.category,
  })));
}

export function findBrandForProduct(productId: string) {
  return demoBrands.find((brand) => brand.products.some((product) => product.id === productId));
}
