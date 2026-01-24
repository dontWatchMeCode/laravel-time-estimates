<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEstimateRequest;
use App\Http\Requests\UpdateEstimateRequest;
use App\Http\Resources\EstimateResource;
use App\Models\Activity;
use App\Models\Estimate;
use App\Models\ProjectType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EstimateController extends Controller
{
    protected function isAdminOrManager(): bool
    {
        return auth()->user()->isAdminOrManager();
    }

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Estimate::class);

        $query = Estimate::with(['user', 'projectType', 'tags', 'assignedUsers']);

        if ($request->filled('tag_id')) {
            $query->whereHas('tags', fn ($q) => $q->where('tags.id', $request->input('tag_id')));
        }

        if ($request->filled('project_type_id')) {
            $query->where('project_type_id', $request->input('project_type_id'));
        }

        if ($request->filled('assigned_to_me') && $request->input('assigned_to_me') === 'true') {
            $query->whereHas('assignedUsers', fn ($q) => $q->where('users.id', auth()->id()));
        }

        return Inertia::render('Estimates/Index', [
            'estimates' => $query->latest()->get(),
            'projectTypes' => ProjectType::orderBy('name')->get(),
            'tags' => \App\Models\Tag::orderBy('name')->get(),
            'isAdmin' => $this->isAdminOrManager(),
            'filters' => [
                'tag_id' => $request->input('tag_id'),
                'project_type_id' => $request->input('project_type_id'),
                'assigned_to_me' => $request->input('assigned_to_me'),
            ],
        ]);
    }

    public function archived(): Response
    {
        $this->authorize('viewArchived', Estimate::class);

        return Inertia::render('Estimates/Archived', [
            'estimates' => Estimate::onlyTrashed()->with('user')->latest()->get(),
        ]);
    }

    public function restore(int $id): RedirectResponse
    {
        $estimate = Estimate::withTrashed()->findOrFail($id);
        $this->authorize('restore', $estimate);

        $estimate->restore();

        return back();
    }

    public function store(StoreEstimateRequest $request): RedirectResponse
    {
        $this->authorize('create', Estimate::class);

        $validated = $request->validated();

        $estimate = $request->user()->estimates()->create([
            ...$validated,
            'status' => 'draft',
            'estimate_type' => $validated['estimate_type'] ?? 'detailed',
            'buffer_factor' => config('estimates.default_buffer'),
            'hourly_rate' => config('estimates.default_hourly_rate'),
        ]);

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'created_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'title' => $estimate->title,
                'client_name' => $estimate->client_name,
            ],
        ]);

        return redirect()->route('estimates.show', $estimate);
    }

    public function show(Estimate $estimate): Response
    {
        $this->authorize('view', $estimate);

        $this->loadEstimateData($estimate);

        return Inertia::render('Estimates/Show', [
            'estimate' => (new EstimateResource($estimate))->toArray(request()),
            'tags' => \App\Models\Tag::withCount('estimates')->orderBy('name')->get(),
            'projectTypes' => ProjectType::orderBy('name')->get(),
            'isAdmin' => $this->isAdminOrManager(),
        ]);
    }

    public function apiShow(Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        $this->authorize('view', $estimate);

        $this->loadEstimateData($estimate);

        return response()->json([
            'estimate' => (new EstimateResource($estimate))->toArray(request()),
        ]);
    }

    protected function loadEstimateData(Estimate $estimate): void
    {
        $estimate->load([
            'user',
            'projectType',
            'tags',
            'assignedUsers',
            'parent' => fn ($query) => $query->withoutTrashed(),
            'children' => fn ($query) => $query->withoutTrashed(),
            'rows' => fn ($query) => $query->orderBy('order'),
            'rows.inputs.user',
        ]);
    }

    public function update(UpdateEstimateRequest $request, Estimate $estimate): RedirectResponse
    {
        $this->authorize('update', $estimate);

        $validated = $request->validated();

        if (! $request->user()->can('updateSensitiveSettings', $estimate)) {
            unset($validated['hourly_rate'], $validated['buffer_factor'], $validated['is_blind']);
        }

        if ($request->has('status')) {
            $this->authorize('changeStatus', $estimate);

            Activity::create([
                'user_id' => auth()->id(),
                'activity_type' => 'changed_estimate_status',
                'subject_type' => Estimate::class,
                'subject_id' => $estimate->id,
                'metadata' => [
                    'from' => $estimate->status,
                    'to' => $validated['status'],
                ],
            ]);
        }

        $estimate->update($validated);

        if (array_key_exists('tags', $validated)) {
            $estimate->tags()->sync($validated['tags']);

            $this->cleanupUnusedTags();
        }

        return back();
    }

    public function destroy(Estimate $estimate): RedirectResponse
    {
        $this->authorize('delete', $estimate);

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'deleted_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'title' => $estimate->title,
                'client_name' => $estimate->client_name,
            ],
        ]);

        $estimate->delete();

        $this->cleanupUnusedTags();

        return redirect()->route('estimates.index');
    }

    protected function cleanupUnusedTags(): void
    {
        \App\Models\Tag::whereDoesntHave('estimates')->delete();
    }

    public function duplicate(Estimate $estimate): RedirectResponse
    {
        if (! $estimate->isRough()) {
            abort(400, 'Only rough estimates can be converted to detailed estimates.');
        }

        $this->authorize('duplicate', $estimate);

        $newEstimate = $estimate->replicate(['status', 'deleted_at']);
        $newEstimate->status = 'draft';
        $newEstimate->estimate_type = 'detailed';
        $newEstimate->parent_estimate_id = $estimate->id;
        $newEstimate->title = $estimate->title.' (Detail)';
        $newEstimate->user_id = auth()->id();
        $newEstimate->save();

        foreach ($estimate->rows as $row) {
            $newRow = $row->replicate();
            $newRow->estimate_id = $newEstimate->id;
            $newRow->save();

            foreach ($row->inputs as $input) {
                $newInput = $input->replicate();
                $newInput->estimate_row_id = $newRow->id;
                $newInput->save();
            }
        }

        $newEstimate->tags()->sync($estimate->tags->pluck('id'));

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'duplicated_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $newEstimate->id,
            'metadata' => [
                'from_estimate_id' => $estimate->id,
                'from_estimate_title' => $estimate->title,
                'to_estimate_title' => $newEstimate->title,
            ],
        ]);

        return redirect()->route('estimates.show', $newEstimate);
    }

    public function search(Request $request): \Illuminate\Http\JsonResponse
    {
        $this->authorize('viewAny', Estimate::class);

        $query = Estimate::with(['user', 'projectType', 'tags', 'rows']);

        $query->when($request->filled('exclude_id'), fn ($q) => $q->where('id', '!=', $request->input('exclude_id')))
            ->when($request->filled('q'), function ($q) use ($request) {
                $searchTerm = str_replace(['%', '_'], ['\\%', '\\_'], $request->input('q'));
                $q->where(function ($subQuery) use ($searchTerm) {
                    $subQuery->where('title', 'like', "%{$searchTerm}%")
                        ->orWhere('client_name', 'like', "%{$searchTerm}%");
                });
            })
            ->when($request->filled('project_type_id'), fn ($q) => $q->where('project_type_id', $request->input('project_type_id')))
            ->when($request->filled('tags'), function ($q) use ($request) {
                foreach ($request->input('tags') as $tagId) {
                    $q->whereHas('tags', fn ($subQuery) => $subQuery->where('tags.id', $tagId));
                }
            });

        $estimates = $query->latest()->limit(20)->get();

        return response()->json([
            'estimates' => EstimateResource::collection($estimates)->toArray(request()),
        ]);
    }

    public function importRows(Request $request, Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        $this->authorize('update', $estimate);

        $validated = $request->validate([
            'source_estimate_id' => 'required|exists:estimates,id',
            'row_ids' => 'required|array',
            'row_ids.*' => 'exists:estimate_rows,id',
        ]);

        $sourceEstimate = Estimate::findOrFail($validated['source_estimate_id']);
        $this->authorize('view', $sourceEstimate);

        $maxOrder = $estimate->rows()->max('order') ?? -1;
        $importedRows = [];

        foreach ($validated['row_ids'] as $rowId) {
            $sourceRow = $sourceEstimate->rows()->findOrFail($rowId);
            $maxOrder++;

            $newRow = $sourceRow->replicate();
            $newRow->estimate_id = $estimate->id;
            $newRow->order = $maxOrder;
            $newRow->is_suggested = true;
            $newRow->save();

            $importedRows[] = [
                'id' => $newRow->id,
                'title' => $newRow->title,
                'description' => $newRow->description,
                'is_suggested' => $newRow->is_suggested,
            ];
        }

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'imported_rows',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'from_estimate_id' => $sourceEstimate->id,
                'from_estimate_title' => $sourceEstimate->title,
                'row_count' => count($importedRows),
            ],
        ]);

        return response()->json([
            'imported_rows' => $importedRows,
        ]);
    }

    public function assignees(Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        $this->authorize('view', $estimate);

        $estimate->load('assignedUsers');

        return response()->json([
            'assignees' => $this->mapAssignedUsers($estimate->assignedUsers),
        ]);
    }

    protected function mapAssignedUsers($users): array
    {
        return $users->map(fn ($user) => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->pivot->role,
            'assigned_at' => $user->pivot->assigned_at,
            'assigned_by' => $user->pivot->assigned_by,
        ])->toArray();
    }

    public function assign(Request $request, Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        $this->authorize('update', $estimate);

        $validated = $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
            'role' => 'nullable|in:assigned,reviewer,observer',
        ]);

        $role = $validated['role'] ?? 'assigned';
        $currentUser = \Illuminate\Support\Facades\Auth::user();
        $currentUserId = $currentUser->id;

        // Get currently assigned user IDs to avoid duplicate notifications
        $existingAssigneeIds = $estimate->assignedUsers()->pluck('users.id')->toArray();
        $newUserIds = array_diff($validated['user_ids'], $existingAssigneeIds);

        $syncData = [];

        foreach ($validated['user_ids'] as $userId) {
            $syncData[$userId] = [
                'role' => $role,
                'assigned_by' => $currentUserId,
                'assigned_at' => now(),
            ];
        }

        $estimate->assignedUsers()->sync($syncData, false);

        // Only notify newly assigned users (not those already assigned)
        $newlyAssignedUsers = \App\Models\User::whereIn('id', $newUserIds)->get();

        foreach ($newlyAssignedUsers as $user) {
            Activity::create([
                'user_id' => auth()->id(),
                'activity_type' => 'assigned_user',
                'subject_type' => Estimate::class,
                'subject_id' => $estimate->id,
                'metadata' => [
                    'assigned_user_name' => $user->name,
                    'assigned_user_id' => $user->id,
                    'role' => $role,
                ],
            ]);

            $user->notify(new \App\Notifications\EstimateAssigned($estimate, $role, $currentUser));
        }

        $estimate->load('assignedUsers');

        return response()->json([
            'assignees' => $this->mapAssignedUsers($estimate->assignedUsers),
        ]);
    }

    public function unassign(Request $request, Estimate $estimate): \Illuminate\Http\JsonResponse
    {
        $this->authorize('update', $estimate);

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        $user = \App\Models\User::findOrFail($validated['user_id']);

        Activity::create([
            'user_id' => auth()->id(),
            'activity_type' => 'unassigned_user',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'unassigned_user_name' => $user->name,
                'unassigned_user_id' => $user->id,
            ],
        ]);

        $estimate->assignedUsers()->detach($validated['user_id']);

        return response()->json([
            'message' => 'User unassigned successfully',
        ]);
    }
}
