<?php

namespace Tests\Unit;

use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;
use App\Services\ActivityService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActivityServiceTest extends TestCase
{
    use RefreshDatabase;

    protected ActivityService $activityService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->activityService = new ActivityService;
    }

    public function test_log_created_estimate()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();

        $activity = $this->activityService->logCreatedEstimate($estimate, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'created_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $this->assertEquals($estimate->title, $activity->metadata['title']);
        $this->assertEquals($estimate->client_name, $activity->metadata['client_name']);
    }

    public function test_log_changed_estimate_status()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create(['status' => 'draft']);

        $activity = $this->activityService->logChangedEstimateStatus($estimate, 'draft', 'review', $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'changed_estimate_status',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $this->assertEquals('draft', $activity->metadata['from']);
        $this->assertEquals('review', $activity->metadata['to']);
    }

    public function test_log_deleted_estimate()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();

        $activity = $this->activityService->logDeletedEstimate($estimate, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'deleted_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $this->assertEquals($estimate->title, $activity->metadata['title']);
        $this->assertEquals($estimate->client_name, $activity->metadata['client_name']);
    }

    public function test_log_duplicated_estimate()
    {
        $user = User::factory()->create();
        $originalEstimate = Estimate::factory()->for($user)->create(['title' => 'Original Estimate']);
        $newEstimate = Estimate::factory()->for($user)->create(['title' => 'New Estimate']);

        $activity = $this->activityService->logDuplicatedEstimate($originalEstimate, $newEstimate, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'duplicated_estimate',
            'subject_type' => Estimate::class,
            'subject_id' => $newEstimate->id,
        ]);

        $this->assertEquals($originalEstimate->id, $activity->metadata['from_estimate_id']);
        $this->assertEquals('Original Estimate', $activity->metadata['from_estimate_title']);
        $this->assertEquals('New Estimate', $activity->metadata['to_estimate_title']);
    }

    public function test_log_imported_rows()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->for($user)->create(['title' => 'Source Estimate']);
        $destinationEstimate = Estimate::factory()->for($user)->create(['title' => 'Destination Estimate']);
        $count = 5;

        $activity = $this->activityService->logImportedRows($destinationEstimate, $sourceEstimate, $count, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'imported_rows',
            'subject_type' => Estimate::class,
            'subject_id' => $destinationEstimate->id,
        ]);

        $this->assertEquals($sourceEstimate->id, $activity->metadata['from_estimate_id']);
        $this->assertEquals('Source Estimate', $activity->metadata['from_estimate_title']);
        $this->assertEquals($count, $activity->metadata['row_count']);
    }

    public function test_log_assigned_user()
    {
        $assigningUser = User::factory()->create();
        $assignedUser = User::factory()->create(['name' => 'John Doe']);
        $estimate = Estimate::factory()->for($assigningUser)->create();
        $role = 'reviewer';

        $activity = $this->activityService->logAssignedUser($estimate, $assignedUser, $role, $assigningUser);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $assigningUser->id,
            'activity_type' => 'assigned_user',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $this->assertEquals($assignedUser->id, $activity->metadata['assigned_user_id']);
        $this->assertEquals('John Doe', $activity->metadata['assigned_user_name']);
        $this->assertEquals($role, $activity->metadata['role']);
    }

    public function test_log_unassigned_user()
    {
        $actingUser = User::factory()->create();
        $unassignedUser = User::factory()->create(['name' => 'Jane Smith']);
        $estimate = Estimate::factory()->for($actingUser)->create();

        $activity = $this->activityService->logUnassignedUser($estimate, $unassignedUser, $actingUser);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $actingUser->id,
            'activity_type' => 'unassigned_user',
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $this->assertEquals($unassignedUser->id, $activity->metadata['unassigned_user_id']);
        $this->assertEquals('Jane Smith', $activity->metadata['unassigned_user_name']);
    }

    public function test_log_created_row()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create(['title' => 'My Estimate']);
        $row = EstimateRow::factory()->for($estimate)->create(['title' => 'New Row']);

        $activity = $this->activityService->logCreatedRow($row, $estimate, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'created_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
        ]);

        $this->assertEquals($estimate->id, $activity->metadata['estimate_id']);
        $this->assertEquals('My Estimate', $activity->metadata['estimate_title']);
        $this->assertEquals('New Row', $activity->metadata['row_title']);
    }

    public function test_log_updated_row()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create(['title' => 'My Estimate']);
        $row = EstimateRow::factory()->for($estimate)->create(['title' => 'Updated Row']);

        $activity = $this->activityService->logUpdatedRow($row, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'updated_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
        ]);

        $this->assertEquals($estimate->id, $activity->metadata['estimate_id']);
        $this->assertEquals('My Estimate', $activity->metadata['estimate_title']);
        $this->assertEquals('Updated Row', $activity->metadata['row_title']);
    }

    public function test_log_deleted_row()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();
        $row = EstimateRow::factory()->for($estimate)->create(['title' => 'Deleted Row']);

        $activity = $this->activityService->logDeletedRow($row, $user);

        $this->assertDatabaseHas('activities', [
            'id' => $activity->id,
            'user_id' => $user->id,
            'activity_type' => 'deleted_row',
            'subject_type' => EstimateRow::class,
            'subject_id' => $row->id,
        ]);

        $this->assertEquals($estimate->id, $activity->metadata['estimate_id']);
        $this->assertEquals('Deleted Row', $activity->metadata['row_title']);
    }

    public function test_activity_service_uses_current_user_when_not_provided()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();

        $this->actingAs($user);

        $activity = $this->activityService->logCreatedEstimate($estimate);

        $this->assertEquals($user->id, $activity->user_id);
    }
}
