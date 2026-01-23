<?php

namespace App\Http\Requests;

use App\Models\EstimateRow;
use Illuminate\Foundation\Http\FormRequest;

class StoreInputRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * All authenticated users can contribute to draft estimates (collaborative estimation).
     * Only finalized estimates are protected from new inputs.
     */
    public function authorize(): bool
    {
        $rowId = $this->input('estimate_row_id');
        if (! $rowId) {
            return false;
        }

        $row = EstimateRow::find($rowId);
        if (! $row) {
            return false;
        }

        return $row->estimate->status !== 'finalized';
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
            'hours' => ['nullable', 'numeric', 'min:0'],
            'hours_from' => ['required', 'numeric', 'min:0'],
            'hours_to' => ['required_if:is_range,true', 'nullable', 'numeric', 'min:0', 'gte:hours_from'],
            'unit' => ['required', 'string', 'in:hour,day'],
            'is_range' => ['required', 'boolean'],
            'confidence' => ['required', 'integer', 'min:1', 'max:5'],
        ];
    }
}
