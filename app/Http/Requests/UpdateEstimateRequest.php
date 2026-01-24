<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEstimateRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'status' => ['sometimes', 'required', 'string', 'in:draft,finalized'],
            'estimate_type' => ['sometimes', 'required', 'string', 'in:rough,detailed'],
            'project_type_id' => ['sometimes', 'nullable', 'exists:project_types,id'],
            'is_blind' => ['sometimes', 'required', 'boolean'],
            'buffer_factor' => ['sometimes', 'required', 'numeric', 'min:1'],
            'hourly_rate' => ['sometimes', 'required', 'numeric', 'min:0'],
            'tags' => ['sometimes', 'array'],
            'tags.*' => ['integer', 'exists:tags,id'],
        ];
    }
}
