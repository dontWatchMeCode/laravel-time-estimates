<?php

namespace App\Http\Controllers;

use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Http\Requests\StoreRowRequest;
use App\Http\Requests\UpdateRowRequest;
use Illuminate\Http\RedirectResponse;

class RowController extends Controller
{
    public function store(StoreRowRequest $request): RedirectResponse
    {
        $estimate = Estimate::findOrFail($request->estimate_id);

        if ($estimate->status === 'finalized') {
            abort(403, 'Cannot add rows to a finalized estimate.');
        }

        $estimate->rows()->create($request->validated());

        return back();
    }

    public function update(UpdateRowRequest $request, EstimateRow $row): RedirectResponse
    {
        if ($row->estimate->status === 'finalized') {
            abort(403, 'Cannot update rows of a finalized estimate.');
        }

        $row->update($request->validated());

        return back();
    }

    public function reorder(\Illuminate\Http\Request $request): RedirectResponse
    {
        $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['required', 'exists:estimate_rows,id'],
        ]);

        foreach ($request->ids as $index => $id) {
            EstimateRow::where('id', $id)->update(['order' => $index]);
        }

        return back();
    }
}
