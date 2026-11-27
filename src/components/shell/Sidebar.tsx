"use client";

import Link from "next/link";
import Image from "next/image";
import {
  BadgeDollarSign,
  Bell,
  CircleUserRound,
  House,
  Link2,
  ListChecks,
  ShoppingBag,
  ShoppingCart,
  TicketPercent,
  Wallet,
} from "lucide-react";
import styles from "./Sidebar.module.css";

const links = [
  { label: "Início", href: "/", icon: House },
  { label: "Minhas vendas", href: "/vendas", icon: ListChecks },
  { label: "Carrinhos abandonados", href: "/carrinhos", icon: ShoppingCart },
  { label: "Minhas afiliações", href: "/afiliacoes", icon: Link2 },
  { label: "Vitrine de produtos", href: "/vitrine", icon: ShoppingBag },
  { label: "Meus cupons", href: "/cupons", icon: TicketPercent },
  { label: "Carteira", href: "/carteira", icon: Wallet },
  { label: "Meu link na Bio", href: "/bio", icon: BadgeDollarSign },
  { label: "Meu perfil", href: "/perfil", icon: CircleUserRound },
];

export function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className={styles.sidebar}>
      <Link className={styles.wordmark} href="/" aria-label="YouShop Creators">
        <Image alt="YouShop creators" className={styles.wordmarkLogo} height={81} priority src="/creator-light.png" width={322} />
      </Link>

      <div className={styles.notices}>
        <button className={`${styles.notice} ${styles.noticeWarning}`} type="button">
          <Bell size={15} fill="currentColor" />
          <span>Validação necessária<br />para saque</span>
          <span className={styles.chevron}>⌄</span>
        </button>
        <button className={`${styles.notice} ${styles.noticeInfo}`} type="button">
          <Bell size={15} fill="currentColor" />
          <span>Primeiros passos</span>
          <span className={styles.chevron}>⌄</span>
        </button>
      </div>

      <nav className={styles.navigation} aria-label="Navegação principal">
        {links.map(({ label, href, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname === href;
          const enabled = href === "/" || href === "/vitrine" || href === "/perfil";
          const className = `${styles.navLink} ${active ? styles.navActive : ""} ${!enabled ? styles.navMuted : ""}`;
          return enabled ? (
            <Link className={className} href={href} key={label}>
              <Icon size={20} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ) : (
            <div className={className} key={label} aria-disabled="true">
              <Icon size={20} strokeWidth={1.8} />
              <span>{label}</span>
            </div>
          );
        })}
      </nav>
      <div className={styles.sidebarFoot}>ambiente demonstrativo</div>
    </aside>
  );
}
