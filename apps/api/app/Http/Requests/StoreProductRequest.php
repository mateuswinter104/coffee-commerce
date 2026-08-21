<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Sem autenticação ainda: qualquer um pode criar.
        // Depois isso vira "somente admin".
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:140', 'unique:products,slug'],
            'origin' => ['nullable', 'string', 'max:120'],
            'roast' => ['required', Rule::in(['light', 'medium', 'dark'])],
            'process' => ['nullable', 'string', 'max:80'],
            'tasting_notes' => ['nullable', 'string', 'max:255'],
            'price_cents' => ['required', 'integer', 'min:1'],
            'stock' => ['required', 'integer', 'min:0'],
            'featured' => ['sometimes', 'boolean'],
            'description' => ['nullable', 'string'],
        ];
    }
}
