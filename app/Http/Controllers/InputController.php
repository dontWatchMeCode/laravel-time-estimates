<?php

namespace App\Http\Controllers;

use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Http\Requests\StoreInputRequest;
use Illuminate\Http\RedirectResponse;

class InputController extends Controller
{
    public function store(StoreInputRequest $request): RedirectResponse
    {
        $row = EstimateRow::findOrFail($request->estimate_row_id);

        if ($row->estimate->status === 'finalized') {
            abort(403, 'Cannot add inputs to a finalized estimate.');
        }

        EstimateInput::updateOrCreate(
            ['estimate_row_id' => $row->id, 'user_id' => $request->user()->id],
            $request->validated()
        );

        return back();
    }

    public function destroy(EstimateRow $row): RedirectResponse
    {
        if ($row->estimate->status === 'finalized') {
            abort(403, 'Cannot remove inputs from a finalized estimate.');
        }

        EstimateInput::where('estimate_row_id', $row->id)
            ->where('user_id', auth()->id())
            ->delete();

        return back();
    }
}
