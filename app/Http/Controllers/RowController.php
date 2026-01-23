<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRowRequest;
use App\Http\Requests\UpdateRowRequest;
use App\Models\Estimate;
use App\Models\EstimateRow;
use Illuminate\Http\RedirectResponse;

class RowController extends Controller
{
    public function store(StoreRowRequest $request): RedirectResponse
    {
        $estimate = Estimate::findOrFail($request->estimate_id);

        if ($estimate->status === 'finalized') {
            abort(403, 'Cannot add rows to a finalized estimate.');
        }

        if ($estimate->user_id !== auth()->id() && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Unauthorized to add tasks to this estimate.');
        }

        $estimate->rows()->create($request->validated());

        return back();
    }

    public function update(UpdateRowRequest $request, EstimateRow $row): RedirectResponse
    {
        if ($row->estimate->status === 'finalized') {
            abort(403, 'Cannot update rows of a finalized estimate.');
        }

        if ($row->estimate->user_id !== auth()->id() && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Unauthorized to update tasks in this estimate.');
        }

        $row->update($request->validated());

        return back();
    }

    public function reorder(\Illuminate\Http\Request $request): RedirectResponse
    {
        $request->validate([
            'estimate_id' => ['required', 'exists:estimates,id'],
            'ids' => ['required', 'array'],
            'ids.*' => ['required', 'integer'],
        ]);

        $estimate = Estimate::findOrFail($request->estimate_id);

        // Verify all row IDs belong to this estimate
        $estimateRowIds = $estimate->rows()->pluck('id')->toArray();
        $requestedIds = $request->ids;

        if (array_diff($requestedIds, $estimateRowIds) !== [] || array_diff($estimateRowIds, $requestedIds) !== []) {
            abort(422, 'Row IDs must match exactly the rows belonging to this estimate.');
        }

        if ($estimate->status === 'finalized' && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Cannot reorder rows of a finalized estimate.');
        }

        if ($estimate->user_id !== auth()->id() && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Unauthorized to reorder tasks in this estimate.');
        }

        foreach ($requestedIds as $index => $id) {
            $estimate->rows()->where('id', $id)->update(['order' => $index]);
        }

        return back();
    }

    public function destroy(EstimateRow $row): RedirectResponse
    {
        if ($row->estimate->status === 'finalized' && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Cannot delete rows of a finalized estimate.');
        }

        if ($row->estimate->user_id !== auth()->id() && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Unauthorized to delete tasks from this estimate.');
        }

        $row->delete();

        return back();
    }
}
