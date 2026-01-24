<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReorderRowsRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'estimate_id' => ['required', 'exists:estimates,id'],
            'ids' => ['required', 'array'],
            'ids.*' => ['required', 'integer'],
        ];
    }
}
