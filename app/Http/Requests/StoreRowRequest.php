<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRowRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'estimate_id' => ['required', 'exists:estimates,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ];
    }
}
