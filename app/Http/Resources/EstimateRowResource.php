<?php

namespace App\Http\Resources;

use App\Models\Estimate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstimateRowResource extends JsonResource
{
    protected ?Estimate $estimate = null;

    public function __construct($resource, ?Estimate $estimate = null)
    {
        parent::__construct($resource);
        $this->estimate = $estimate;
    }

    public function toArray(Request $request): array
    {
        $estimate = $this->estimate ?? $this->resource->estimate;

        return [
            'id' => $this->id,
            'estimate_id' => $this->estimate_id,
            'title' => $this->title,
            'description' => $this->description,
            'order' => $this->order,
            'inputs' => $this->whenLoaded('inputs', fn () => EstimateInputResource::collectionWithEstimate($this->inputs, $estimate)),
        ];
    }

    /**
     * Create a collection with estimate context.
     */
    public static function collectionWithEstimate($resource, Estimate $estimate): array
    {
        return $resource->map(fn ($item) => (new static($item, $estimate))->toArray(request()))->all();
    }
}
