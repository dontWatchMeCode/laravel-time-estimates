<?php

namespace App\Policies;

use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;

class EstimateRowPolicy
{
    public function create(User $user, Estimate|EstimateRow|null $target = null): bool
    {
        $estimate = null;

        if ($target instanceof EstimateRow) {
            $estimate = $target->estimate;
        } elseif ($target instanceof Estimate) {
            $estimate = $target;
        }

        if ($estimate && $estimate->status === 'finalized' && ! $user->isAdminOrManager()) {
            return false;
        }

        return $estimate === null || $estimate->user_id === $user->id || $user->isAdminOrManager();
    }

    public function update(User $user, EstimateRow $estimateRow): bool
    {
        if ($estimateRow->estimate->status === 'finalized' && ! $user->isAdminOrManager()) {
            return false;
        }

        return $estimateRow->estimate->user_id === $user->id || $user->isAdminOrManager();
    }

    public function delete(User $user, EstimateRow $estimateRow): bool
    {
        if ($estimateRow->estimate->status === 'finalized' && ! $user->isAdminOrManager()) {
            return false;
        }

        return $estimateRow->estimate->user_id === $user->id || $user->isAdminOrManager();
    }
}
