<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEstimateRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'client_name' => ['required', 'string', 'max:255'],
            'estimate_type' => ['sometimes', 'string', 'in:rough,detailed'],
            'project_type_id' => ['nullable', 'exists:project_types,id'],
        ];
    }
}
