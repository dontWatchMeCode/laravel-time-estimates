<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TagController extends Controller
{
    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Tag::class);

        $tags = Tag::withCount('estimates')
            ->orderBy('name')
            ->get();

        return response()->json([
            'tags' => $tags,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorize('create', Tag::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:tags,name'],
        ]);

        $tag = Tag::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
        ]);

        return response()->json([
            'tag' => $tag,
        ]);
    }

    public function destroy(Tag $tag): JsonResponse
    {
        $this->authorize('delete', $tag);

        if ($tag->estimates()->exists()) {
            abort(400, 'Cannot delete a tag that is in use by estimates.');
        }

        $tag->delete();

        return response()->json([
            'success' => true,
        ]);
    }
}
