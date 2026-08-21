import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Entrar · Café Commerce",
};

export default async function LoginPage() {
  // Quem já está logado não tem o que fazer aqui.
  if (await getCurrentUser()) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="font-serif text-3xl text-accent">Entrar</h1>
      <p className="mt-2 mb-8 text-muted">
        Acesse sua conta para acompanhar seus cafés.
      </p>
      <LoginForm />
    </div>
  );
}
