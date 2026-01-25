<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class ImpersonateController extends Controller
{
    public function start(User $user): RedirectResponse
    {
        $this->authorize('impersonate', $user);

        $impersonatorId = Auth::id();
        session()->put('impersonator_id', $impersonatorId);
        session()->save();

        Auth::logout();
        Auth::login($user);
        $user->update(['impersonated_by' => $impersonatorId]);

        return redirect()->route('dashboard');
    }

    public function stop(): RedirectResponse
    {
        if (! session()->has('impersonator_id')) {
            return redirect()->route('dashboard');
        }

        $impersonatorId = session()->get('impersonator_id');
        $impersonator = User::find($impersonatorId);

        if (! $impersonator) {
            session()->forget('impersonator_id');
            Auth::logout();

            return redirect()->route('login');
        }

        User::find(Auth::id())?->update(['impersonated_by' => null]);
        session()->forget('impersonator_id');

        Auth::logout();
        Auth::login($impersonator);

        return redirect()->route('admin.users.index');
    }
}
