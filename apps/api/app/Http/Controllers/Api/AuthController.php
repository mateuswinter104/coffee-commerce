<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Cria a conta e já devolve um token, para a pessoa entrar direto.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        // Não chamamos Hash::make aqui: o cast 'password' => 'hashed' no Model
        // já criptografa a senha sozinho ao salvar.
        $user = User::query()->create($request->validated());

        return response()->json([
            'user' => UserResource::make($user),
            'token' => $user->createToken('web')->plainTextToken,
        ], 201);
    }

    /**
     * Confere as credenciais e emite um novo token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::query()
            ->where('email', $request->validated('email'))
            ->first();

        // Uma mensagem só para "e-mail não existe" e "senha errada" é proposital:
        // se respondêssemos coisas diferentes, daria para descobrir quais e-mails
        // estão cadastrados só testando o formulário.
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

    /**
     * Quem sou eu? Só responde porque o middleware auth:sanctum resolveu o Bearer.
     */
    public function me(Request $request): UserResource
    {
        return UserResource::make($request->user());
    }

    /**
     * Sair de verdade = apagar a linha do token no banco.
     * Sem isso, o token continuaria valendo para sempre.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(null, 204);
    }
}
