"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuLoaderCircle } from "react-icons/lu";
import { AuthField } from "@/components/AuthField";
import { buttonInk } from "@/lib/ui";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update(field: keyof typeof form) {
    return (value: string) => setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setErrors(payload?.errors ?? {});
      setMessage(payload?.message ?? "Não foi possível criar a conta.");
      setPending(false);
      return;
    }

    // O Laravel já devolveu um token no cadastro, então a pessoa entra direto.
    // A ordem importa: push() e só então refresh(). O Header mora no layout, e é
    // justamente layout que o Client Cache serve em navegação client-side — por
    // isso ele voltaria como visitante. O refresh() limpa esse cache só da rota
    // ATUAL, então precisa rodar já na home; invertido, limparia /registrar à toa.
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
        label="Nome"
        name="name"
        value={form.name}
        onChange={update("name")}
        autoComplete="name"
        errors={errors.name}
      />

      <AuthField
        label="E-mail"
        name="email"
        type="email"
        value={form.email}
        onChange={update("email")}
        autoComplete="email"
        errors={errors.email}
      />

      <AuthField
        label="Senha"
        name="password"
        type="password"
        value={form.password}
        onChange={update("password")}
        autoComplete="new-password"
        errors={errors.password}
        hint="Mínimo de 8 caracteres."
      />

      <AuthField
        label="Confirmar senha"
        name="password_confirmation"
        type="password"
        value={form.password_confirmation}
        onChange={update("password_confirmation")}
        autoComplete="new-password"
        errors={errors.password_confirmation}
      />

      <button
        type="submit"
        disabled={pending}
        className={`${buttonInk} w-full`}
      >
        {pending ? <LuLoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
        Criar conta
      </button>

      <p className="text-center text-sm text-muted">
        Já tem conta?{" "}
        <Link href="/login" className="text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent">
          Entrar
        </Link>
      </p>
    </form>
  );
}
