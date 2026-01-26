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
        $user = $request->user();

        if (! $user->canInputOnEstimate($row->estimate)) {
            abort(403, 'You do not have permission to input values on this estimate.');
        }

        $validated = $request->validated();

        $validated['hours'] = EstimateInput::calculateNormalizedHours($validated);

        EstimateInput::updateOrCreate(
            ['estimate_row_id' => $row->id, 'user_id' => $user->id],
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
