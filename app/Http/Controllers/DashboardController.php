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
            ->draft()
            ->withCommonRelations()
            ->latest()
            ->limit(5)
            ->get();

        $teamActivities = \App\Models\Activity::query()
            ->with(['user', 'subject'])
            ->latest()
            ->limit(20)
            ->get();

        return Inertia::render('Dashboard', [
            'recentlyEdited' => $recentlyEdited,
            'assignedEstimates' => $assignedEstimates,
            'teamActivities' => $teamActivities,
        ]);
    }
}
