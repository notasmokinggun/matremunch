"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/Logo";
import { products } from "@/config/site";

export function SiteHeader() {
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so it closes itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const toggle = () => setOpenOn(open ? null : pathname);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    // While the menu covers the page, the page behind it can't take focus or clicks.
    document.querySelectorAll("main, footer.closing").forEach((el) => el.toggleAttribute("inert", open));
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      menuBtnRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The admin page is a work tool with its own bar, not part of the shop.
  if (/^\/admin\/?$/.test(pathname)) return null;

  return (
    <header className="nav header">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <div className="wrap header__inner">
        <Link href="/" className="header__logo" aria-label="Matre Munch home">
          <Wordmark className="header__wordmark" />
        </Link>
        <nav aria-label="Products" className="header__nav">
          {products.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}`}
              className="header__link"
              aria-current={pathname === `/${p.slug}` ? "page" : undefined}
            >
              {p.name}
            </Link>
          ))}
        </nav>
        <Link href="/atta-biscuits#buy" className="btn btn--brass btn--sm header__cta" onClick={close}>
          Get now
        </Link>
        <button
          type="button"
          ref={menuBtnRef}
          className="header__menu"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={toggle}
        >
          <span className="burger" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
      <div id="menu" className="menu" hidden={!open}>
        <nav aria-label="Products" className="wrap menu__nav">
          {products.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}`}
              className="menu__link"
              aria-current={pathname === `/${p.slug}` ? "page" : undefined}
              onClick={close}
            >
              <span>{p.name}</span>
              <span className="menu__status">
                {p.status === "available" ? "Available now" : "Coming soon"}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
