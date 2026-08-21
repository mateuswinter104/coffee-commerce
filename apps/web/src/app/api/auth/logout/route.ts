import { cookies } from "next/headers";
import { logout } from "@/lib/api";
import { TOKEN_COOKIE } from "@/lib/session";

export async function POST() {
  const store = await cookies();
  const token = store.get(TOKEN_COOKIE)?.value;

  if (token) {
    try {
      // Avisa o Laravel para apagar a linha em personal_access_tokens.
      await logout(token);
    } catch {
      // Token já inválido ou API fora do ar: seguimos assim mesmo.
      // O importante para o usuário é o cookie sumir daqui.
    }
  }

  store.delete(TOKEN_COOKIE);

  return new Response(null, { status: 204 });
}
