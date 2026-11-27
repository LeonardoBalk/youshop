export type Category =
  | "Tecnologia e eletrônicos"
  | "Saúde, bem-estar e beleza"
  | "Skincare & Cuidados com a Pele"
  | "Esportes e fitness"
  | "Casa & Aromas"
  | "Alimentos & Bebidas"
  | "Cabelos & Tratamento Capilar";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  priceIsSimulated?: boolean;
  commissionRate: number;
  imageUrl: string;
  visual: "bottle" | "skincare";
  tags: string[];
  features: string[];
};

export type Offer = {
  id: string;
  name: string;
  price: number;
  commissionRate: number;
};

export type Brand = {
  id: string;
  name: string;
  company: string;
  category: Category;
  maxCommissionRate: number;
  visual: Product["visual"];
  color: string;
  description: string;
  products: Product[];
};

export type CreatorPreferences = {
  niche: string;
  audience: string;
  format: string;
  maxPrice: number;
  description: string;
};
