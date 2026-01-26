<?php

namespace Tests\Feature;

use App\Enums\EstimateStatus;
use App\Models\Estimate;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ManagerImplicitPermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_without_can_assign_can_assign_users_on_any_estimate(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_assign' => false,
        ]);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create();

        $this->assertTrue($manager->canAssignUsersOnEstimate($estimate));
    }

    public function test_manager_without_can_finalize_can_finalize_any_estimate(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_finalize' => false,
        ]);
        $estimate = Estimate::factory()->create(['title' => 'Test']);

        $this->assertTrue($manager->canFinalizeEstimate($estimate));
    }

    public function test_manager_without_can_finalize_can_unfinalize_any_estimate(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_finalize' => false,
        ]);
        $estimate = Estimate::factory()->create(['title' => 'Test']);

        $this->assertTrue($manager->canUnfinalizeEstimate($estimate));
    }

    public function test_manager_without_can_change_tags_can_delete_tags(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_change_tags' => false,
        ]);
        $tag = Tag::factory()->create();

        $this->assertTrue($manager->canChangeTags());
    }

    public function test_manager_without_can_enforce_blind_estimation_can_enforce_blind_mode(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_enforce_blind_estimation' => false,
        ]);

        $this->assertTrue($manager->canEnforceBlindEstimation());
    }

    public function test_manager_without_can_update_project_details_can_update_any_estimate(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_update_project_details' => false,
        ]);
        $estimate = Estimate::factory()->create();

        $this->assertTrue($manager->canUpdateProjectDetails($estimate));
    }

    public function test_user_controller_only_saves_manager_permissions_when_creating_manager(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post(route('admin.users.store'), [
            'name' => 'Test Manager',
            'email' => 'manager@test.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'manager',
            'can_manage_users' => true,
            'can_manage_project_types' => true,
            'can_assign' => false,
            'can_finalize' => false,
            'can_change_tags' => false,
            'can_enforce_blind_estimation' => false,
            'can_update_project_details' => false,
        ]);

        $response->assertRedirect();
        $manager = User::where('email', 'manager@test.com')->first();

        $this->assertTrue($manager->can_manage_users);
        $this->assertTrue($manager->can_manage_project_types);
        $this->assertFalse($manager->can_assign);
        $this->assertFalse($manager->can_finalize);
        $this->assertFalse($manager->can_change_tags);
        $this->assertFalse($manager->can_enforce_blind_estimation);
        $this->assertFalse($manager->can_update_project_details);
    }

    public function test_user_controller_only_saves_member_permissions_when_creating_member(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post(route('admin.users.store'), [
            'name' => 'Test Member',
            'email' => 'member@test.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'member',
            'can_manage_users' => false,
            'can_manage_project_types' => false,
            'can_assign' => true,
            'can_finalize' => true,
            'can_change_tags' => true,
            'can_enforce_blind_estimation' => true,
            'can_update_project_details' => true,
        ]);

        $response->assertRedirect();
        $member = User::where('email', 'member@test.com')->first();

        $this->assertTrue($member->can_assign);
        $this->assertTrue($member->can_finalize);
        $this->assertTrue($member->can_change_tags);
        $this->assertTrue($member->can_enforce_blind_estimation);
        $this->assertTrue($member->can_update_project_details);
    }

    public function test_user_controller_updates_permissions_based_on_role(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);

        $this->actingAs($admin)->patch(route('admin.users.update', $member->id), [
            'role' => 'manager',
            'can_manage_users' => true,
            'can_manage_project_types' => true,
        ]);

        $member->refresh();

        $this->assertEquals('manager', $member->role);
        $this->assertTrue($member->can_manage_users);
        $this->assertTrue($member->can_manage_project_types);
        $this->assertFalse($member->can_assign);
        $this->assertFalse($member->can_finalize);
        $this->assertFalse($member->can_change_tags);
        $this->assertFalse($member->can_enforce_blind_estimation);
        $this->assertFalse($member->can_update_project_details);
    }

    public function test_manager_can_assign_users_via_controller(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $manager = User::factory()->create(['role' => 'manager', 'can_assign' => false]);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create();

        $this->actingAs($admin)->post(route('estimates.assign', $estimate), [
            'user_id' => $otherUser->id,
        ])->assertRedirect();

        $this->actingAs($manager)->post(route('estimates.assign', $estimate), [
            'user_id' => $otherUser->id,
        ])->assertRedirect();
    }

    public function test_manager_can_finalize_estimate_via_controller(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $manager = User::factory()->create(['role' => 'manager', 'can_finalize' => false]);
        $estimate = Estimate::factory()->create(['title' => 'Test']);

        $this->actingAs($manager)->patch(route('estimates.update', $estimate), [
            'status' => 'finalized',
            'title' => 'Test',
        ])->assertRedirect();

        $estimate->refresh();
        $this->assertEquals(EstimateStatus::Finalized, $estimate->status);
    }

    public function test_manager_can_delete_tag_via_controller(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_change_tags' => false]);
        $tag = Tag::factory()->create();

        $this->actingAs($manager)->delete(route('tags.destroy', $tag))->assertJson([
            'success' => true,
        ]);
    }

    public function test_member_can_assign_users_if_permission_enabled(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_assign' => true]);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);

        $this->actingAs($member)->post(route('estimates.assign', $estimate), [
            'user_id' => $otherUser->id,
        ])->assertRedirect();
    }

    public function test_member_without_can_assign_cannot_assign_users(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_assign' => false]);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create();

        $this->actingAs($member)->post(route('estimates.assign', $estimate), [
            'user_id' => $otherUser->id,
        ])->assertForbidden();
    }
}
