<?php

namespace App\Http\Resources;

use App\Enums\EstimateStatus;
use App\Models\Estimate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstimateInputResource extends JsonResource
{
    protected ?Estimate $estimate = null;

    public function __construct($resource, ?Estimate $estimate = null)
    {
        parent::__construct($resource);
        $this->estimate = $estimate;
    }

    public function toArray(Request $request): array
    {
        $user = auth()->user();
        $isAdmin = $user && $user->isAdminOrManager();
        $isOwnInput = $user && $this->user_id === $user->id;

        // Determine if this is a blind estimate in draft status
        $estimate = $this->estimate ?? $this->row?->estimate;
        $isBlindDraft = $estimate
            && $estimate->is_blind
            && $estimate->status === EstimateStatus::Draft;

        // Show hours data if: admin/manager, own input, or not a blind draft
        $canViewHours = $isAdmin || $isOwnInput || ! $isBlindDraft;

        $data = [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'is_range' => $this->is_range,
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),
        ];

        if ($canViewHours) {
            $data['confidence'] = $this->confidence;
            $data['hours'] = $this->hours;
            $data['hours_from'] = $this->hours_from;
            $data['hours_to'] = $this->hours_to;
            $data['unit'] = $this->unit;
        }

        return $data;
    }

    /**
     * Create a collection with estimate context.
     */
    public static function collectionWithEstimate($resource, Estimate $estimate): array
    {
        return $resource->map(fn ($item) => (new static($item, $estimate))->toArray(request()))->all();
    }
}
