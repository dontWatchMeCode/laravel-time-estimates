<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TagController extends Controller
{
    public function index(): JsonResponse
    {
        $tags = Tag::withCount('estimates')
            ->orderBy('name')
            ->get();

        return response()->json([
            'tags' => $tags,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:tags,name'],
        ]);

        $tag = Tag::create([
            'name' => $request->name,
            'slug' => \Illuminate\Support\Str::slug($request->name),
        ]);

        return response()->json([
            'tag' => $tag,
        ]);
    }

    public function destroy(Request $request, Tag $tag): JsonResponse
    {
        if (! auth()->user()->isAdminOrManager()) {
            abort(403, 'Only admins and managers can delete tags.');
        }

        if ($tag->estimates()->exists()) {
            abort(400, 'Cannot delete a tag that is in use by estimates.');
        }

        $tag->delete();

        return response()->json([
            'success' => true,
        ]);
    }
}
