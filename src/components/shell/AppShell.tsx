"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { AssistantProvider } from "@/components/assistant/AssistantContext";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { Sidebar } from "@/components/shell/Sidebar";
import { ArrowLeft, CircleHelp, GraduationCap, Moon } from "lucide-react";
import styles from "./AppShell.module.css";

const titles: Record<string, string> = {
  "/vitrine": "Vitrine",
  "/perfil": "Perfil",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const title = titles[pathname] ?? "Vitrine";

  return (
    <AssistantProvider>
      <div className={styles.shell}>
        <Sidebar pathname={pathname} />
        <div className={styles.mainColumn}>
          <header className={`${styles.topbar} ${isHome ? styles.homeTopbar : ""}`}>
            {isHome ? (
              <p className={styles.greeting}>
                Olá, <strong>creator</strong>
              </p>
            ) : (
              <>
                <Link className={styles.backButton} href="/" aria-label="Voltar ao início">
                  <ArrowLeft size={18} />
                </Link>
                <h1 className={styles.pageTitle}>{title}</h1>
              </>
            )}
            <div className={styles.topActions}>
              <button className={styles.iconButton} aria-label="Tema" type="button">
                <Moon size={19} />
              </button>
              <button className={styles.iconButton} aria-label="Primeiros passos" type="button">
                <GraduationCap size={19} />
              </button>
              <button className={styles.iconButton} aria-label="Ajuda" type="button">
                <CircleHelp size={19} />
              </button>
              <button className={styles.avatar} aria-label="Perfil do creator" type="button">
                C
              </button>
            </div>
          </header>
          <main className={styles.pageContent}>{children}</main>
        </div>
        <AssistantWidget />
      </div>
    </AssistantProvider>
  );
}
