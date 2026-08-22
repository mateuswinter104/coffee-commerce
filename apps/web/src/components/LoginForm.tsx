"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuLoaderCircle } from "react-icons/lu";
import { AuthField } from "@/components/AuthField";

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

    // Ordem importa: refresh() limpa o cache de rota ATUAL, então precisa vir
    // depois do push — senão o destino continua vindo do prefetch feito antes
    // do login e o Header aparece como visitante.
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {message ? (
        <div className="rounded-xl border border-notice-foreground/25 bg-notice px-4 py-3 text-sm text-notice-foreground">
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
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-accent-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? <LuLoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
        Entrar
      </button>

      <p className="text-center text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link href="/registrar" className="text-accent underline underline-offset-4">
          Criar conta
        </Link>
      </p>
    </form>
  );
}
