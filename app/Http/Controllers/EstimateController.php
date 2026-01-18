<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEstimateRequest;
use App\Http\Requests\UpdateEstimateRequest;
use App\Models\Estimate;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EstimateController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Estimates/Index', [
            'estimates' => Estimate::with('user')->latest()->get(),
            'isAdmin' => auth()->user()->isAdminOrManager(),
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
        $estimate = $request->user()->estimates()->create([
            ...$request->validated(),
            'status' => 'draft',
            'buffer_factor' => config('estimates.default_buffer'),
            'hourly_rate' => config('estimates.default_hourly_rate'),
        ]);

        return redirect()->route('estimates.show', $estimate);
    }

    public function show(Estimate $estimate): Response
    {
        return Inertia::render('Estimates/Show', [
            'estimate' => $this->loadEstimateData($estimate),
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
        $estimate->load(['user', 'rows' => fn ($query) => $query->orderBy('order'), 'rows.inputs.user']);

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

        return back();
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

        return redirect()->route('estimates.index');
    }
}
