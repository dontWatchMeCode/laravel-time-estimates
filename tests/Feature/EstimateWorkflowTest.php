<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EstimateWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_can_create_estimate()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/estimates', [
            'title' => 'Test Project',
            'client_name' => 'Test Client',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'title' => 'Test Project',
            'user_id' => $user->id,
        ]);
    }

    public function test_member_can_add_row_to_estimate()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post('/rows', [
            'estimate_id' => $estimate->id,
            'title' => 'New Task',
            'description' => 'Task description',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_rows', [
            'title' => 'New Task',
            'estimate_id' => $estimate->id,
        ]);
    }

    public function test_member_can_update_row()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id, 'title' => 'Old Title']);

        $response = $this->actingAs($user)->patch("/rows/{$row->id}", [
            'title' => 'Updated Title',
        ]);

        $response->assertRedirect();
        $this->assertEquals('Updated Title', $row->fresh()->title);
    }

    public function test_member_can_submit_input()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create();
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($user)->post('/inputs', [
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
            'user_id' => $user->id,
            'hours' => 7.5, // (5 + 10) / 2
            'hours_from' => 5,
            'hours_to' => 10,
            'is_range' => true,
        ]);
    }

    public function test_only_admin_can_finalize_estimate()
    {
        // Admin defined in config/estimates.php
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail]);

        $member = User::factory()->create(['email' => 'member@example.com']);
        $estimate = Estimate::factory()->create(['status' => 'draft']);

        // Member try to finalize
        $response = $this->actingAs($member)->patch("/estimates/{$estimate->id}", [
            'status' => 'finalized',
        ]);
        $response->assertStatus(403);

        // Admin finalize
        $response = $this->actingAs($admin)->patch("/estimates/{$estimate->id}", [
            'status' => 'finalized',
        ]);
        $response->assertRedirect();
        $this->assertEquals('finalized', $estimate->fresh()->status);
    }
}
