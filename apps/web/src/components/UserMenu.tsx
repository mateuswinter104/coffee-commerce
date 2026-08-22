"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuUser, LuLogOut, LuLoaderCircle } from "react-icons/lu";
import type { User } from "@/lib/types";
import { buttonInk } from "@/lib/ui";

export function UserMenu({ user }: { user: User | null }) {
  // Visitante vê o par entrar/criar conta, como na navbar de referência.
  // Abaixo de lg os dois somem: não cabem na pílula junto do hambúrguer,
  // e a gaveta do menu já oferece as mesmas duas ações.
  if (!user) {
    return (
      <div className="hidden items-center gap-1 lg:flex">
        <Link
          href="/login"
          className="rounded-full px-4 py-2 text-sm text-muted transition hover:text-foreground"
        >
          Entrar
        </Link>
        <Link href="/registrar" className={`${buttonInk} px-5 py-2.5`}>
          Criar conta
        </Link>
      </div>
    );
  }

  return <LoggedInMenu user={user} />;
}

function LoggedInMenu({ user }: { user: User }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fecha ao clicar fora ou apertar Esc — comportamento esperado de um menu.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setLeaving(true);

    await fetch("/api/auth/logout", { method: "POST" });

    setOpen(false);
    // Mesma ordem do login: push() e só então refresh(), porque o refresh() limpa
    // o Client Cache apenas da rota atual. Invertido, o Header continuaria
    // exibindo a conta mesmo com o cookie já apagado.
    router.push("/");
    router.refresh();
    setLeaving(false);
  }

  const firstName = user.name.split(" ")[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Conta de ${user.name}`}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm text-muted backdrop-blur transition hover:border-border-strong hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span
          aria-hidden
          className="inline-flex size-7 items-center justify-center rounded-full text-[11px] font-semibold uppercase text-accent-foreground"
          style={{
            background:
              "conic-gradient(from 210deg, var(--orb-mid), var(--orb-gold), var(--orb-light), var(--orb-mid))",
          }}
        >
          {firstName.slice(0, 1)}
        </span>
        <span className="hidden max-w-24 truncate sm:inline">{firstName}</span>
      </button>

      {open ? (
        <div
          role="menu"
          className="glass-dense absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-2xl p-1.5 shadow-float"
        >
          <div className="px-3 py-2.5">
            <p className="truncate text-sm text-foreground">{user.name}</p>
            <p className="truncate text-xs text-subtle">{user.email}</p>
            {user.role === "admin" ? (
              <span className="mt-2 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-accent">
                admin
              </span>
            ) : null}
          </div>

          <div className="hairline my-1" />

          <Link
            href="/conta"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-surface-strong hover:text-foreground"
          >
            <LuUser className="size-4" aria-hidden="true" />
            Minha conta
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={leaving}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-muted transition hover:bg-surface-strong hover:text-foreground disabled:opacity-60"
          >
            {leaving ? (
              <LuLoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LuLogOut className="size-4" aria-hidden="true" />
            )}
            Sair
          </button>
        </div>
      ) : null}
    </div>
  );
}
