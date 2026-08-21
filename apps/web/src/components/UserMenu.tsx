"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuUser, LuLogOut, LuLoaderCircle } from "react-icons/lu";
import type { User } from "@/lib/types";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:bg-surface-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function UserMenu({ user }: { user: User | null }) {
  // Visitante: o ícone é só um atalho para a tela de login.
  if (!user) {
    return (
      <Link href="/login" aria-label="Entrar na conta" title="Entrar" className={iconButton}>
        <LuUser className="size-4" aria-hidden="true" />
      </Link>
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
    // refresh() manda os Server Components renderizarem de novo já sem o cookie,
    // por isso o header volta sozinho para o estado de visitante. Precisa vir
    // depois do push: refresh() só limpa o cache da rota atual.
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
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm text-muted transition hover:bg-surface-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <LuUser className="size-3.5" aria-hidden="true" />
        </span>
        <span className="max-w-24 truncate">{firstName}</span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-surface shadow-lg"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm text-foreground">{user.name}</p>
            <p className="truncate text-xs text-subtle">{user.email}</p>
            {user.role === "admin" ? (
              <span className="mt-2 inline-block rounded-full bg-accent px-2 py-0.5 text-[11px] uppercase tracking-wider text-accent-foreground">
                admin
              </span>
            ) : null}
          </div>

          <Link
            href="/conta"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-2.5 text-sm text-muted transition hover:bg-surface-muted hover:text-accent"
          >
            Minha conta
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={leaving}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-muted transition hover:bg-surface-muted hover:text-accent disabled:opacity-60"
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
