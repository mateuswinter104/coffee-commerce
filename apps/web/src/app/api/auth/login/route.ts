import { cookies } from "next/headers";
import { ApiError, login } from "@/lib/api";
import { TOKEN_COOKIE, TOKEN_COOKIE_OPTIONS } from "@/lib/session";

/**
 * O browser fala com esta rota; ela fala com o Laravel.
 * Assim o token nunca passa pelo JavaScript do cliente — ele sai daqui
 * direto para um cookie httpOnly.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));

  try {
    const { user, token } = await login(body);

    const store = await cookies();
    store.set(TOKEN_COOKIE, token, TOKEN_COOKIE_OPTIONS);

    // Repare: devolvemos o usuário, nunca o token.
    return Response.json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}

function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json(
      { message: error.message, errors: error.errors },
      { status: error.status },
    );
  }

  return Response.json(
    { message: "Não consegui falar com a API. O Laravel está no ar?" },
    { status: 502 },
  );
}
