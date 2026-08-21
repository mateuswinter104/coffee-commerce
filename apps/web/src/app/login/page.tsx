import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Entrar",
};

export default async function LoginPage() {
  // Quem já está logado não tem o que fazer aqui.
  if (await getCurrentUser()) {
    redirect("/");
  }

  return (
    <AuthShell
      label="Bem-vindo de volta"
      title="Entrar na conta"
      subtitle="Acesse para acompanhar seus lotes e ver o que entrou na prateleira."
    >
      <LoginForm />
    </AuthShell>
  );
}
