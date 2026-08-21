<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registers_a_new_user_and_returns_a_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Mateus',
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
            'password_confirmation' => 'senha-secreta-123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.email', 'mateus@coffee.test')
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonStructure(['user' => ['id', 'name', 'email', 'role'], 'token']);

        $this->assertDatabaseHas('users', ['email' => 'mateus@coffee.test']);
    }

    public function test_register_stores_the_password_hashed(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Mateus',
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
            'password_confirmation' => 'senha-secreta-123',
        ])->assertCreated();

        $user = User::query()->where('email', 'mateus@coffee.test')->firstOrFail();

        $this->assertNotSame('senha-secreta-123', $user->password);
        $this->assertTrue(Hash::check('senha-secreta-123', $user->password));
    }

    public function test_register_cannot_promote_itself_to_admin(): void
    {
        // "role" não está no #[Fillable] do Model, então esse campo é ignorado.
        $this->postJson('/api/auth/register', [
            'name' => 'Espertinho',
            'email' => 'espertinho@coffee.test',
            'password' => 'senha-secreta-123',
            'password_confirmation' => 'senha-secreta-123',
            'role' => 'admin',
        ])->assertCreated()
            ->assertJsonPath('user.role', 'customer');

        $this->assertDatabaseHas('users', [
            'email' => 'espertinho@coffee.test',
            'role' => 'customer',
        ]);
    }

    public function test_register_rejects_duplicated_email(): void
    {
        User::factory()->create(['email' => 'mateus@coffee.test']);

        $this->postJson('/api/auth/register', [
            'name' => 'Outro Mateus',
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
            'password_confirmation' => 'senha-secreta-123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_register_rejects_unconfirmed_password(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Mateus',
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
            'password_confirmation' => 'outra-coisa',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('password');
    }

    public function test_validation_messages_are_human_readable_in_portuguese(): void
    {
        // Guarda contra a regressão de locale: sem lang/pt_BR o Laravel devolvia
        // a chave crua ("validation.min.string") direto no formulário.
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Ana',
            'email' => 'nao-e-email',
            'password' => '123',
            'password_confirmation' => '123',
        ])->assertUnprocessable();

        $messages = collect($response->json('errors'))->flatten();

        $this->assertNotEmpty($messages);

        foreach ($messages as $message) {
            $this->assertStringNotContainsString(
                'validation.',
                $message,
                "A mensagem \"{$message}\" veio como chave de tradução, não como texto.",
            );
        }

        $response->assertJsonPath('errors.password.0', 'O campo senha deve ter no mínimo 8 caracteres.');
        $response->assertJsonPath('errors.email.0', 'O campo e-mail deve conter um e-mail válido.');
    }

    public function test_logs_in_with_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
        ])->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonStructure(['user' => ['id', 'name', 'email', 'role'], 'token']);

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_login_rejects_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'mateus@coffee.test',
            'password' => 'chute-errado',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_rejects_unknown_email_with_the_same_message(): void
    {
        // Mesma resposta de "senha errada": não entrega quais e-mails existem.
        $this->postJson('/api/auth/login', [
            'email' => 'ninguem@coffee.test',
            'password' => 'senha-secreta-123',
        ])->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'Credenciais inválidas.');
    }

    public function test_login_throttles_after_too_many_attempts(): void
    {
        User::factory()->create(['email' => 'alvo@coffee.test']);

        // 6 tentativas passam pela validação e falham nas credenciais...
        for ($i = 0; $i < 6; $i++) {
            $this->postJson('/api/auth/login', [
                'email' => 'alvo@coffee.test',
                'password' => 'chute-errado',
            ])->assertUnprocessable();
        }

        // ...a 7ª é barrada pelo rate limiter.
        $this->postJson('/api/auth/login', [
            'email' => 'alvo@coffee.test',
            'password' => 'chute-errado',
        ])->assertStatus(429);
    }

    public function test_throttling_one_account_does_not_lock_the_others(): void
    {
        User::factory()->create(['email' => 'alvo@coffee.test']);
        User::factory()->create([
            'email' => 'inocente@coffee.test',
            'password' => 'senha-secreta-123',
        ]);

        for ($i = 0; $i < 7; $i++) {
            $this->postJson('/api/auth/login', [
                'email' => 'alvo@coffee.test',
                'password' => 'chute-errado',
            ]);
        }

        // Como o limiter conta por e-mail, quem não errou nada continua entrando.
        // Se contasse por IP, este login viria 429 — a loja inteira travada.
        $this->postJson('/api/auth/login', [
            'email' => 'inocente@coffee.test',
            'password' => 'senha-secreta-123',
        ])->assertOk();
    }

    public function test_me_requires_a_token(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_me_returns_the_authenticated_user(): void
    {
        $user = User::factory()->admin()->create(['name' => 'Mateus']);

        Sanctum::actingAs($user);

        $this->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.name', 'Mateus')
            ->assertJsonPath('data.role', 'admin');
    }

    public function test_me_never_leaks_the_password(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $response = $this->getJson('/api/auth/me')->assertOk();

        $this->assertArrayNotHasKey('password', $response->json('data'));
    }

    public function test_logout_deletes_only_the_current_token(): void
    {
        $user = User::factory()->create([
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
        ]);

        // Dois logins = dois tokens (ex.: celular e notebook).
        $celular = $user->createToken('celular')->plainTextToken;
        $notebook = $user->createToken('notebook')->plainTextToken;

        $this->assertDatabaseCount('personal_access_tokens', 2);

        $this->withHeader('Authorization', "Bearer {$celular}")
            ->postJson('/api/auth/logout')
            ->assertNoContent();

        // Só o token do celular morreu; o do notebook continua valendo.
        $this->assertDatabaseCount('personal_access_tokens', 1);

        // Detalhe de teste, não de produção: dentro de um mesmo método de teste
        // a aplicação é reaproveitada entre requests, e o guard guarda em cache
        // o usuário que já resolveu. Em produção cada request sobe do zero.
        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', "Bearer {$celular}")
            ->getJson('/api/auth/me')
            ->assertUnauthorized();

        $this->withHeader('Authorization', "Bearer {$notebook}")
            ->getJson('/api/auth/me')
            ->assertOk();
    }

    public function test_full_flow_login_then_use_the_returned_token(): void
    {
        User::factory()->create([
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
        ]);

        $token = $this->postJson('/api/auth/login', [
            'email' => 'mateus@coffee.test',
            'password' => 'senha-secreta-123',
        ])->assertOk()->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'mateus@coffee.test');
    }
}
