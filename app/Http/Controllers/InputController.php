<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInputRequest;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use Illuminate\Http\RedirectResponse;

class InputController extends Controller
{
    public function store(StoreInputRequest $request): RedirectResponse
    {
        $row = EstimateRow::findOrFail($request->estimate_row_id);

        if ($row->estimate->status === 'finalized') {
            abort(403, 'Cannot add inputs to a finalized estimate.');
        }

        $validated = $request->validated();
        
        // Calculate normalized hours for aggregate calculations
        $from = $validated['hours_from'] ?? $validated['hours'] ?? 0;
        $to = $validated['is_range'] ? ($validated['hours_to'] ?? $from) : $from;
        
        $meanInUnit = ($from + $to) / 2;
        $normalizedHours = $validated['unit'] === 'day' ? $meanInUnit * 8 : $meanInUnit;

        $validated['hours'] = $normalizedHours;

        EstimateInput::updateOrCreate(
            ['estimate_row_id' => $row->id, 'user_id' => $request->user()->id],
            $validated
        );

        return back();
    }

    public function destroy(EstimateRow $estimateRow): \Illuminate\Http\JsonResponse|\Illuminate\Http\RedirectResponse
    {
        if ($estimateRow->estimate->status === 'finalized') {
            abort(403, 'Cannot remove inputs from a finalized estimate.');
        }

        EstimateInput::where('estimate_row_id', $estimateRow->id)
            ->where('user_id', auth()->id())
            ->delete();

        if (request()->wantsJson()) {
            return response()->json(['success' => true]);
        }

        return back();
    }
}
