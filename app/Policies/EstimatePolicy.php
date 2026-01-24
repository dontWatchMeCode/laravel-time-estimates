<?php

namespace App\Policies;

use App\Models\Estimate;
use App\Models\User;

class EstimatePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Estimate $estimate): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Estimate $estimate): bool
    {
        if ($estimate->status === 'finalized' && ! $user->isAdminOrManager()) {
            return false;
        }

        return $estimate->user_id === $user->id || $user->isAdminOrManager();
    }

    public function delete(User $user, Estimate $estimate): bool
    {
        if ($estimate->status === 'finalized' && ! $user->isAdminOrManager()) {
            return false;
        }

        return $estimate->user_id === $user->id || $user->isAdminOrManager();
    }

    public function restore(User $user, Estimate $estimate): bool
    {
        return $user->isAdminOrManager();
    }

    public function duplicate(User $user, Estimate $estimate): bool
    {
        return $estimate->isRough();
    }

    public function viewArchived(User $user): bool
    {
        return $user->isAdminOrManager();
    }

    public function updateSensitiveSettings(User $user): bool
    {
        return $user->isAdminOrManager();
    }

    public function changeStatus(User $user): bool
    {
        return $user->isAdminOrManager();
    }
}
