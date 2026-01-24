<?php

namespace App\Http\Controllers;

use App\Models\Estimate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    public function search(Request $request): JsonResponse
    {
        $query = $request->input('q', '');
        $escapedQuery = str_replace(['%', '_'], ['\\%', '\\_'], $query);

        $clients = Estimate::query()
            ->select('client_name')
            ->where('client_name', 'like', "%{$escapedQuery}%")
            ->distinct()
            ->orderBy('client_name')
            ->limit(10)
            ->pluck('client_name');

        return response()->json([
            'clients' => $clients,
        ]);
    }
}
