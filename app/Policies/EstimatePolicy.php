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
        return $this->canModify($user, $estimate);
    }

    public function delete(User $user, Estimate $estimate): bool
    {
        return $this->canModify($user, $estimate);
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

    public function updateSensitiveSettings(User $user, Estimate $estimate): bool
    {
        return $user->canUpdateProjectDetails($estimate);
    }

    public function changeStatus(User $user, Estimate $estimate): bool
    {
        return $user->canFinalizeEstimate($estimate) || $user->canUnfinalizeEstimate($estimate);
    }

    public function enforceBlindMode(User $user, Estimate $estimate): bool
    {
        return $user->isAdmin() || $user->can_enforce_blind_estimation;
    }

    /**
     * Check if user can modify (update/delete) the estimate.
     */
    protected function canModify(User $user, Estimate $estimate): bool
    {
        // Finalized estimates can only be modified by admin/manager
        if ($estimate->isFinalized() && ! $user->isAdminOrManager()) {
            return false;
        }

        return $this->isOwnerOrAdmin($user, $estimate);
    }

    /**
     * Check if user is the owner or an admin/manager.
     */
    protected function isOwnerOrAdmin(User $user, Estimate $estimate): bool
    {
        return $estimate->isOwnedBy($user) || $user->isAdminOrManager();
    }
}
