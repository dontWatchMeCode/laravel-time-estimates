<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstimateResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = auth()->user();
        $isAdmin = $user && $user->isAdminOrManager();

        $data = [
            'id' => $this->id,
            'title' => $this->title,
            'client_name' => $this->client_name,
            'status' => $this->status,
            'estimate_type' => $this->estimate_type,
            'is_blind' => $this->is_blind,
            'total_hours' => $this->when($this->relationLoaded('rows'), fn () => $this->total_hours),
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
            ]),
            'project_type' => $this->whenLoaded('projectType', fn () => [
                'id' => $this->projectType->id,
                'name' => $this->projectType->name,
            ]),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->map(fn ($tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
            ])),
            'parent' => $this->whenLoaded('parent', fn () => $this->parent ? [
                'id' => $this->parent->id,
                'title' => $this->parent->title,
            ] : null),
            'children' => $this->whenLoaded('children', fn () => $this->children->map(fn ($child) => [
                'id' => $child->id,
                'title' => $child->title,
            ])),
            'assignedUsers' => $this->whenLoaded('assignedUsers', fn () => $this->assignedUsers->map(fn ($user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'pivot' => [
                    'role' => $user->pivot->role,
                    'assigned_at' => $user->pivot->assigned_at,
                    'assigned_by' => $user->pivot->assigned_by,
                ],
            ])),
            'rows' => $this->whenLoaded('rows', fn () => EstimateRowResource::collectionWithEstimate($this->rows, $this->resource)),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];

        if ($isAdmin) {
            $data['buffer_factor'] = $this->buffer_factor;
            $data['hourly_rate'] = $this->hourly_rate;
        }

        return $data;
    }
}
