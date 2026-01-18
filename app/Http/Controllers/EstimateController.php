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
            'estimate' => $estimate->load(['user', 'rows' => fn ($query) => $query->orderBy('order'), 'rows.inputs.user']),
            'isAdmin' => auth()->user()->isAdminOrManager(),
        ]);
    }

    public function apiShow(Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        return response()->json([
            'estimate' => $estimate->load(['user', 'rows' => fn ($query) => $query->orderBy('order'), 'rows.inputs.user']),
        ]);
    }

    public function update(UpdateEstimateRequest $request, Estimate $estimate): RedirectResponse
    {
        if ($estimate->status === 'finalized' && ! $request->user()->isAdminOrManager()) {
            abort(403, 'Only admins and managers can modify finalized estimates.');
        }

        // Allow admins and managers to change status (including undoing finalized)
        if ($request->has('status') && ! $request->user()->isAdminOrManager()) {
            abort(403, 'Only admins and managers can change estimate status.');
        }

        $estimate->update($request->validated());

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
