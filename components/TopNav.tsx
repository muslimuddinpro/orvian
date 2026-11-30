"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/lib/auth-actions";
import { LogoMark, IconMenu, IconClose } from "./icons";
import { useLang } from "./LanguageProvider";
import LangToggle from "./LangToggle";

export default function TopNav({ loggedIn = false }: { loggedIn?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useLang();
  // লগইন করা থাকলে "লগইন" লিংক নয়, "লগআউট" বোতাম দেখাবে;
  // লগইন না করা থাকলে শুধু "লগইন" লিংক দেখাবে, লগআউট নয়।
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/stores", label: t.nav.stores },
    { href: "/track", label: t.nav.track },
    { href: "/super-admin", label: t.nav.superAdmin },
    { href: "/store-admin", label: t.nav.storeAdmin },
    ...(!loggedIn ? [{ href: "/login", label: t.nav.login }] : []),
  ];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="logo" onClick={() => setOpen(false)}>
          <LogoMark size={30} />
          <span className="logo-word">rvian</span>
        </Link>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
        <nav className={open ? "open" : ""} aria-label={t.nav.mainMenu}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "active" : ""}
              aria-current={pathname === l.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <LangToggle />
          {loggedIn && (
            <form action={logoutAction}>
              <button type="submit" className="btn btn-ghost btn-small" style={{ whiteSpace: "nowrap" }}>
                {t.nav.logout}
              </button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
