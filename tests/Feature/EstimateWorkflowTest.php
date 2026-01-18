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

    public function test_manager_can_finalize_estimate()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $estimate = Estimate::factory()->create(['status' => 'draft']);

        $response = $this->actingAs($manager)->patch("/estimates/{$estimate->id}", [
            'status' => 'finalized',
        ]);
        $response->assertRedirect();
        $this->assertEquals('finalized', $estimate->fresh()->status);
    }

    public function test_manager_can_unlock_estimate()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $estimate = Estimate::factory()->create(['status' => 'finalized']);

        $response = $this->actingAs($manager)->patch("/estimates/{$estimate->id}", [
            'status' => 'draft',
        ]);
        $response->assertRedirect();
        $this->assertEquals('draft', $estimate->fresh()->status);
    }

    public function test_manager_cannot_access_user_management()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $response = $this->actingAs($manager)->get('/admin/users');
        $response->assertStatus(403);
    }

    public function test_manager_can_access_archived_estimates()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $estimate = Estimate::factory()->create(['status' => 'draft']);
        $estimate->delete();

        $response = $this->actingAs($manager)->get('/estimates/archived');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->has('estimates'));
    }

    public function test_manager_can_restore_archived_estimate()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $estimate = Estimate::factory()->create(['status' => 'draft']);
        $estimate->delete();

        $response = $this->actingAs($manager)->post("/estimates/{$estimate->id}/restore");
        $response->assertRedirect();
        $this->assertNull($estimate->fresh()->deleted_at);
    }

    public function test_member_cannot_finalize_estimate()
    {
        $member = User::factory()->create();
        $estimate = Estimate::factory()->create(['status' => 'draft']);

        $response = $this->actingAs($member)->patch("/estimates/{$estimate->id}", [
            'status' => 'finalized',
        ]);
        $response->assertStatus(403);
    }

    public function test_member_cannot_unlock_estimate()
    {
        $member = User::factory()->create();
        $estimate = Estimate::factory()->create(['status' => 'finalized']);

        $response = $this->actingAs($member)->patch("/estimates/{$estimate->id}", [
            'status' => 'draft',
        ]);
        $response->assertStatus(403);
    }

    public function test_member_cannot_access_archived_estimates()
    {
        $member = User::factory()->create();

        $response = $this->actingAs($member)->get('/estimates/archived');
        $response->assertStatus(403);
    }

    public function test_member_cannot_restore_archived_estimate()
    {
        $member = User::factory()->create();
        $estimate = Estimate::factory()->create(['status' => 'draft']);
        $estimate->delete();

        $response = $this->actingAs($member)->post("/estimates/{$estimate->id}/restore");
        $response->assertStatus(403);
    }

    public function test_member_cannot_access_user_management()
    {
        $member = User::factory()->create();

        $response = $this->actingAs($member)->get('/admin/users');
        $response->assertStatus(403);
    }

    public function test_admin_can_finalize_estimate()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $estimate = Estimate::factory()->create(['status' => 'draft']);

        $response = $this->actingAs($admin)->patch("/estimates/{$estimate->id}", [
            'status' => 'finalized',
        ]);
        $response->assertRedirect();
        $this->assertEquals('finalized', $estimate->fresh()->status);
    }

    public function test_admin_can_unlock_estimate()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $estimate = Estimate::factory()->create(['status' => 'finalized']);

        $response = $this->actingAs($admin)->patch("/estimates/{$estimate->id}", [
            'status' => 'draft',
        ]);
        $response->assertRedirect();
        $this->assertEquals('draft', $estimate->fresh()->status);
    }

    public function test_admin_can_access_user_management()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $response = $this->actingAs($admin)->get('/admin/users');
        $response->assertOk();
    }

    public function test_admin_can_access_archived_estimates()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $estimate = Estimate::factory()->create(['status' => 'draft']);
        $estimate->delete();

        $response = $this->actingAs($admin)->get('/estimates/archived');
        $response->assertOk();
    }

    public function test_admin_can_restore_archived_estimate()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $estimate = Estimate::factory()->create(['status' => 'draft']);
        $estimate->delete();

        $response = $this->actingAs($admin)->post("/estimates/{$estimate->id}/restore");
        $response->assertRedirect();
        $this->assertNull($estimate->fresh()->deleted_at);
    }

    public function test_member_cannot_modify_finalized_estimate()
    {
        $member = User::factory()->create();
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $otherUser->id, 'status' => 'finalized']);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($member)->patch("/rows/{$row->id}", [
            'title' => 'Hacked Title',
        ]);
        $response->assertStatus(403);
    }

    public function test_member_can_delete_own_draft_estimate()
    {
        $member = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'status' => 'draft']);

        $response = $this->actingAs($member)->delete("/estimates/{$estimate->id}");
        $response->assertRedirect();
        $this->assertNotNull($estimate->fresh()->deleted_at);
    }

    public function test_member_cannot_delete_others_estimate()
    {
        $member = User::factory()->create();
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $otherUser->id, 'status' => 'draft']);

        $response = $this->actingAs($member)->delete("/estimates/{$estimate->id}");
        $response->assertStatus(403);
    }

    public function test_manager_can_delete_any_estimate()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $otherUser->id, 'status' => 'draft']);

        $response = $this->actingAs($manager)->delete("/estimates/{$estimate->id}");
        $response->assertRedirect();
        $this->assertNotNull($estimate->fresh()->deleted_at);
    }

    public function test_manager_can_delete_finalized_estimate()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $otherUser->id, 'status' => 'finalized']);

        $response = $this->actingAs($manager)->delete("/estimates/{$estimate->id}");
        $response->assertRedirect();
        $this->assertNotNull($estimate->fresh()->deleted_at);
    }

    public function test_user_with_role_admin_is_admin_regardless_of_email()
    {
        $user = User::factory()->create([
            'email' => 'random@example.com',
            'role' => 'admin',
        ]);

        $this->assertTrue($user->isAdmin());
        $this->assertTrue($user->isAdminOrManager());
    }

    public function test_user_with_role_manager_is_manager_regardless_of_email()
    {
        $user = User::factory()->create([
            'email' => 'random@example.com',
            'role' => 'manager',
        ]);

        $this->assertTrue($user->isManager());
        $this->assertTrue($user->isAdminOrManager());
        $this->assertFalse($user->isAdmin());
    }

    public function test_user_without_role_column_has_member_default()
    {
        $user = User::factory()->create([
            'email' => 'random@example.com',
            'role' => 'member',
        ]);

        $this->assertFalse($user->isAdmin());
        $this->assertFalse($user->isManager());
        $this->assertFalse($user->isAdminOrManager());
    }

    public function test_manager_can_update_estimate_settings()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $estimate = Estimate::factory()->create([
            'hourly_rate' => 100,
            'buffer_factor' => 1.0,
            'is_blind' => false,
        ]);

        $response = $this->actingAs($manager)->patch("/estimates/{$estimate->id}", [
            'hourly_rate' => 200,
            'buffer_factor' => 1.5,
            'is_blind' => true,
        ]);

        $response->assertRedirect();
        $this->assertEquals(200, $estimate->fresh()->hourly_rate);
        $this->assertEquals(1.5, $estimate->fresh()->buffer_factor);
        $this->assertTrue($estimate->fresh()->is_blind);
    }

    public function test_member_can_submit_input_during_blind_mode()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['is_blind' => true, 'status' => 'draft']);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($user)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => 4,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $user->id,
        ]);
    }

    public function test_manager_can_edit_any_row_title()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $otherUser->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id, 'title' => 'Original Title']);

        $response = $this->actingAs($manager)->patch("/rows/{$row->id}", [
            'title' => 'Manager Updated Title',
        ]);

        $response->assertRedirect();
        $this->assertEquals('Manager Updated Title', $row->fresh()->title);
    }

    public function test_admin_can_delete_manager_user()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($admin)->delete("/admin/users/{$manager->id}");
        $response->assertRedirect();
        $this->assertNull($manager->fresh());
    }

    public function test_admin_can_deactivate_manager_user()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $manager = User::factory()->create(['role' => 'manager', 'is_active' => true]);

        $response = $this->actingAs($admin)->patch("/admin/users/{$manager->id}", [
            'is_active' => false,
        ]);

        $response->assertRedirect();
        $this->assertEquals(0, $manager->fresh()->is_active);
    }

    public function test_manager_cannot_deactivate_admin_user()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $response = $this->actingAs($manager)->patch("/admin/users/{$admin->id}", [
            'is_active' => false,
        ]);
        $response->assertStatus(403);
        $this->assertEquals(1, $admin->fresh()->is_active);
    }

    public function test_manager_cannot_delete_admin_user()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($manager)->delete("/admin/users/{$admin->id}");
        $response->assertStatus(403);
        $this->assertNotNull($admin->fresh());
    }

    public function test_admin_can_access_estimate_created_by_manager()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $estimate = Estimate::factory()->create(['user_id' => $manager->id]);

        $response = $this->actingAs($admin)->get("/estimates/{$estimate->id}");
        $response->assertOk();
    }

    public function test_manager_can_access_estimate_created_by_member()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $member = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $member->id]);

        $response = $this->actingAs($manager)->get("/estimates/{$estimate->id}");
        $response->assertOk();
    }

    public function test_admin_can_promote_member_to_manager()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($admin)->patch("/admin/users/{$member->id}", [
            'role' => 'manager',
        ]);

        $response->assertRedirect();
        $this->assertEquals('manager', $member->fresh()->role);
    }

    public function test_admin_can_demote_manager_to_member()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($admin)->patch("/admin/users/{$manager->id}", [
            'role' => 'member',
        ]);

        $response->assertRedirect();
        $this->assertEquals('member', $manager->fresh()->role);
    }

    public function test_admin_can_create_user_with_manager_role()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $response = $this->actingAs($admin)->post('/admin/users', [
            'name' => 'New Manager',
            'email' => 'newmanager@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'manager',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'email' => 'newmanager@example.com',
            'role' => 'manager',
        ]);
    }

    public function test_admin_cannot_demote_last_admin()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $response = $this->actingAs($admin)->patch("/admin/users/{$admin->id}", [
            'role' => 'member',
        ]);

        $response->assertSessionHasErrors(['role']);
        $this->assertEquals('admin', $admin->fresh()->role);
    }

    public function test_manager_cannot_change_user_roles()
    {
        $managerEmail = config('estimates.manager_email');
        $manager = User::factory()->create(['email' => $managerEmail, 'role' => 'manager']);

        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($manager)->patch("/admin/users/{$member->id}", [
            'role' => 'admin',
        ]);

        $response->assertStatus(403);
        $this->assertEquals('member', $member->fresh()->role);
    }

    public function test_member_cannot_change_user_roles()
    {
        $member = User::factory()->create(['role' => 'member']);

        $otherMember = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->patch("/admin/users/{$otherMember->id}", [
            'role' => 'manager',
        ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_promote_member_to_admin()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($admin)->patch("/admin/users/{$member->id}", [
            'role' => 'admin',
        ]);

        $response->assertRedirect();
        $this->assertEquals('admin', $member->fresh()->role);
    }

    public function test_admin_can_demote_admin_to_manager()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);

        $otherAdmin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->patch("/admin/users/{$otherAdmin->id}", [
            'role' => 'manager',
        ]);

        $response->assertRedirect();
        $this->assertEquals('manager', $otherAdmin->fresh()->role);
    }
}
