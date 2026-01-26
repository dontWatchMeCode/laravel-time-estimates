<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EstimatePermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_cannot_input_on_estimate_not_assigned_to()
    {
        $member = User::factory()->create(['role' => 'member']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($member)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'hours_to' => 10,
            'unit' => 'hour',
            'is_range' => true,
            'confidence' => 4,
        ]);

        $response->assertStatus(403);
    }

    public function test_member_can_input_on_estimate_assigned_to()
    {
        $member = User::factory()->create(['role' => 'member']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $estimate->assignedUsers()->attach($member->id, [
            'role' => 'assigned',
            'assigned_by' => $owner->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($member)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'hours_to' => 10,
            'unit' => 'hour',
            'is_range' => true,
            'confidence' => 4,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $member->id,
        ]);
    }

    public function test_manager_can_input_on_any_estimate()
    {
        $manager = User::factory()->create(['role' => 'manager']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($manager)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 4,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $manager->id,
        ]);
    }

    public function test_admin_can_input_on_any_estimate()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($admin)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 4,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $admin->id,
        ]);
    }

    public function test_estimate_owner_can_input_on_own_estimate()
    {
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($owner)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 4,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $owner->id,
        ]);
    }

    public function test_member_can_see_permission_flags_on_estimate_show_page()
    {
        $member = User::factory()->create(['role' => 'member']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $estimate->assignedUsers()->attach($member->id, [
            'role' => 'assigned',
            'assigned_by' => $owner->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($member)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->has('canInputOnEstimate'));
        $response->assertInertia(fn ($page) => $page->has('isAssigned'));
        $response->assertInertia(fn ($page) => $page->has('isOwner'));
        $response->assertInertia(fn ($page) => $page->has('canManageEstimate'));
    }

    public function test_assigned_member_sees_true_can_input_on_estimate()
    {
        $member = User::factory()->create(['role' => 'member']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);

        $estimate->assignedUsers()->attach($member->id, [
            'role' => 'assigned',
            'assigned_by' => $owner->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($member)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->where('canInputOnEstimate', true));
    }

    public function test_non_assigned_member_sees_false_can_input_on_estimate()
    {
        $member = User::factory()->create(['role' => 'member']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);

        $response = $this->actingAs($member)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->where('canInputOnEstimate', false));
    }

    public function test_manager_sees_true_can_assign_users()
    {
        $manager = User::factory()->create(['role' => 'manager']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);

        $response = $this->actingAs($manager)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->where('canAssignUsers', true));
    }

    public function test_member_owner_sees_true_can_assign_users()
    {
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);

        $response = $this->actingAs($owner)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->where('canAssignUsers', true));
    }

    public function test_non_owner_member_sees_false_can_assign_users()
    {
        $member = User::factory()->create(['role' => 'member']);
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);

        $response = $this->actingAs($member)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->where('canAssignUsers', false));
    }

    public function test_member_can_remove_own_input_from_row()
    {
        $member = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        EstimateInput::factory()->create([
            'estimate_row_id' => $row->id,
            'user_id' => $member->id,
            'hours_from' => 5,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 4,
        ]);

        $response = $this->actingAs($member)->delete("/inputs/{$row->id}");

        $response->assertRedirect();
        $this->assertDatabaseMissing('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $member->id,
        ]);
    }

    public function test_unassigning_member_removes_their_inputs_from_estimate_rows()
    {
        $owner = User::factory()->create(['role' => 'member']);
        $member = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);
        $row1 = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);
        $row2 = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        EstimateInput::factory()->create([
            'estimate_row_id' => $row1->id,
            'user_id' => $member->id,
            'hours_from' => 5,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 4,
        ]);

        EstimateInput::factory()->create([
            'estimate_row_id' => $row2->id,
            'user_id' => $member->id,
            'hours_from' => 10,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 3,
        ]);

        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row1->id,
            'user_id' => $member->id,
        ]);

        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row2->id,
            'user_id' => $member->id,
        ]);

        $estimate->assignedUsers()->attach($member->id, [
            'role' => 'assigned',
            'assigned_by' => $owner->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($owner)->post("/estimates/{$estimate->id}/unassign", [
            'user_id' => $member->id,
        ]);

        $response->assertJson(['message' => 'User unassigned successfully']);

        $this->assertDatabaseMissing('estimate_inputs', [
            'estimate_row_id' => $row1->id,
            'user_id' => $member->id,
        ]);

        $this->assertDatabaseMissing('estimate_inputs', [
            'estimate_row_id' => $row2->id,
            'user_id' => $member->id,
        ]);
    }
}
