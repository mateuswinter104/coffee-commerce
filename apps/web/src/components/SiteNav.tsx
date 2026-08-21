"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { LuChevronDown, LuMenu, LuX } from "react-icons/lu";
import type { Category, User } from "@/lib/types";
import { buttonInk } from "@/lib/ui";

const SECTIONS = [
  { href: "/#ritual", label: "Ritual" },
  { href: "/#origens", label: "Origens" },
  { href: "/#faq", label: "FAQ" },
];

const linkClass =
  "rounded-full px-3 py-2 text-sm text-muted transition hover:text-foreground " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type SiteNavProps = {
  categories: Category[];
  user: User | null;
};

export function SiteNav({ categories, user }: SiteNavProps) {
  const [openMenu, setOpenMenu] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cada link fecha o que estiver aberto ao ser clicado. Fazer isso por um
  // efeito de mudança de rota não bastaria: os links de âncora (#ritual)
  // navegam dentro da própria página e não trocam o pathname.
  function closeAll() {
    setOpenMenu(false);
    setOpenDrawer(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeAll();
    }

    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpenMenu(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  // Com a gaveta aberta o fundo não deve rolar por baixo dela.
  useEffect(() => {
    if (!openDrawer) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [openDrawer]);

  return (
    <>
      {/* ------------------------------------------------ nav do desktop */}
      <nav className="hidden items-center gap-1 lg:flex">
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((value) => !value)}
            aria-expanded={openMenu}
            aria-haspopup="menu"
            className={`${linkClass} inline-flex items-center gap-1.5`}
          >
            Catálogo
            <LuChevronDown
              className={`size-3.5 transition-transform duration-200 ${openMenu ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          {openMenu ? (
            <div
              role="menu"
              className="glass-dense absolute left-1/2 top-full z-30 mt-3 w-64 -translate-x-1/2 overflow-hidden rounded-2xl p-1.5 shadow-float"
            >
              <Link
                href="/#catalogo"
                role="menuitem"
                onClick={closeAll}
                className={menuItem}
              >
                <span className="text-foreground">Ver tudo</span>
                <span className="text-xs text-subtle">Catálogo completo</span>
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/?category=${category.slug}#catalogo`}
                  role="menuitem"
                  onClick={closeAll}
                  className={menuItem}
                >
                  <span className="text-foreground">{category.name}</span>
                  {category.description ? (
                    <span className="line-clamp-1 text-xs text-subtle">
                      {category.description}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            onClick={closeAll}
            className={linkClass}
          >
            {section.label}
          </Link>
        ))}
      </nav>

      {/* ---------------------------------------------- botão do mobile */}
      <button
        type="button"
        onClick={() => setOpenDrawer(true)}
        aria-label="Abrir menu"
        aria-expanded={openDrawer}
        className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted transition hover:text-foreground lg:hidden"
      >
        <LuMenu className="size-4" aria-hidden="true" />
      </button>

      {/* ---------------------------------------------- gaveta do mobile */}
      {/* Vai para o <body> por portal: a pílula da navbar tem backdrop-filter,
          e isso a torna o bloco contenedor de qualquer `fixed` descendente —
          sem o portal a gaveta fica presa dentro do próprio header.
          Só existe depois de um clique, então `document` já está disponível. */}
      {openDrawer
        ? createPortal(
            <div className="fixed inset-0 z-50 lg:hidden">
              <button
                type="button"
                aria-label="Fechar menu"
                onClick={() => setOpenDrawer(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />

              <div className="glass-dense absolute inset-x-3 top-3 rounded-3xl p-5 shadow-float">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-lg text-foreground">Menu</span>
                  <button
                    type="button"
                    onClick={() => setOpenDrawer(false)}
                    aria-label="Fechar menu"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted transition hover:text-foreground"
                  >
                    <LuX className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 space-y-1">
                  <Link href="/#catalogo" onClick={closeAll} className={drawerItem}>
                    Catálogo
                  </Link>
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/?category=${category.slug}#catalogo`}
                      onClick={closeAll}
                      className={`${drawerItem} pl-6 text-sm text-muted`}
                    >
                      {category.name}
                    </Link>
                  ))}
                  {SECTIONS.map((section) => (
                    <Link
                      key={section.href}
                      href={section.href}
                      onClick={closeAll}
                      className={drawerItem}
                    >
                      {section.label}
                    </Link>
                  ))}
                </div>

                {user ? (
                  <Link href="/conta" onClick={closeAll} className={`${buttonInk} mt-5 w-full`}>
                    Minha conta
                  </Link>
                ) : (
                  <div className="mt-5 grid gap-2">
                    <Link href="/registrar" onClick={closeAll} className={`${buttonInk} w-full`}>
                      Criar conta
                    </Link>
                    <Link
                      href="/login"
                      onClick={closeAll}
                      className="rounded-full py-3 text-center text-sm text-muted transition hover:text-foreground"
                    >
                      Já tenho conta
                    </Link>
                  </div>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

const menuItem =
  "flex flex-col gap-0.5 rounded-xl px-3 py-2.5 text-sm transition hover:bg-surface-strong";

const drawerItem =
  "block rounded-xl px-3 py-2.5 text-foreground transition hover:bg-surface-strong";
