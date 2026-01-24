<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamAssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_assigned_users_can_be_listed()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $assignedUser = User::factory()->create();

        $estimate->assignedUsers()->sync([
            $assignedUser->id => ['role' => 'assigned', 'assigned_by' => $user->id],
        ], false);

        $response = $this->actingAs($user)->get(route('estimates.assignees', $estimate));

        $response->assertStatus(200);
        $response->assertJson([
            'assignees' => [[
                'id' => $assignedUser->id,
                'name' => $assignedUser->name,
                'email' => $assignedUser->email,
                'role' => 'assigned',
            ]],
        ]);
    }

    public function test_only_admin_or_manager_can_assign_users()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $manager = User::factory()->create(['role' => 'manager']);
        $member = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create(['user_id' => $admin->id]);
        $userToAssign = User::factory()->create();

        $response = $this->actingAs($member)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$userToAssign->id],
            'role' => 'assigned',
        ]);

        $response->assertStatus(403);

        $response = $this->actingAs($manager)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$userToAssign->id],
            'role' => 'assigned',
        ]);

        $response->assertStatus(200);

        $response = $this->actingAs($admin)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$userToAssign->id],
            'role' => 'assigned',
        ]);

        $response->assertStatus(200);
    }

    public function test_user_can_be_assigned_to_estimate()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $assignedUser = User::factory()->create();

        $response = $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$assignedUser->id],
            'role' => 'assigned',
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('estimate_user', [
            'estimate_id' => $estimate->id,
            'user_id' => $assignedUser->id,
            'role' => 'assigned',
            'assigned_by' => $user->id,
        ]);
    }

    public function test_multiple_users_can_be_assigned_at_once()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $assignedUsers = User::factory()->count(3)->create();

        $response = $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => $assignedUsers->pluck('id')->toArray(),
            'role' => 'assigned',
        ]);

        $response->assertStatus(200);
        foreach ($assignedUsers as $assignedUser) {
            $this->assertDatabaseHas('estimate_user', [
                'estimate_id' => $estimate->id,
                'user_id' => $assignedUser->id,
            ]);
        }
    }

    public function test_user_can_be_unassigned_from_estimate()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $assignedUser = User::factory()->create();

        $estimate->assignedUsers()->sync([$assignedUser->id], false);

        $this->assertDatabaseHas('estimate_user', [
            'estimate_id' => $estimate->id,
            'user_id' => $assignedUser->id,
        ]);

        $response = $this->actingAs($user)->post(route('estimates.unassign', $estimate), [
            'user_id' => $assignedUser->id,
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseMissing('estimate_user', [
            'estimate_id' => $estimate->id,
            'user_id' => $assignedUser->id,
        ]);
    }

    public function test_assigned_users_are_loaded_in_estimate_detail()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $assignedUser = User::factory()->create();

        $estimate->assignedUsers()->sync([
            $assignedUser->id => ['role' => 'assigned', 'assigned_by' => $user->id],
        ], false);

        $response = $this->actingAs($user)->get(route('estimates.api.show', $estimate));

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'estimate' => [
                'assignedUsers' => [
                    '*' => [
                        'id',
                        'name',
                        'email',
                        'pivot' => [
                            'role',
                            'assigned_at',
                            'assigned_by',
                        ],
                    ],
                ],
            ],
        ]);
    }

    public function test_user_can_filter_estimates_by_assigned_to_me()
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);

        $assignedEstimate = Estimate::factory()->create(['user_id' => $admin->id]);
        $unassignedEstimate = Estimate::factory()->create(['user_id' => $admin->id]);

        $assignedEstimate->assignedUsers()->sync([$user->id], false);

        $response = $this->actingAs($user)->get(route('estimates.index', ['assigned_to_me' => 'true']));

        $response->assertStatus(200);
        $estimates = $response->viewData('page')['props']['estimates'];
        $estimateIds = collect($estimates)->pluck('id')->toArray();
        $this->assertTrue(in_array($assignedEstimate->id, $estimateIds) && ! in_array($unassignedEstimate->id, $estimateIds));
    }

    public function test_assigned_to_me_filter_does_not_show_unassigned_estimates()
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);

        Estimate::factory()->count(3)->create(['user_id' => $admin->id]);

        $response = $this->actingAs($user)->get(route('estimates.index', ['assigned_to_me' => 'true']));

        $response->assertStatus(200);
        $estimates = $response->viewData('page')['props']['estimates'];
        $this->assertCount(0, $estimates);
    }

    public function test_assigned_to_me_filter_shows_assigned_estimates_only()
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);

        $assignedEstimate1 = Estimate::factory()->create(['user_id' => $admin->id]);
        $assignedEstimate2 = Estimate::factory()->create(['user_id' => $admin->id]);
        $unassignedEstimate = Estimate::factory()->create(['user_id' => $admin->id]);

        $assignedEstimate1->assignedUsers()->sync([$user->id], false);
        $assignedEstimate2->assignedUsers()->sync([$user->id], false);

        $response = $this->actingAs($user)->get(route('estimates.index', ['assigned_to_me' => 'true']));

        $response->assertStatus(200);
        $estimates = $response->viewData('page')['props']['estimates'];
        $estimateIds = collect($estimates)->pluck('id')->toArray();
        $this->assertTrue(
            in_array($assignedEstimate1->id, $estimateIds)
                && in_array($assignedEstimate2->id, $estimateIds)
                && ! in_array($unassignedEstimate->id, $estimateIds)
        );
    }
}
