<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReorderRowsRequest;
use App\Http\Requests\StoreRowRequest;
use App\Http\Requests\UpdateRowRequest;
use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Services\ActivityService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class RowController extends Controller
{
    public function __construct(
        protected ActivityService $activity
    ) {}

    public function store(StoreRowRequest $request): RedirectResponse
    {
        $estimate = Estimate::findOrFail($request->estimate_id);

        $this->authorize('create', [EstimateRow::class, $estimate]);

        $maxOrder = $estimate->rows()->max('order') ?? -1;
        $row = $estimate->rows()->create(array_merge($request->validated(), ['order' => $maxOrder + 1]));

        $this->activity->logCreatedRow($row, $estimate);

        return back();
    }

    public function update(UpdateRowRequest $request, EstimateRow $row): RedirectResponse
    {
        $this->authorize('update', $row);

        $row->update($request->validated());

        $this->activity->logUpdatedRow($row);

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

        $cases = collect($request->ids)->map(fn ($id, $index) => 'WHEN id = '.(int) $id.' THEN '.$index)->implode(' ');
        EstimateRow::whereIn('id', $request->ids)->update(['order' => DB::raw("CASE {$cases} END")]);

        return back();
    }

    public function destroy(EstimateRow $row): RedirectResponse
    {
        $this->authorize('delete', $row);

        $this->activity->logDeletedRow($row);

        $row->delete();

        return back();
    }
}
