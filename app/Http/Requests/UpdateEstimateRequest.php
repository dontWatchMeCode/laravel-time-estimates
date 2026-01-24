<?php

namespace App\Http\Requests;

use App\Enums\EstimateStatus;
use App\Enums\EstimateType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEstimateRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'status' => ['sometimes', 'required', Rule::enum(EstimateStatus::class)],
            'estimate_type' => ['sometimes', 'required', Rule::enum(EstimateType::class)],
            'project_type_id' => ['sometimes', 'nullable', 'exists:project_types,id'],
            'is_blind' => ['sometimes', 'required', 'boolean'],
            'buffer_factor' => ['sometimes', 'required', 'numeric', 'min:1'],
            'hourly_rate' => ['sometimes', 'required', 'numeric', 'min:0'],
            'tags' => ['sometimes', 'array'],
            'tags.*' => ['integer', 'exists:tags,id'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'The project title is required.',
            'title.max' => 'The project title cannot exceed 255 characters.',
            'client_name.required' => 'The client name is required.',
            'status.Illuminate\Validation\Rules\Enum' => 'The status must be either draft or finalized.',
            'estimate_type.Illuminate\Validation\Rules\Enum' => 'The estimate type must be either rough or detailed.',
            'buffer_factor.min' => 'The buffer factor must be at least 1.',
            'hourly_rate.min' => 'The hourly rate cannot be negative.',
        ];
    }
}
