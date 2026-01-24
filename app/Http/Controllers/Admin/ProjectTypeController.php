<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProjectType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectTypeController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', ProjectType::class);

        return Inertia::render('Admin/ProjectTypes/Index', [
            'projectTypes' => ProjectType::withCount('estimates')->latest()->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', ProjectType::class);

        $request->validate([
            'name' => 'required|string|max:255|unique:project_types,name',
        ]);

        ProjectType::create([
            'name' => $request->name,
            'slug' => \Illuminate\Support\Str::slug($request->name),
        ]);

        return back();
    }

    public function update(Request $request, ProjectType $projectType): RedirectResponse
    {
        $this->authorize('update', $projectType);

        $request->validate([
            'name' => 'required|string|max:255|unique:project_types,name,'.$projectType->id,
        ]);

        $projectType->update([
            'name' => $request->name,
            'slug' => \Illuminate\Support\Str::slug($request->name),
        ]);

        return back();
    }

    public function destroy(ProjectType $projectType): RedirectResponse
    {
        $this->authorize('delete', $projectType);

        $projectType->delete();

        return back();
    }
}
