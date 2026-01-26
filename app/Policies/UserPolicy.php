<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canManageUsers();
    }

    public function create(User $user): bool
    {
        return $user->canManageUsers();
    }

    public function update(User $user, User $model): bool
    {
        return $user->canManageUsers();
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

        return $user->isAdmin();
    }

    public function impersonate(User $user, User $model): bool
    {
        if (! $model->is_active) {
            return false;
        }

        return $user->isAdmin() && $user->id !== $model->id;
    }

    public function sendMail(User $user): bool
    {
        return $user->isAdmin();
    }
}
