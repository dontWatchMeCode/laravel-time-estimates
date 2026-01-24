<?php

namespace App\Policies;

use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;

class EstimateRowPolicy
{
    public function create(User $user, Estimate|EstimateRow|null $target = null): bool
    {
        $estimate = $this->resolveEstimate($target);

        if (! $estimate) {
            return true;
        }

        return $this->canModifyRows($user, $estimate);
    }

    public function update(User $user, EstimateRow $row): bool
    {
        return $this->canModifyRows($user, $row->estimate);
    }

    public function delete(User $user, EstimateRow $row): bool
    {
        if ($row->estimate->isFinalized() && ! $user->isAdminOrManager()) {
            return false;
        }

        return true;
    }

    /**
     * Check if user can modify rows on the estimate.
     */
    protected function canModifyRows(User $user, Estimate $estimate): bool
    {
        if ($estimate->isFinalized() && ! $user->isAdminOrManager()) {
            return false;
        }

        return $estimate->isOwnedBy($user) || $user->isAdminOrManager();
    }

    /**
     * Resolve the estimate from the target.
     */
    protected function resolveEstimate(Estimate|EstimateRow|null $target): ?Estimate
    {
        if ($target instanceof EstimateRow) {
            return $target->estimate;
        }

        return $target;
    }
}
