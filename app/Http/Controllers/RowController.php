<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReorderRowsRequest;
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

        $this->authorize('create', [EstimateRow::class, $estimate]);

        $estimate->rows()->create($request->validated());

        return back();
    }

    public function update(UpdateRowRequest $request, EstimateRow $row): RedirectResponse
    {
        $this->authorize('update', $row);

        $row->update($request->validated());

        return back();
    }

    public function reorder(ReorderRowsRequest $request): RedirectResponse
    {
        $estimate = Estimate::findOrFail($request->estimate_id);

        $this->authorize('create', [EstimateRow::class, $estimate]);

        $estimateRowIds = $estimate->rows()->pluck('id')->toArray();
        $requestedIds = $request->ids;

        if (array_diff($requestedIds, $estimateRowIds) !== [] || array_diff($estimateRowIds, $requestedIds) !== []) {
            abort(422, 'Row IDs must match exactly the rows belonging to this estimate.');
        }

        foreach ($requestedIds as $index => $id) {
            $estimate->rows()->where('id', $id)->update(['order' => $index]);
        }

        return back();
    }

    public function destroy(EstimateRow $row): RedirectResponse
    {
        $this->authorize('delete', $row);

        $row->delete();

        return back();
    }
}
