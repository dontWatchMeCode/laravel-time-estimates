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

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_active' => true,
            'role' => $request->role,
        ]);

        return back();
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        if (! auth()->user()->isAdmin()) {
            abort(403);
        }

        // Prevent admin from deactivating themselves
        if ($user->isAdmin() && $request->has('is_active') && ! $request->is_active) {
            return back()->withErrors(['is_active' => 'You cannot deactivate the admin user.']);
        }

        // Prevent demoting the last admin
        if ($request->role === 'member' && $user->isAdmin() && User::where('role', 'admin')->count() <= 1) {
            return back()->withErrors(['role' => 'Cannot demote the last admin user.']);
        }

        $user->update($request->only(['is_active', 'role']));

        return back();
    }

    public function destroy(User $user): RedirectResponse
    {
        if (! auth()->user()->isAdmin()) {
            abort(403);
        }

        // Prevent admin from deleting themselves
        if ($user->isAdmin()) {
            abort(403, 'You cannot delete the admin user.');
        }

        $user->delete();

        return back();
    }
}
