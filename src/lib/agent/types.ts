import type { CreatorPreferences, Product } from "@/data/types";

export type SocialPlatform = "instagram" | "youtube" | "tiktok";
export type SocialDataSource = "platform_api" | "mcp" | "manual" | "demo";

export type SocialPostMetrics = {
  id: string;
  url?: string;
  publishedAt: string;
  format?: string;
  captionSummary?: string;
  views?: number;
  reach?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  linkClicks?: number;
};

export type SocialAnalyticsSnapshot = {
  source: SocialDataSource;
  collectedAt: string;
  period: { start: string; end: string };
  account: {
    platform: SocialPlatform;
    handle: string;
    followers?: number;
  };
  totals: {
    views?: number;
    reach?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    saves?: number;
    linkClicks?: number;
    followerChange?: number;
  };
  posts: SocialPostMetrics[];
};

export type AgentMessage = { role: "user" | "assistant"; content: string };

export type AgentCatalogProduct = Pick<Product, "name" | "description" | "price" | "priceIsSimulated" | "commissionRate" | "tags" | "features"> & {
  brandName: string;
  category: string;
};

export type AssistantAgentRequest = {
  message: string;
  history: AgentMessage[];
  profile: CreatorPreferences;
  activeProduct: Product | null;
  catalogProducts: AgentCatalogProduct[];
  compatibleProducts: AgentCatalogProduct[];
  socialAnalytics: SocialAnalyticsSnapshot | null;
};

export type AssistantAgentResponse = { text: string; mode: "ai" | "demo" };
