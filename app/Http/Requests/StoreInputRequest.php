<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInputRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'estimate_row_id' => ['required', 'exists:estimate_rows,id'],
            'hours' => ['required', 'numeric', 'min:0'],
            'confidence' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }
}
