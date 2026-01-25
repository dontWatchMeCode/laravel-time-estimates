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

    public function test_user_can_assign_themselves_to_estimate()
    {
        Notification::fake();

        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$user->id],
            'role' => 'assigned',
        ]);

        $response->assertOk();
        $responseData = json_decode($response->getContent(), true);

        $assignedUserIds = collect($responseData['assignees'])->pluck('id')->toArray();
        $this->assertContains($user->id, $assignedUserIds);

        $this->assertDatabaseHas('estimate_user', [
            'estimate_id' => $estimate->id,
            'user_id' => $user->id,
            'role' => 'assigned',
            'assigned_by' => $user->id,
        ]);

        Notification::assertNotSentTo($user, \App\Notifications\EstimateAssigned::class);
    }

    public function test_user_can_assign_themselves_with_other_users()
    {
        Notification::fake();

        $user = User::factory()->create(['role' => 'admin']);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$user->id, $otherUser->id],
            'role' => 'assigned',
        ]);

        $response->assertOk();
        $responseData = json_decode($response->getContent(), true);

        $assignedUserIds = collect($responseData['assignees'])->pluck('id')->toArray();
        $this->assertContains($user->id, $assignedUserIds);
        $this->assertContains($otherUser->id, $assignedUserIds);

        Notification::assertNotSentTo($user, \App\Notifications\EstimateAssigned::class);
        Notification::assertSentTo($otherUser, \App\Notifications\EstimateAssigned::class);
    }

    public function test_activity_is_logged_when_user_assigns_themselves()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$user->id],
            'role' => 'assigned',
        ]);

        $this->assertDatabaseHas('activities', [
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
            'activity_type' => 'assigned_user',
            'user_id' => $user->id,
        ]);
    }

    public function test_user_appears_in_assigned_users_after_self_assignment()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$user->id],
            'role' => 'assigned',
        ]);

        $response = $this->actingAs($user)->get(route('estimates.api.show', $estimate));

        $response->assertOk();
        $responseData = json_decode($response->getContent(), true);

        $assignedUserIds = collect($responseData['estimate']['assignedUsers'])->pluck('id')->toArray();
        $this->assertContains($user->id, $assignedUserIds);
    }

    public function test_user_can_unassign_themselves_from_estimate()
    {
        $user = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $estimate->assignedUsers()->attach($user->id, [
            'role' => 'assigned',
            'assigned_by' => $user->id,
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($user)->post(route('estimates.unassign', $estimate), [
            'user_id' => $user->id,
        ]);

        $response->assertOk();
        $this->assertDatabaseMissing('estimate_user', [
            'estimate_id' => $estimate->id,
            'user_id' => $user->id,
        ]);
    }
}
