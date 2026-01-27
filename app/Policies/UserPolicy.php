<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canManageUsers();
    }

    public function view(User $user, User $model): bool
    {
        if (! $user->canManageUsers()) {
            return false;
        }

        if ($user->isManager()) {
            return $model->role === 'member';
        }

        return true;
    }

    public function create(User $user): bool
    {
        return $user->canManageUsers();
    }

    public function update(User $user, User $model): bool
    {
        if (! $user->canManageUsers()) {
            return false;
        }

        if ($user->isManager()) {
            return $model->role === 'member';
        }

        return true;
    }

    public function delete(User $user, User $model): bool
    {
        if ($user->id === $model->id) {
            return false;
        }

        if (! $user->isAdmin()) {
            return false;
        }

        return $model->canChangeRoleToNonAdmin();
    }

    public function changeRole(User $user, User $model, string $newRole): bool
    {
        if (! $model->canChangeRoleToNonAdmin() && $newRole !== 'admin') {
            return false;
        }

        return $user->isAdmin();
    }

    public function deactivate(User $user, User $model): bool
    {
        if ($user->id === $model->id) {
            return false;
        }

        return $user->isAdmin() || ($user->canManageUsers() && $model->role === 'member');
    }

    public function impersonate(User $user, User $model): bool
    {
        if (! $model->is_active) {
            return false;
        }

        if ($user->id === $model->id) {
            return false;
        }

        if ($user->isAdmin()) {
            return true;
        }

        return $user->canManageUsers() && $model->role === 'member';
    }

    public function sendMail(User $user, User $model): bool
    {
        return $user->isAdmin() || ($user->canManageUsers() && $model->role === 'member');
    }

    public function updateEmail(User $user, User $model): bool
    {
        return $user->isAdmin() || ($user->canManageUsers() && $model->role === 'member');
    }
}
