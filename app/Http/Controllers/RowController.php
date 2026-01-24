<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReorderRowsRequest;
use App\Http\Requests\StoreRowRequest;
use App\Http\Requests\UpdateRowRequest;
use App\Models\Activity;
use App\Models\Estimate;
use App\Models\EstimateRow;
use Illuminate\Http\RedirectResponse;

class RowController extends Controller
{
    public function store(StoreRowRequest $request): RedirectResponse
    {
        $estimate = Estimate::findOrFail($request->estimate_id);

        $this->authorize('create', [EstimateRow::class, $estimate]);

        $row = $estimate->rows()->create($request->validated());

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'created_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
            'metadata' => [
                'estimate_id' => $estimate->id,
                'estimate_title' => $estimate->title,
                'row_title' => $row->title,
            ],
        ]);

        return back();
    }

    public function update(UpdateRowRequest $request, EstimateRow $row): RedirectResponse
    {
        $this->authorize('update', $row);

        $row->update($request->validated());

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'updated_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
            'metadata' => [
                'estimate_id' => $row->estimate_id,
                'estimate_title' => $row->estimate->title,
                'row_title' => $row->title,
            ],
        ]);

        return back();
    }

    public function reorder(ReorderRowsRequest $request): RedirectResponse
    {
        $estimate = Estimate::findOrFail($request->estimate_id);

        $this->authorize('create', [EstimateRow::class, $estimate]);

        $estimateRowIds = $estimate->rows()->pluck('id')->sort()->values()->toArray();
        $requestedIds = collect($request->ids)->sort()->values()->toArray();

        if ($estimateRowIds !== $requestedIds) {
            abort(422, 'Row IDs must match exactly the rows belonging to this estimate.');
        }

        foreach ($request->ids as $index => $id) {
            $estimate->rows()->where('id', $id)->update(['order' => $index]);
        }

        return back();
    }

    public function destroy(EstimateRow $row): RedirectResponse
    {
        $this->authorize('delete', $row);

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'deleted_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
            'metadata' => [
                'estimate_id' => $row->estimate_id,
                'row_title' => $row->title,
            ],
        ]);

        $row->delete();

        return back();
    }
}
