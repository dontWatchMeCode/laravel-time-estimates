<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEstimateRequest;
use App\Http\Requests\UpdateEstimateRequest;
use App\Models\Estimate;
use App\Models\ProjectType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EstimateController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Estimate::with(['user', 'projectType', 'tags']);

        if ($request->filled('tag_id')) {
            $query->whereHas('tags', fn ($q) => $q->where('tags.id', $request->input('tag_id')));
        }

        if ($request->filled('project_type_id')) {
            $query->where('project_type_id', $request->input('project_type_id'));
        }

        return Inertia::render('Estimates/Index', [
            'estimates' => $query->latest()->get(),
            'projectTypes' => ProjectType::orderBy('name')->get(),
            'tags' => \App\Models\Tag::orderBy('name')->get(),
            'isAdmin' => auth()->user()->isAdminOrManager(),
            'filters' => [
                'tag_id' => $request->input('tag_id'),
                'project_type_id' => $request->input('project_type_id'),
            ],
        ]);
    }

    public function archived(): Response
    {
        if (! auth()->user()->isAdminOrManager()) {
            abort(403);
        }

        return Inertia::render('Estimates/Archived', [
            'estimates' => Estimate::onlyTrashed()->with('user')->latest()->get(),
        ]);
    }

    public function restore(int $id): RedirectResponse
    {
        if (! auth()->user()->isAdminOrManager()) {
            abort(403);
        }

        Estimate::withTrashed()->findOrFail($id)->restore();

        return back();
    }

    public function store(StoreEstimateRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $estimate = $request->user()->estimates()->create([
            ...$validated,
            'status' => 'draft',
            'estimate_type' => $validated['estimate_type'] ?? 'detailed',
            'buffer_factor' => config('estimates.default_buffer'),
            'hourly_rate' => config('estimates.default_hourly_rate'),
        ]);

        return redirect()->route('estimates.show', $estimate);
    }

    public function show(Estimate $estimate): Response
    {
        return Inertia::render('Estimates/Show', [
            'estimate' => $this->loadEstimateData($estimate),
            'projectTypes' => ProjectType::orderBy('name')->get(),
            'tags' => \App\Models\Tag::withCount('estimates')->orderBy('name')->get(),
            'isAdmin' => auth()->user()->isAdminOrManager(),
        ]);
    }

    public function apiShow(Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        return response()->json([
            'estimate' => $this->loadEstimateData($estimate),
        ]);
    }

    protected function loadEstimateData(Estimate $estimate): Estimate
    {
        $estimate->load([
            'user',
            'projectType',
            'tags',
            'parent' => fn ($query) => $query->withoutTrashed(),
            'children' => fn ($query) => $query->withoutTrashed(),
            'rows' => fn ($query) => $query->orderBy('order'),
            'rows.inputs.user',
        ]);

        if ($estimate->is_blind && $estimate->status === 'draft' && ! auth()->user()->isAdminOrManager()) {
            $estimate->rows->each(function ($row) {
                $row->inputs->each(function ($input) {
                    if ($input->user_id !== auth()->id()) {
                        $input->makeHidden(['hours', 'hours_from', 'hours_to', 'confidence', 'unit', 'is_range']);
                        // We set them to null or empty to be sure, although makeHidden should be enough for serialization
                        $input->hours = null;
                        $input->hours_from = null;
                        $input->hours_to = null;
                        $input->confidence = 0;
                    }
                });
            });
        }

        return $estimate;
    }

    public function update(UpdateEstimateRequest $request, Estimate $estimate): RedirectResponse
    {
        $user = auth()->user();
        $isAM = $user->isAdminOrManager();

        if ($estimate->status === 'finalized' && ! $isAM) {
            abort(403, 'Only admins and managers can modify finalized estimates.');
        }

        // Only owner or Admin/Manager can update general details
        if ($estimate->user_id !== $user->id && ! $isAM) {
            abort(403);
        }

        $validated = $request->validated();

        // Restrict sensitive settings to Admin/Manager
        if (! $isAM) {
            unset($validated['hourly_rate'], $validated['buffer_factor'], $validated['is_blind'], $validated['status']);
        }

        // Double check status change permission
        if ($request->has('status') && ! $isAM) {
            abort(403, 'Only admins and managers can change estimate status.');
        }

        $estimate->update($validated);

        if (array_key_exists('tags', $validated)) {
            $estimate->tags()->sync($validated['tags']);

            $this->cleanupUnusedTags();
        }

        return back();
    }

    protected function cleanupUnusedTags(): void
    {
        \App\Models\Tag::whereDoesntHave('estimates')->delete();
    }

    public function destroy(Estimate $estimate): RedirectResponse
    {
        if ($estimate->status === 'finalized' && ! auth()->user()->isAdminOrManager()) {
            abort(403, 'Only admins and managers can delete finalized estimates.');
        }

        if ($estimate->user_id !== auth()->id() && ! auth()->user()->isAdminOrManager()) {
            abort(403);
        }

        $estimate->delete();

        $this->cleanupUnusedTags();

        return redirect()->route('estimates.index');
    }

    public function duplicate(Estimate $estimate): RedirectResponse
    {
        if (! $estimate->isRough()) {
            abort(400, 'Only rough estimates can be converted to detailed estimates.');
        }

        $newEstimate = $estimate->replicate(['status', 'deleted_at']);
        $newEstimate->status = 'draft';
        $newEstimate->estimate_type = 'detailed';
        $newEstimate->parent_estimate_id = $estimate->id;
        $newEstimate->title = $estimate->title.' (Detail)';
        $newEstimate->user_id = auth()->id();
        $newEstimate->save();

        // Copy all rows
        foreach ($estimate->rows as $row) {
            $newRow = $row->replicate();
            $newRow->estimate_id = $newEstimate->id;
            $newRow->save();

            // Copy all inputs for this row
            foreach ($row->inputs as $input) {
                $newInput = $input->replicate();
                $newInput->estimate_row_id = $newRow->id;
                $newInput->save();
            }
        }

        // Copy tags
        $newEstimate->tags()->sync($estimate->tags->pluck('id'));

        return redirect()->route('estimates.show', $newEstimate);
    }
}
