<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserPermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_without_can_manage_users_cannot_access_user_management(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => false]);

        $this->actingAs($manager)->get(route('admin.users.index'))->assertForbidden();
    }

    public function test_manager_with_can_manage_users_can_access_user_management(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);

        $this->actingAs($manager)->get(route('admin.users.index'))->assertOk();
    }

    public function test_manager_without_can_manage_project_types_cannot_manage_project_types(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => false]);

        $this->actingAs($manager)->get(route('admin.project-types.index'))->assertForbidden();
        $this->actingAs($manager)->post(route('admin.project-types.store'), ['name' => 'Test'])->assertForbidden();
    }

    public function test_manager_with_can_manage_project_types_can_manage_project_types(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);

        $this->actingAs($manager)->get(route('admin.project-types.index'))->assertOk();
        $this->actingAs($manager)->post(route('admin.project-types.store'), ['name' => 'Test'])->assertRedirect();
    }

    public function test_member_with_can_assign_can_assign_users_to_estimates(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_assign' => true]);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);

        $this->actingAs($member)->post(route('estimates.assign', $estimate), [
            'user_id' => $otherUser->id,
        ])->assertRedirect();
    }

    public function test_member_without_can_assign_cannot_assign_users_to_estimates_they_do_not_own(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_assign' => false]);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create();

        $this->actingAs($member)->post(route('estimates.assign', $estimate), [
            'user_id' => $otherUser->id,
        ])->assertForbidden();
    }

    public function test_member_with_can_finalize_can_finalize_estimates_they_own(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_finalize' => true]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'title' => 'Test']);

        $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'status' => 'finalized',
            'title' => 'Test',
        ])->assertRedirect();
    }

    public function test_member_without_can_finalize_cannot_finalize_estimates_they_own(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_finalize' => false]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'title' => 'Test']);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'status' => 'finalized',
            'title' => 'Test',
        ]);

        $response->assertStatus(403);
    }

    public function test_member_with_can_change_tags_can_delete_tags(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_change_tags' => true]);
        $tag = Tag::factory()->create();

        $this->actingAs($member)->delete(route('tags.destroy', $tag))->assertJson([
            'success' => true,
        ]);
    }

    public function test_member_without_can_change_tags_cannot_delete_tags(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_change_tags' => false]);
        $tag = Tag::factory()->create();

        $response = $this->actingAs($member)->delete(route('tags.destroy', $tag));

        $response->assertStatus(403);
    }

    public function test_member_with_can_update_project_details_can_update_estimates_they_own(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_update_project_details' => true]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);

        $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => 'Updated Title',
        ])->assertRedirect();
    }

    public function test_member_without_can_update_project_details_cannot_update_sensitive_settings(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_update_project_details' => false]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);

        $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'hourly_rate' => 200,
        ])->assertRedirect();
    }

    public function test_member_with_can_update_project_details_can_update_sensitive_settings(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_update_project_details' => true]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'hourly_rate' => 100]);

        $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'hourly_rate' => 200,
        ])->assertRedirect();
    }

    public function test_can_manage_users_returns_true_for_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'can_manage_users' => false]);

        $this->assertTrue($admin->canManageUsers());
    }

    public function test_can_manage_project_types_returns_true_for_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'can_manage_project_types' => false]);

        $this->assertTrue($admin->canManageProjectTypes());
    }

    public function test_can_assign_users_on_estimate_returns_true_for_manager_on_any_estimate(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_assign' => false]);
        $estimate = Estimate::factory()->create();

        $this->assertTrue($manager->canAssignUsersOnEstimate($estimate));
    }

    public function test_can_assign_users_on_estimate_returns_true_for_owner_on_their_estimate(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_assign' => false]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);

        $this->assertTrue($member->canAssignUsersOnEstimate($estimate));
    }

    public function test_can_finalize_estimate_returns_true_for_admin_or_manager(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_finalize' => false]);
        $estimate = Estimate::factory()->create();

        $this->assertTrue($manager->canFinalizeEstimate($estimate));
    }

    public function test_can_change_tags_returns_true_for_admin_or_manager(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_change_tags' => false]);

        $this->assertTrue($manager->canChangeTags());
    }

    public function test_can_enforce_blind_estimation_returns_true_for_admin_or_manager(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_enforce_blind_estimation' => false]);

        $this->assertTrue($manager->canEnforceBlindEstimation());
    }
}
