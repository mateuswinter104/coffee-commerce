<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Mesma regra do StoreProductRequest: só admin edita produto.
        return $this->user()?->can('manage-products') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'category_id' => ['sometimes', 'exists:categories,id'],
            'name' => ['sometimes', 'string', 'max:120'],
            'slug' => [
                'sometimes',
                'string',
                'max:140',
                Rule::unique('products', 'slug')->ignore($product),
            ],
            'origin' => ['sometimes', 'nullable', 'string', 'max:120'],
            'roast' => ['sometimes', Rule::in(['light', 'medium', 'dark'])],
            'process' => ['sometimes', 'nullable', 'string', 'max:80'],
            'tasting_notes' => ['sometimes', 'nullable', 'string', 'max:255'],
            'price_cents' => ['sometimes', 'integer', 'min:1'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'featured' => ['sometimes', 'boolean'],
            'description' => ['sometimes', 'nullable', 'string'],
        ];
    }
}
