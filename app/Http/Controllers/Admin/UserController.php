<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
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
        if (! auth()->user()->isAdmin()) {
            abort(403);
        }

        return Inertia::render('Admin/Users/Index', [
            'users' => User::latest()->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        if (! auth()->user()->isAdmin()) {
            abort(403);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'required|in:member,manager,admin',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_active' => true,
        ]);
        $user->role = $request->role;
        $user->save();

        return back();
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        if (! auth()->user()->isAdmin()) {
            abort(403);
        }

        $request->validate([
            'is_active' => ['sometimes', 'boolean'],
            'role' => ['sometimes', 'string', 'in:member,manager,admin'],
        ]);

        // Prevent admin from deactivating themselves
        if ($user->id === auth()->id() && $request->has('is_active') && ! $request->boolean('is_active')) {
            return back()->withErrors(['is_active' => 'You cannot deactivate yourself.']);
        }

        // Prevent demoting the last admin (check both role-based and email-based admins)
        if ($request->has('role') && $request->role !== 'admin' && $user->isAdmin()) {
            $adminCount = User::where('role', 'admin')->count();
            $hasEmailAdmin = User::where('email', config('estimates.admin_email'))
                ->where('id', '!=', $user->id)
                ->exists();

            if ($adminCount <= 1 && ! $hasEmailAdmin) {
                return back()->withErrors(['role' => 'Cannot demote the last admin user.']);
            }
        }

        if ($request->has('is_active')) {
            $user->is_active = $request->boolean('is_active');
        }
        if ($request->has('role')) {
            $user->role = $request->role;
        }
        $user->save();

        return back();
    }

    public function destroy(User $user): RedirectResponse
    {
        if (! auth()->user()->isAdmin()) {
            abort(403);
        }

        // Prevent admin from deleting themselves
        if ($user->id === auth()->id()) {
            abort(403, 'You cannot delete yourself.');
        }

        // Prevent deleting the last admin
        if ($user->isAdmin()) {
            $adminCount = User::where('role', 'admin')->count();
            $hasOtherEmailAdmin = User::where('email', config('estimates.admin_email'))
                ->where('id', '!=', $user->id)
                ->exists();

            if ($adminCount <= 1 && ! $hasOtherEmailAdmin) {
                abort(403, 'Cannot delete the last admin user.');
            }
        }

        $user->delete();

        return back();
    }
}
