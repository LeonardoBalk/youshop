"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { defaultPreferences } from "@/data/brands";
import type { CreatorPreferences, Product } from "@/data/types";
import type { SocialAnalyticsSnapshot } from "@/lib/agent/types";

type AssistantContextValue = {
  activeProduct: Product | null;
  setActiveProduct: Dispatch<SetStateAction<Product | null>>;
  preferences: CreatorPreferences;
  setPreferences: Dispatch<SetStateAction<CreatorPreferences>>;
  socialAnalytics: SocialAnalyticsSnapshot | null;
  setSocialAnalytics: Dispatch<SetStateAction<SocialAnalyticsSnapshot | null>>;
  assistantOpen: boolean;
  setAssistantOpen: Dispatch<SetStateAction<boolean>>;
};

const AssistantContext = createContext<AssistantContextValue | null>(null);
const storageKey = "creator-assistant-profile";
const legacyStorageKey = "creator-copilot-profile";
let currentPreferences = defaultPreferences;
let initialized = false;

function initializePreferences() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const saved = window.localStorage.getItem(storageKey) ?? window.localStorage.getItem(legacyStorageKey);
    if (saved) currentPreferences = { ...defaultPreferences, ...JSON.parse(saved) };
    if (saved && !window.localStorage.getItem(storageKey)) window.localStorage.setItem(storageKey, saved);
  } catch {
    window.localStorage.removeItem(storageKey);
    window.localStorage.removeItem(legacyStorageKey);
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("creator-assistant-profile-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("creator-assistant-profile-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getPreferencesSnapshot() {
  initializePreferences();
  return currentPreferences;
}

function getServerPreferencesSnapshot() {
  return defaultPreferences;
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const preferences = useSyncExternalStore(subscribe, getPreferencesSnapshot, getServerPreferencesSnapshot);
  const [socialAnalytics, setSocialAnalytics] = useState<SocialAnalyticsSnapshot | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const setPreferences = useCallback<Dispatch<SetStateAction<typeof defaultPreferences>>>((action) => {
    initializePreferences();
    currentPreferences = typeof action === "function" ? action(currentPreferences) : action;
    window.localStorage.setItem(storageKey, JSON.stringify(currentPreferences));
    window.dispatchEvent(new Event("creator-assistant-profile-change"));
  }, []);

  const value = useMemo(
    () => ({ activeProduct, setActiveProduct, preferences, setPreferences, socialAnalytics, setSocialAnalytics, assistantOpen, setAssistantOpen }),
    [activeProduct, preferences, socialAnalytics, assistantOpen, setPreferences],
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) throw new Error("useAssistant must be used inside AssistantProvider");
  return context;
}
