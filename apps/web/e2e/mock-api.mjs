import { createServer } from "node:http";
import { FAILING_CATEGORY, categories, products, users } from "./fixtures/catalog.mjs";

/**
 * Dublê da API Laravel para os testes E2E.
 *
 * Sem ele os specs dependeriam do PHP no ar e de um banco seedado — o que
 * torna o resultado do teste refém do ambiente. Aqui os dados são fixos e o
 * Next é apontado para cá pela NEXT_PUBLIC_API_URL.
 */

const port = Number(process.argv[2] ?? 3211);

// Contas em memória: começam com as fixtures e crescem com os cadastros.
const accounts = new Map(
  Object.values(users).map(({ user, password }) => [user.email, { user, password }]),
);
const tokens = new Map();
let tokenSeq = 0;

function json(response, status, body) {
  const payload = body === null ? "" : JSON.stringify(body);
  response.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  response.end(payload);
}

function issueToken(user) {
  const token = `tok-${++tokenSeq}`;
  tokens.set(token, user);
  return token;
}

function bearer(request) {
  const header = request.headers.authorization ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);

  try {
    return JSON.parse(Buffer.concat(chunks).toString() || "{}");
  } catch {
    return {};
  }
}

/** Erro de validação no formato do Laravel. */
function validationError(response, errors, message = "Os dados informados são inválidos.") {
  return json(response, 422, { message, errors });
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://127.0.0.1:${port}`);
  const path = url.pathname;
  const method = request.method ?? "GET";

  if (path === "/api/health") {
    return json(response, 200, { ok: true, app: "mock" });
  }

  if (path === "/api/categories" && method === "GET") {
    return json(response, 200, { data: categories });
  }

  if (path === "/api/products" && method === "GET") {
    const category = url.searchParams.get("category");

    // Categoria reservada: simula a API caindo, sem estado global no mock.
    if (category === FAILING_CATEGORY) {
      return json(response, 500, { message: "Erro interno." });
    }

    const data = category
      ? products.filter((product) => product.category?.slug === category)
      : products;

    return json(response, 200, {
      data,
      meta: { current_page: 1, last_page: 1, per_page: 12, total: data.length },
    });
  }

  if (path.startsWith("/api/products/") && method === "GET") {
    const slug = decodeURIComponent(path.replace("/api/products/", ""));
    const product = products.find((item) => item.slug === slug);

    return product
      ? json(response, 200, { data: product })
      : json(response, 404, { message: "No query results for model [App\\Models\\Product]." });
  }

  if (path === "/api/auth/login" && method === "POST") {
    const body = await readJson(request);
    const account = accounts.get(body.email);

    if (!account || account.password !== body.password) {
      return validationError(response, { email: ["Credenciais inválidas."] }, "Credenciais inválidas.");
    }

    return json(response, 200, { user: account.user, token: issueToken(account.user) });
  }

  if (path === "/api/auth/register" && method === "POST") {
    const body = await readJson(request);
    const errors = {};

    if (!body.name) errors.name = ["O campo nome é obrigatório."];
    if (!body.email) errors.email = ["O campo e-mail é obrigatório."];
    else if (accounts.has(body.email)) errors.email = ["Este e-mail já está em uso."];
    if (!body.password || body.password.length < 8)
      errors.password = ["A senha deve ter pelo menos 8 caracteres."];
    else if (body.password !== body.password_confirmation)
      errors.password = ["A confirmação de senha não confere."];

    if (Object.keys(errors).length > 0) {
      return validationError(response, errors);
    }

    const user = {
      id: accounts.size + 1,
      name: body.name,
      email: body.email,
      role: "customer",
    };
    accounts.set(user.email, { user, password: body.password });

    return json(response, 201, { user, token: issueToken(user) });
  }

  if (path === "/api/auth/me" && method === "GET") {
    const user = tokens.get(bearer(request));
    return user ? json(response, 200, { data: user }) : json(response, 401, { message: "Unauthenticated." });
  }

  if (path === "/api/auth/logout" && method === "POST") {
    const token = bearer(request);

    if (!token || !tokens.has(token)) {
      return json(response, 401, { message: "Unauthenticated." });
    }

    tokens.delete(token);
    response.writeHead(204).end();
    return;
  }

  return json(response, 404, { message: `Rota não mapeada no mock: ${method} ${path}` });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`[mock-api] ouvindo em http://127.0.0.1:${port}/api`);
});
