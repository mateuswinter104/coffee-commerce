import { cookies } from "next/headers";
import { ApiError, register } from "@/lib/api";
import { TOKEN_COOKIE, TOKEN_COOKIE_OPTIONS } from "@/lib/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));

  try {
    // O Laravel já devolve um token no cadastro, então a pessoa entra direto.
    const { user, token } = await register(body);

    const store = await cookies();
    store.set(TOKEN_COOKIE, token, TOKEN_COOKIE_OPTIONS);

    return Response.json({ user }, { status: 201 });
  } catch (error) {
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
}
