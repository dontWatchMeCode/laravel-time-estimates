<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstimateInputResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = auth()->user();
        $isAdmin = $user && $user->isAdminOrManager();
        $isOwnInput = $user && $this->user_id === $user->id;

        $data = [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'is_range' => $this->is_range,
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),

        ];

        if ($isAdmin || $isOwnInput) {
            $data['confidence'] = $this->confidence;
            $data['hours'] = $this->hours;
            $data['hours_from'] = $this->hours_from;
            $data['hours_to'] = $this->hours_to;
            $data['unit'] = $this->unit;
        }

        return $data;
    }
}
