# Autenticação com Laravel Sanctum — passo a passo

Como o login do `coffee-commerce` foi construído, na ordem em que foi feito e com o
motivo de cada escolha. No fim tem um checklist para você refazer tudo sozinho.

- **Backend:** Laravel 13 + Sanctum 4 (tokens `Bearer`)
- **Frontend:** Next.js 16, token guardado em cookie `httpOnly`

---

## Antes de começar: como as peças se encaixam

O ponto que mais confunde no início é _quem fala com quem_. Aqui **o browser nunca
conversa com o Laravel direto**:

```
   BROWSER                 NEXT (servidor)               LARAVEL
      │                          │                          │
      │  POST /api/auth/login    │                          │
      ├─────────────────────────►│                          │
      │                          │  POST /api/auth/login    │
      │                          ├─────────────────────────►│
      │                          │                          │ confere a senha
      │                          │                          │ cria o token
      │                          │◄─────────────────────────┤
      │                          │   { user, token }        │
      │                          │
      │                          │ grava o token num cookie httpOnly
      │◄─────────────────────────┤
      │  Set-Cookie: coffee_token=...    (o JS do browser NÃO lê esse cookie)
      │
      │  GET /conta              │
      ├─────────────────────────►│  lê o cookie
      │                          │  GET /api/auth/me
      │                          │  Authorization: Bearer <token>
      │                          ├─────────────────────────►│
      │                          │◄─────────────────────────┤ { user }
      │◄─────────────────────────┤  HTML já renderizado com seus dados
```

Três consequências disso:

1. **O token nunca aparece no JavaScript do browser.** Se alguém conseguir injetar
   script na sua página (XSS), não consegue roubar o token — `document.cookie` não
   enxerga cookies `httpOnly`.
2. **Não precisa configurar CORS.** A chamada Next → Laravel é servidor para servidor.
   Não existe browser no meio, então não existe _preflight_, não existe origem para
   liberar. (Se um dia você chamar o Laravel direto do browser, aí sim precisa.)
3. **Cuidado com o IP.** Para o Laravel, _todo_ login chega do mesmo IP (o do servidor
   Next). Isso quebra qualquer limite de tentativa que conte por IP — veja o passo 7.

---

## Passo 1 — Instalar o Sanctum

```bash
cd apps/api
php artisan install:api
```

O que esse comando faz:

- instala o pacote `laravel/sanctum`
- publica a migration `create_personal_access_tokens_table`
- pergunta se você quer rodar `migrate`

> Se o `routes/api.php` já existir, ele avisa `ERROR API routes file already exists.`
> Pode ignorar: é só o aviso de que ele não vai sobrescrever seu arquivo. O Sanctum
> foi instalado do mesmo jeito.

### A tabela que guarda os tokens

```php
Schema::create('personal_access_tokens', function (Blueprint $table) {
    $table->id();
    $table->morphs('tokenable');       // tokenable_type + tokenable_id
    $table->text('name');              // apelido do token: "web", "celular"...
    $table->string('token', 64)->unique();
    $table->text('abilities')->nullable();
    $table->timestamp('last_used_at')->nullable();
    $table->timestamp('expires_at')->nullable()->index();
    $table->timestamps();
});
```

Dois detalhes que valem entender:

- `morphs('tokenable')` é uma relação polimórfica. Hoje o dono do token é um
  `User`, mas amanhã poderia ser um `Admin` ou uma `Empresa` sem mudar a tabela.
- **A coluna** `token` **guarda um hash SHA-256**, nunca o token de verdade. É o mesmo
  princípio da senha: se o banco vazar, ninguém consegue usar os tokens.

### Sobre o guard

Você **não** precisa mexer no `config/auth.php`. O Sanctum registra o guard sozinho
quando a aplicação sobe. Dá para confirmar:

```bash
php artisan tinker --execute="dump(config('auth.guards'));"
```

```
"web"     => ["driver" => "session",  "provider" => "users"]
"sanctum" => ["driver" => "sanctum",  "provider" => null]     ← apareceu sozinho
```

---

## Passo 2 — Ligar o User ao Sanctum

`app/Models/User.php`:

```php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

A trait `HasApiTokens` é o que dá ao model:

| Método                              | Para quê                               |
| ----------------------------------- | -------------------------------------- |
| `$user->createToken('web')`         | cria um token novo                     |
| `$user->tokens`                     | todos os tokens dessa pessoa           |
| `$user->currentAccessToken()`       | o token usado _nesta_ requisição       |
| `$user->tokenCan('produtos:criar')` | permissões por token (não usamos aqui) |

---

## Passo 3 — A coluna `role` (e a armadilha do mass assignment)

```bash
php artisan make:migration add_role_to_users_table --table=users
```

```php
Schema::table('users', function (Blueprint $table) {
    $table->string('role')->default('customer')->after('email');
});
```

No model:

```php
// "role" NÃO entra aqui de propósito.
#[Fillable(['name', 'email', 'password'])]
class User extends Authenticatable
{
    public const ROLE_ADMIN = 'admin';
    public const ROLE_CUSTOMER = 'customer';

    protected $attributes = ['role' => self::ROLE_CUSTOMER];

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }
}
```

### Por que `role` fica fora do `#[Fillable]`

`#[Fillable]` é a lista de campos que podem ser preenchidos de uma vez a partir de
dados que vieram do usuário (`User::create($request->validated())`). Se `role`
estivesse nessa lista, qualquer pessoa poderia mandar:

```json
{ "name": "Espertinho", "email": "...", "password": "...", "role": "admin" }
```

...e virar administrador sozinha. Isso se chama **mass assignment vulnerability**.
Deixando `role` de fora, o campo simplesmente é ignorado. Tem um teste só para isso
(`test_register_cannot_promote_itself_to_admin`).

### Por que também tem `protected $attributes`

O `default('customer')` da migration só existe **dentro do banco**. O objeto que o
`User::create()` devolve ainda não voltou do banco, então `$user->role` seria `null`
até você dar `refresh()`. Declarando o default também no model, o objeto já nasce
coerente — sem uma query extra.

> Foi um bug real: o primeiro teste que escrevi falhou com
> `Failed asserting that null is identical to 'customer'`.

---

## Passo 4 — Validação em Form Requests

```bash
php artisan make:request Auth/RegisterRequest
php artisan make:request Auth/LoginRequest
```

```php
// RegisterRequest
public function rules(): array
{
    return [
        'name' => ['required', 'string', 'max:120'],
        'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
        // "confirmed" exige que venha também um password_confirmation igual.
        'password' => ['required', 'string', 'confirmed', Password::defaults()],
    ];
}
```

**Por que não validar dentro do controller?** Porque o Form Request roda _antes_ do
controller. Se a validação falhar, o Laravel devolve `422` com o JSON de erros e o
seu método nunca é chamado. O controller fica limpo, cuidando só do caso feliz.
É o mesmo padrão que o `StoreProductRequest` deste projeto já usava.

---

## Passo 5 — `UserResource`: a fronteira do que sai

```bash
php artisan make:resource UserResource
```

```php
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'role' => $this->role,
    ];
}
```

O Resource decide **exatamente** o que vira JSON. O `#[Hidden]` do model já esconde
a senha, mas o Resource é a defesa explícita: se amanhã alguém adicionar uma coluna
`documento` ou `token_recuperacao` na tabela, ela não vaza por acidente — só sai o
que está listado aqui.

---

## Passo 6 — O `AuthController`

```bash
php artisan make:controller Api/AuthController
```

### `register`

```php
public function register(RegisterRequest $request): JsonResponse
{
    $user = User::query()->create($request->validated());

    return response()->json([
        'user' => UserResource::make($user),
        'token' => $user->createToken('web')->plainTextToken,
    ], 201);
}
```

**Não chame** `Hash::make()` **aqui.** O model já tem isso:

```php
protected function casts(): array
{
    return ['password' => 'hashed'];
}
```

O cast `hashed` criptografa a senha automaticamente ao salvar. Se você chamasse
`Hash::make()` também, a senha seria hasheada duas vezes e o login nunca funcionaria.

### `login`

```php
public function login(LoginRequest $request): JsonResponse
{
    $user = User::query()->where('email', $request->validated('email'))->first();

    if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['Credenciais inválidas.'],
        ]);
    }

    return response()->json([
        'user' => UserResource::make($user),
        'token' => $user->createToken('web')->plainTextToken,
    ]);
}
```

Repare que **e-mail inexistente e senha errada dão a mesma resposta**. Isso é de
propósito: se a API dissesse "esse e-mail não existe", daria para descobrir quem tem
conta no site só testando endereços no formulário. Isso se chama _user enumeration_.

`ValidationException::withMessages()` já vira `422` com o formato padrão de erros —
o mesmo que o formulário do front sabe exibir.

### `me` e `logout`

```php
public function me(Request $request): UserResource
{
    return UserResource::make($request->user());
}

public function logout(Request $request): JsonResponse
{
    $request->user()->currentAccessToken()->delete();

    return response()->json(null, 204);
}
```

`$request->user()` só existe porque o middleware `auth:sanctum` leu o header
`Authorization`, achou o token no banco e carregou o dono. Sem o middleware, seria `null`.

**Logout de verdade apaga a linha no banco.** Não existe "invalidar" um token do lado
do cliente: enquanto a linha existir, quem tiver o token entra. Repare que apagamos
só o `currentAccessToken()` — se você está logado no celular e no notebook, sair do
celular não desloga o notebook.

### Anatomia do token

O que sai em `plainTextToken` é algo assim:

```
5|9JU0OdD6GydCt3D2LLuHWS3B6R6VdvnHoBWVB0uF5413191e
▲ └─────────────── parte aleatória ──────────────┘
└ id da linha em personal_access_tokens
```

O Laravel usa o `5` para achar a linha rápido e depois compara o hash da parte
aleatória. **Esse valor completo aparece uma única vez**, na resposta que o criou.
Não dá para recuperá-lo depois, porque o banco só tem o hash.

---

## Passo 7 — Rotas: separando público de protegido

```php
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// Ler o catálogo é público.
Route::apiResource('products', ProductController::class)->only(['index', 'show']);

// Escrever exige token (401) E ser admin (403).
Route::apiResource('products', ProductController::class)
    ->except(['index', 'show'])
    ->middleware(['auth:sanctum', 'can:manage-products']);
```

Confira sempre com:

```bash
php artisan route:list --path=api -v
```

### 401 e 403 não são a mesma coisa

| Código               | Significado                                                | Quem devolve          |
| -------------------- | ---------------------------------------------------------- | --------------------- |
| **401** Unauthorized | "Não sei quem você é." Falta token, ou o token é inválido. | `auth:sanctum`        |
| **403** Forbidden    | "Sei quem você é, mas você não pode fazer isso."           | `can:manage-products` |

**Autenticação** responde _quem é você_; **autorização** responde _o que você pode_.
São dois middlewares distintos justamente porque são duas perguntas distintas.

### O limite de tentativas — e a pegadinha do IP

A primeira versão era `throttle:6,1` (6 tentativas por minuto). O `throttle` padrão
conta **por IP** — e aqui isso não funciona, porque o Next repassa todos os logins pelo
servidor dele. Para o Laravel, é sempre o mesmo IP. Resultado: seis senhas erradas de
_uma_ pessoa trancariam o login de _todo mundo_.

Isso aconteceu de verdade durante o desenvolvimento — os testes de browser começaram a
receber `429` porque um teste anterior tinha estourado o limite.

A correção, em `AppServiceProvider::boot()`:

```php
RateLimiter::for('login', function (Request $request) {
    $email = Str::lower((string) $request->input('email'));

    return Limit::perMinute(6)->by($email.'|'.$request->ip());
});
```

Contando por e-mail, travar uma conta não afeta as outras. Tem um teste que prova
exatamente isso: `test_throttling_one_account_does_not_lock_the_others`.

---

## Passo 8 — Autorização: o Gate

`app/Providers/AppServiceProvider.php`:

```php
public function boot(): void
{
    Gate::define('manage-products', fn (User $user) => $user->isAdmin());
}
```

E nos Form Requests de produto:

```php
public function authorize(): bool
{
    // O ?? false cobre o visitante (user() é null) devolvendo 403.
    return $this->user()?->can('manage-products') ?? false;
}
```

### Gate ou Policy?

- **Gate** — para permissões que _não dependem de um registro específico_.
  "Pode mexer no catálogo?" vale para o catálogo inteiro. É o nosso caso.
- **Policy** — para regras _por registro_. "Pode editar **este** pedido?" depende de
  quem é o dono do pedido.

Quando você criar pedidos neste projeto, `OrderPolicy` vai ser a ferramenta certa:

```bash
php artisan make:policy OrderPolicy --model=Order
```

---

## Passo 9 — Testes

```bash
npm run test:api      # da raiz do monorepo
```

O helper mais útil é o `Sanctum::actingAs()`: ele finge um token válido, então você
testa a rota protegida sem precisar bater no `/auth/login` antes.

```php
public function test_admin_creates_a_product(): void
{
    Sanctum::actingAs(User::factory()->admin()->create());

    $this->postJson('/api/products', $payload)->assertCreated();
}

public function test_guest_cannot_create_a_product(): void
{
    $this->postJson('/api/products', [])->assertUnauthorized();   // 401
}

public function test_customer_cannot_create_a_product(): void
{
    Sanctum::actingAs(User::factory()->create());

    $this->postJson('/api/products', [])->assertForbidden();      // 403
}
```

> **Um teste que já existia quebrou de propósito.** O `test_creates_a_product` postava
> sem token e esperava `201`. Depois da proteção ele passou a receber `401` — o que é
> o comportamento certo. Corrigir um teste assim faz parte do trabalho: ele estava
> documentando um comportamento que mudou.

### Uma pegadinha de teste que não é bug de produção

Este teste falhava:

```php
$this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/auth/logout');
$this->withHeader('Authorization', "Bearer {$token}")->getJson('/api/auth/me')
    ->assertUnauthorized();   // recebia 200!
```

O token _tinha_ sido apagado do banco. O que acontece é que, dentro de um mesmo método
de teste, a aplicação é reaproveitada entre requisições, e o guard guarda em cache o
usuário que já resolveu. Em produção cada requisição sobe do zero, então o problema
não existe. A solução no teste:

```php
$this->app['auth']->forgetGuards();
```

Vale a lição: quando um teste falha, primeiro descubra **se o bug é do código ou do
teste**. Aqui, o `assertDatabaseCount('personal_access_tokens', 1)` logo antes já
provava que o logout tinha funcionado.

---

## Passo 10 — Mensagens de erro em português

Ao testar o cadastro pelo front, o erro voltou assim:

```json
{ "errors": { "password": ["validation.min.string"] } }
```

Isso é a **chave de tradução crua**. O motivo: o `.env` tinha

```env
APP_LOCALE=pt_BR
APP_FALLBACK_LOCALE=pt_BR
```

...mas não existia nenhum arquivo de tradução em `pt_BR`. Sem achar a chave no locale
nem no fallback, o Laravel devolve a própria chave.

A correção tem duas partes:

```bash
php artisan lang:publish        # publica lang/en como base
```

1. Criar `lang/pt_BR/validation.php` (além de `auth.php`, `passwords.php`,
   `pagination.php`) com **as mesmas chaves** do arquivo em inglês. Dá para conferir:
2. Apontar o fallback para inglês:

```env
 APP_FALLBACK_LOCALE=en
```

Assim, se um dia faltar uma chave em português, sai texto em inglês — feio, mas
legível — em vez de `validation.min.string`.

O bloco `attributes` no fim do arquivo troca o nome técnico do campo pelo nome que a
pessoa entende:

```php
'attributes' => [
    'name' => 'nome',
    'email' => 'e-mail',
    'password' => 'senha',
],
```

Sem ele: _"O campo name é obrigatório."_ Com ele: _"O campo nome é obrigatório."_

---

## Testando tudo na mão com `curl`

Suba a API (`npm run dev:api`) e rode na sequência. Nenhum front necessário.

```bash
API=http://127.0.0.1:8000/api
```

**Cadastrar** — repare no `201` e no token que volta:

```bash
curl -s -X POST $API/auth/register \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"Ana","email":"ana@coffee.test","password":"senha-secreta-123","password_confirmation":"senha-secreta-123"}'
```

**Tentar virar admin** — a `role` volta como `customer`:

```bash
curl -s -X POST $API/auth/register \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"X","email":"x@coffee.test","password":"senha-secreta-123","password_confirmation":"senha-secreta-123","role":"admin"}'
```

**Login errado** — `422` com mensagem genérica:

```bash
curl -s -X POST $API/auth/login \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"email":"mateus@coffee.test","password":"errada"}'
```

**Login certo, guardando o token numa variável:**

```bash
TOKEN=$(curl -s -X POST $API/auth/login \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"email":"mateus@coffee.test","password":"password"}' \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['token'])")
```

**Sem token vs. com token:**

```bash
curl -s -i $API/auth/me -H 'Accept: application/json' | head -1
# HTTP/1.1 401 Unauthorized

curl -s $API/auth/me -H 'Accept: application/json' -H "Authorization: Bearer $TOKEN"
# {"data":{"id":1,"name":"Mateus","email":"mateus@coffee.test","role":"admin"}}
```

**A matriz de permissão do catálogo:**

```bash
P='{"category_id":1,"name":"Teste","slug":"teste","roast":"medium","price_cents":100,"stock":1}'

# visitante -> 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST $API/products \
  -H 'Content-Type: application/json' -H 'Accept: application/json' -d "$P"

# cliente comum -> 403   (faça login com cliente@coffee.test e use o token dele)
# admin -> 201
curl -s -o /dev/null -w "%{http_code}\n" -X POST $API/products \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -H "Authorization: Bearer $TOKEN" -d "$P"
```

**Logout e a prova de que o token morreu:**

```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST $API/auth/logout \
  -H 'Accept: application/json' -H "Authorization: Bearer $TOKEN"    # 204

curl -s -o /dev/null -w "%{http_code}\n" $API/auth/me \
  -H 'Accept: application/json' -H "Authorization: Bearer $TOKEN"    # 401
```

> Sempre mande `-H 'Accept: application/json'`. Sem esse header, alguns erros voltam
> como página HTML em vez de JSON.

---

## Colinha de erros

| Código                    | O que significa                                                  | Onde olhar primeiro                                                                                     |
| ------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **401** Unauthenticated   | Falta token, token errado, ou já foi apagado no logout           | O header `Authorization: Bearer ...` está indo? A rota tem `auth:sanctum`?                              |
| **403** Forbidden         | Você está logado, mas não tem permissão                          | O Gate/Policy. No nosso caso: o usuário é `admin`?                                                      |
| **404** Not Found         | Rota inexistente **ou** route model binding não achou o registro | `php artisan route:list`. Lembre que produto é buscado por `slug`, não por id                           |
| **419** Page Expired      | Token CSRF faltando                                              | Só aparece em rota `web` com sessão. Se apareceu numa rota de API, algo está no arquivo de rotas errado |
| **422** Unprocessable     | Validação falhou                                                 | O corpo da resposta tem `errors` com o campo e o motivo                                                 |
| **429** Too Many Requests | Rate limiter                                                     | Espere um minuto ou rode `php artisan cache:clear`                                                      |
| **500**                   | Erro no código                                                   | `apps/api/storage/logs/laravel.log`                                                                     |

---

## Agora faça sozinho

Checklist sem o código, para repetir do zero em outro projeto:

- [ ] **1.** `php artisan install:api` e rodar as migrations
- [ ] **2.** Adicionar a trait `HasApiTokens` no model `User`
- [ ] **3.** Migration da coluna de perfil + helper `isAdmin()` — **sem** colocar o campo no `Fillable`, e com o default também no `$attributes`
- [ ] **4.** Form Requests de registro e login (`confirmed` + `Password::defaults()` na senha)
- [ ] **5.** `UserResource` listando só o que pode sair
- [ ] **6.** `AuthController` com `register`, `login`, `me`, `logout` — sem `Hash::make` no register, mensagem genérica no login, `currentAccessToken()->delete()` no logout
- [ ] **7.** Rotas: público vs. `auth:sanctum` vs. `can:`; conferir com `route:list -v`
- [ ] **8.** Rate limiter nomeado para o login, contando por e-mail
- [ ] **9.** Gate para a permissão global; Policy quando a regra for por registro
- [ ] **10.** Testes: `Sanctum::actingAs`, e um caso para 401, um para 403 e um para o caminho feliz
- [ ] **11.** Arquivos de tradução, com fallback para inglês
- [ ] **12.** Rodar a colinha de `curl` inteira antes de encostar no front

### Perguntas para checar se você entendeu

1. Por que `role` não pode estar no `#[Fillable]`?
2. Qual a diferença entre `401` e `403`? Qual middleware devolve cada um?
3. Por que o `plainTextToken` só aparece uma vez?
4. Por que login com e-mail inexistente e login com senha errada devolvem a mesma mensagem?
5. Por que limitar tentativas de login por IP não funciona nesta arquitetura?
6. Por que o token fica num cookie `httpOnly` em vez de no `localStorage`?

---

## O que ficou de fora (próximos passos)

- **Recuperação de senha** — a tabela `password_reset_tokens` já existe na migration inicial
- **Verificação de e-mail** — a coluna `email_verified_at` já existe; falta o link assinado e o middleware `verified`
- **Expiração de token** — hoje o token vale para sempre; dá para configurar em `config/sanctum.php` (`expiration`)
- **Abilities por token** — `createToken('web', ['produtos:criar'])` + `tokenCan()`, para tokens com poderes diferentes
- **Policies** — quando entrarem pedidos, a regra vira por registro

---

## Referência rápida dos arquivos

**Backend** (`apps/api/`)

| Arquivo                                       | Papel                                         |
| --------------------------------------------- | --------------------------------------------- |
| `app/Models/User.php`                         | trait, constantes de perfil, `isAdmin()`      |
| `app/Http/Controllers/Api/AuthController.php` | register, login, me, logout                   |
| `app/Http/Requests/Auth/RegisterRequest.php`  | validação do cadastro                         |
| `app/Http/Requests/Auth/LoginRequest.php`     | validação do login                            |
| `app/Http/Resources/UserResource.php`         | o que sai no JSON                             |
| `app/Providers/AppServiceProvider.php`        | Gate `manage-products` + rate limiter `login` |
| `routes/api.php`                              | público vs. protegido                         |
| `lang/pt_BR/`                                 | mensagens em português                        |
| `tests/Feature/AuthApiTest.php`               | testes de autenticação                        |

**Frontend** (`apps/web/`)

| Arquivo                       | Papel                                          |
| ----------------------------- | ---------------------------------------------- |
| `src/lib/session.ts`          | lê o cookie, resolve o usuário no servidor     |
| `src/lib/api.ts`              | cliente HTTP, manda o `Bearer`                 |
| `src/app/api/auth/*/route.ts` | conversam com o Laravel e gravam o cookie      |
| `src/components/UserMenu.tsx` | o ícone `LuUser` e o menu                      |
| `src/components/Header.tsx`   | Server Component que descobre quem está logado |
| `src/app/conta/page.tsx`      | página protegida com `redirect()` no servidor  |
