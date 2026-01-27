<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserUpdateRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', User::class);

        $query = User::latest();

        if (auth()->user()->isManager()) {
            $query->where('role', 'member');
        }

        return Inertia::render('Admin/Users/Index', [
            'users' => $query->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', User::class);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'required|in:member,manager,admin',
            'can_manage_users' => 'boolean',
            'can_manage_project_types' => 'boolean',
            'can_assign' => 'boolean',
            'can_finalize' => 'boolean',
            'can_change_tags' => 'boolean',
            'can_enforce_blind_estimation' => 'boolean',
            'can_update_project_details' => 'boolean',
        ]);

        if (auth()->user()->isManager() && ($request->role === 'manager' || $request->role === 'admin')) {
            return back()->withErrors(['role' => 'Managers can only create member roles.']);
        }

        $userData = [
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_active' => true,
        ];

        if ($request->role === 'manager') {
            $userData['can_manage_users'] = $request->boolean('can_manage_users');
            $userData['can_manage_project_types'] = $request->boolean('can_manage_project_types');
        } elseif ($request->role === 'member') {
            $userData['can_assign'] = $request->boolean('can_assign');
            $userData['can_finalize'] = $request->boolean('can_finalize');
            $userData['can_change_tags'] = $request->boolean('can_change_tags');
            $userData['can_enforce_blind_estimation'] = $request->boolean('can_enforce_blind_estimation');
            $userData['can_update_project_details'] = $request->boolean('can_update_project_details');
        }

        $user = User::create($userData);
        $user->role = $request->role;
        $user->save();

        return back();
    }

    public function update(UserUpdateRequest $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);

        if ($request->has('is_active') && ! $request->boolean('is_active') && $user->id === auth()->id()) {
            return back()->withErrors(['is_active' => 'You cannot deactivate yourself.']);
        }

        if ($request->has('is_active')) {
            $this->authorize('deactivate', $user);
        }

        if ($request->has('email')) {
            $this->authorize('updateEmail', $user);
        }

        if ($request->has('role')) {
            $canChangeRole = auth()->user()->can('changeRole', [$user, $request->role]);

            if (! $canChangeRole) {
                $errorMessage = 'Cannot demote last admin user.';
                if (auth()->user()->isManager() && ($request->role === 'manager' || $request->role === 'admin')) {
                    $errorMessage = 'Managers cannot promote users to manager or admin roles.';
                }

                return back()->withErrors(['role' => $errorMessage]);
            }
        }

        if ($request->has('name')) {
            $user->name = $request->name;
        }
        if ($request->has('email')) {
            $user->email = $request->email;
        }
        if ($request->has('is_active')) {
            $user->is_active = $request->boolean('is_active');
        }
        if ($request->has('role')) {
            $user->role = $request->role;
        }
        if ($request->has('email_notifications_enabled')) {
            $user->email_notifications_enabled = $request->boolean('email_notifications_enabled');
        }

        $role = $request->has('role') ? $request->role : $user->role;

        if ($role === 'manager') {
            if ($request->has('can_manage_users')) {
                $user->can_manage_users = $request->boolean('can_manage_users');
            }
            if ($request->has('can_manage_project_types')) {
                $user->can_manage_project_types = $request->boolean('can_manage_project_types');
            }
        } elseif ($role === 'member') {
            if ($request->has('can_assign')) {
                $user->can_assign = $request->boolean('can_assign');
            }
            if ($request->has('can_finalize')) {
                $user->can_finalize = $request->boolean('can_finalize');
            }
            if ($request->has('can_change_tags')) {
                $user->can_change_tags = $request->boolean('can_change_tags');
            }
            if ($request->has('can_enforce_blind_estimation')) {
                $user->can_enforce_blind_estimation = $request->boolean('can_enforce_blind_estimation');
            }
            if ($request->has('can_update_project_details')) {
                $user->can_update_project_details = $request->boolean('can_update_project_details');
            }
        }
        $user->save();

        return back();
    }

    public function destroy(User $user): RedirectResponse
    {
        $this->authorize('delete', $user);

        $user->delete();

        return back();
    }

    public function indexApi(): \Illuminate\Http\JsonResponse
    {
        $this->authorize('viewAny', User::class);

        return response()->json([
            'users' => User::where('is_active', true)
                ->select('id', 'name', 'email')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function sendPasswordReset(User $user): RedirectResponse
    {
        $this->authorize('sendMail', User::class);

        $status = \Illuminate\Support\Facades\Password::sendResetLink(['email' => $user->email]);

        return back()->with('status', __('passwords.sent'));
    }
}
