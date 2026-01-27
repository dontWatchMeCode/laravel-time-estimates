<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'role' => $request->user()->role,
                    'isAdmin' => $request->user()->isAdmin(),
                    'isManager' => $request->user()->isManager(),
                    'canManageProjectTypes' => $request->user()->canManageProjectTypes(),
                    'canManageUsers' => $request->user()->canManageUsers(),
                    'impersonatedBy' => $request->user()->impersonated_by,
                    'email_notifications_enabled' => $request->user()->email_notifications_enabled,
                ] : null,
                'isImpersonating' => session()->has('impersonator_id'),
            ],
            'flash' => [
                'success' => fn () => session()->get('success'),
                'error' => fn () => session()->get('error'),
                'status' => fn () => session()->get('status'),
            ],
        ];
    }
}
