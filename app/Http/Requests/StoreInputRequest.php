<?php

namespace App\Http\Requests;

use App\Enums\EstimateStatus;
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
        $row = EstimateRow::find($this->input('estimate_row_id'));

        return $row && $row->estimate->status === EstimateStatus::Draft;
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

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'estimate_row_id.required' => 'A task must be selected.',
            'estimate_row_id.exists' => 'The selected task does not exist.',
            'hours_from.required' => 'Please enter an estimate.',
            'hours_from.numeric' => 'The estimate must be a number.',
            'hours_from.min' => 'The estimate cannot be negative.',
            'hours_to.required_if' => 'Please enter a maximum estimate for ranges.',
            'hours_to.gte' => 'The maximum must be greater than or equal to the minimum.',
            'unit.required' => 'Please select a unit (hours or days).',
            'unit.in' => 'The unit must be either hours or days.',
            'confidence.required' => 'Please select a confidence level.',
            'confidence.min' => 'Confidence must be between 1 and 5.',
            'confidence.max' => 'Confidence must be between 1 and 5.',
        ];
    }
}
