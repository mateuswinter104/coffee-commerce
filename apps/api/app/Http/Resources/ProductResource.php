<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'origin' => $this->origin,
            'roast' => $this->roast,
            'process' => $this->process,
            'tasting_notes' => $this->tasting_notes,
            'price_cents' => $this->price_cents,
            'price' => $this->price_cents / 100,
            'stock' => $this->stock,
            'featured' => $this->featured,
            'description' => $this->description,
            'category' => CategoryResource::make($this->whenLoaded('category')),
        ];
    }
}
