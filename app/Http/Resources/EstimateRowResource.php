<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstimateRowResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'estimate_id' => $this->estimate_id,
            'title' => $this->title,
            'description' => $this->description,
            'order' => $this->order,
            'inputs' => EstimateInputResource::collection($this->whenLoaded('inputs')),
        ];
    }
}
