"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuLoaderCircle } from "react-icons/lu";
import { AuthField } from "@/components/AuthField";
import { buttonInk } from "@/lib/ui";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage(null);

    // Note que chamamos o Next, não o Laravel: é o Route Handler que guarda
    // o token no cookie httpOnly.
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setErrors(payload?.errors ?? {});
      setMessage(payload?.message ?? "Não foi possível entrar.");
      setPending(false);
      return;
    }

    // A ordem importa: push() e só então refresh(). O Header mora no layout, e é
    // justamente layout que o Client Cache serve em navegação client-side — por
    // isso ele voltaria como visitante. O refresh() limpa esse cache só da rota
    // ATUAL, então precisa rodar já na home; invertido, limparia /login à toa.
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {message ? (
        <div className="rounded-2xl border border-notice-foreground/25 bg-notice px-4 py-3 text-sm text-notice-foreground">
          {message}
        </div>
      ) : null}

      <AuthField
        label="E-mail"
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="email"
        errors={errors.email}
      />

      <AuthField
        label="Senha"
        name="password"
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        errors={errors.password}
      />

      <button
        type="submit"
        disabled={pending}
        className={`${buttonInk} w-full`}
      >
        {pending ? <LuLoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
        Entrar
      </button>

      <p className="text-center text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link href="/registrar" className="text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent">
          Criar conta
        </Link>
      </p>
    </form>
  );
}
