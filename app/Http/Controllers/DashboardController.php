<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        $recentlyEdited = \App\Models\Estimate::query()
            ->whereHas('rows.inputs', fn ($q) => $q->where('user_id', $user->id))
            ->withCommonRelations()
            ->latest('updated_at')
            ->limit(5)
            ->get();

        $assignedEstimates = $user->assignedEstimates()
            ->withCommonRelations()
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('Dashboard', [
            'recentlyEdited' => $recentlyEdited,
            'assignedEstimates' => $assignedEstimates,
        ]);
    }
}
