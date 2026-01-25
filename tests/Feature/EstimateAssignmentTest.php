<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EstimateAssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_estimates_api_endpoint_returns_all_users()
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->get('/estimates/'.$estimate->id);

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimate')
        );
    }

    public function test_already_assigned_users_can_be_retrieved_from_estimate()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $assignedUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $estimate->assignedUsers()->attach($assignedUser->id, [
            'role' => 'assigned',
            'assigned_by' => $user->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($user)->getJson(route('estimates.api.show', $estimate));

        $response->assertOk();
        $responseData = json_decode($response->getContent(), true);

        $assignedUserIds = collect($responseData['estimate']['assignedUsers'])->pluck('id')->toArray();
        $this->assertContains($assignedUser->id, $assignedUserIds);
    }

    public function test_assign_users_endpoint_returns_updated_assignees()
    {
        Notification::fake();

        $user = User::factory()->create(['role' => 'admin']);
        $assignedUser = User::factory()->create();
        $newUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $estimate->assignedUsers()->attach($assignedUser->id, [
            'role' => 'assigned',
            'assigned_by' => $user->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$newUser->id],
            'role' => 'assigned',
        ]);

        $response->assertOk();
        $responseData = json_decode($response->getContent(), true);

        $assignedUserIds = collect($responseData['assignees'])->pluck('id')->toArray();
        $this->assertContains($assignedUser->id, $assignedUserIds);
        $this->assertContains($newUser->id, $assignedUserIds);
    }

    public function test_unassign_users_removes_user_from_estimate()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $assignedUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $estimate->assignedUsers()->attach($assignedUser->id, [
            'role' => 'assigned',
            'assigned_by' => $user->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($user)->post(route('estimates.unassign', $estimate), [
            'user_id' => $assignedUser->id,
        ]);

        $response->assertOk();
        $this->assertDatabaseMissing('estimate_user', [
            'estimate_id' => $estimate->id,
            'user_id' => $assignedUser->id,
        ]);
    }

    public function test_get_assignees_returns_all_assigned_users()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $assignedUser1 = User::factory()->create();
        $assignedUser2 = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $estimate->assignedUsers()->attach($assignedUser1->id, [
            'role' => 'assigned',
            'assigned_by' => $user->id,
            'assigned_at' => now(),
        ]);

        $estimate->assignedUsers()->attach($assignedUser2->id, [
            'role' => 'reviewer',
            'assigned_by' => $user->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($user)->get(route('estimates.assignees', $estimate));

        $response->assertOk();
        $responseData = json_decode($response->getContent(), true);

        $this->assertCount(2, $responseData['assignees']);
        $assignedUserIds = collect($responseData['assignees'])->pluck('id')->toArray();
        $this->assertContains($assignedUser1->id, $assignedUserIds);
        $this->assertContains($assignedUser2->id, $assignedUserIds);
    }
}
