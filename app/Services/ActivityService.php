<?php

namespace App\Services;

use App\Models\Activity;
use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;

class ActivityService
{
    public function logCreatedEstimate(Estimate $estimate, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'created_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'title' => $estimate->title,
                'client_name' => $estimate->client_name,
            ],
        ]);
    }

    public function logChangedEstimateStatus(Estimate $estimate, mixed $from, mixed $to, ?User $user = null): Activity
    {
        $fromValue = is_string($from) ? $from : $from->value;
        $toValue = is_string($to) ? $to : $to->value;

        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'changed_estimate_status',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'from' => $fromValue,
                'to' => $toValue,
            ],
        ]);
    }

    public function logDeletedEstimate(Estimate $estimate, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'deleted_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'title' => $estimate->title,
                'client_name' => $estimate->client_name,
            ],
        ]);
    }

    public function logDuplicatedEstimate(Estimate $originalEstimate, Estimate $newEstimate, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'duplicated_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $newEstimate->id,
            'metadata' => [
                'from_estimate_id' => $originalEstimate->id,
                'from_estimate_title' => $originalEstimate->title,
                'to_estimate_title' => $newEstimate->title,
            ],
        ]);
    }

    public function logImportedRows(Estimate $destinationEstimate, Estimate $sourceEstimate, int $count, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'imported_rows',
            'subject_type' => Estimate::class,
            'subject_id' => $destinationEstimate->id,
            'metadata' => [
                'from_estimate_id' => $sourceEstimate->id,
                'from_estimate_title' => $sourceEstimate->title,
                'row_count' => $count,
            ],
        ]);
    }

    public function logAssignedUser(Estimate $estimate, User $assignedUser, string $role, ?User $byUser = null): Activity
    {
        return Activity::create([
            'user_id' => $byUser?->id ?? auth()->id(),
            'activity_type' => 'assigned_user',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'assigned_user_id' => $assignedUser->id,
                'assigned_user_name' => $assignedUser->name,
                'role' => $role,
            ],
        ]);
    }

    public function logUnassignedUser(Estimate $estimate, User $unassignedUser, ?User $byUser = null): Activity
    {
        return Activity::create([
            'user_id' => $byUser?->id ?? auth()->id(),
            'activity_type' => 'unassigned_user',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'metadata' => [
                'unassigned_user_id' => $unassignedUser->id,
                'unassigned_user_name' => $unassignedUser->name,
            ],
        ]);
    }

    public function logCreatedRow(EstimateRow $row, Estimate $estimate, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'created_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
            'metadata' => [
                'estimate_id' => $estimate->id,
                'estimate_title' => $estimate->title,
                'row_title' => $row->title,
            ],
        ]);
    }

    public function logUpdatedRow(EstimateRow $row, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'updated_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
            'metadata' => [
                'estimate_id' => $row->estimate_id,
                'estimate_title' => $row->estimate->title,
                'row_title' => $row->title,
            ],
        ]);
    }

    public function logDeletedRow(EstimateRow $row, ?User $user = null): Activity
    {
        return Activity::create([
            'user_id' => $user?->id ?? auth()->id(),
            'activity_type' => 'deleted_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
            'metadata' => [
                'estimate_id' => $row->estimate_id,
                'row_title' => $row->title,
            ],
        ]);
    }
}
