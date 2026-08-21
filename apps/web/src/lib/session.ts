import { cookies } from "next/headers";
import { me } from "@/lib/api";
import type { User } from "@/lib/types";

/**
 * Sessão do lado do servidor.
 *
 * O token do Sanctum nunca chega ao JavaScript do browser: ele mora num cookie
 * httpOnly que só o servidor do Next consegue ler. Por isso este arquivo só
 * pode ser importado por Server Components e Route Handlers.
 */

export const TOKEN_COOKIE = "coffee_token";

export const TOKEN_COOKIE_OPTIONS = {
  // httpOnly: document.cookie não enxerga -> um XSS não rouba o token.
  httpOnly: true,
  // lax: o cookie viaja em navegação normal, mas não em POST de outro site (CSRF).
  sameSite: "lax",
  // Em produção só trafega por HTTPS. Em dev (http://localhost) precisa ser false.
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 dias
} as const;

export async function getToken(): Promise<string | null> {
  // No Next 16 cookies() é assíncrono.
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}

/**
 * Devolve o usuário logado ou null. Nunca lança: um token expirado ou a API
 * fora do ar significam apenas "visitante", não uma página quebrada.
 */
export async function getCurrentUser(): Promise<User | null> {
  const token = await getToken();

  if (!token) {
    return null;
  }

  try {
    return await me(token);
  } catch {
    return null;
  }
}
