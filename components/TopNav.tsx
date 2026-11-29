"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/lib/auth-actions";
import { LogoMark, IconMenu, IconClose } from "./icons";

export default function TopNav({ loggedIn = false }: { loggedIn?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // লগইন করা থাকলে "লগইন" লিংক নয়, "লগআউট" বোতাম দেখাবে;
  // লগইন না করা থাকলে শুধু "লগইন" লিংক দেখাবে, লগআউট নয়।
  const links = [
    { href: "/", label: "হোম" },
    { href: "/stores", label: "দোকানগুলো" },
    { href: "/track", label: "অর্ডার ট্র্যাক" },
    { href: "/super-admin", label: "সুপার অ্যাডমিন" },
    { href: "/store-admin", label: "স্টোর অ্যাডমিন" },
    ...(!loggedIn ? [{ href: "/login", label: "লগইন" }] : []),
  ];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="logo" onClick={() => setOpen(false)}>
          <LogoMark />
          Orvian
        </Link>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
        <nav className={open ? "open" : ""} aria-label="প্রধান মেনু">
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
          {loggedIn && (
            <form action={logoutAction}>
              <button type="submit" className="btn btn-ghost btn-small" style={{ whiteSpace: "nowrap" }}>
                লগআউট
              </button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
