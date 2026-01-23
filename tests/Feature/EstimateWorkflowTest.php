<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Models\Tag;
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

    public function test_any_authenticated_user_can_duplicate_rough_estimate()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create(['estimate_type' => 'rough', 'title' => 'Rough Project']);
        $row = EstimateRow::factory()->create(['estimate_id' => $roughEstimate->id, 'title' => 'Task 1']);
        EstimateInput::factory()->create(['estimate_row_id' => $row->id, 'hours_from' => 5, 'hours_to' => 10]);

        $response = $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'title' => 'Rough Project (Detail)',
            'estimate_type' => 'detailed',
            'user_id' => $user->id,
            'parent_estimate_id' => $roughEstimate->id,
            'status' => 'draft',
        ]);
    }

    public function test_duplicate_copies_all_rows_and_inputs()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create(['estimate_type' => 'rough']);
        $row1 = EstimateRow::factory()->create(['estimate_id' => $roughEstimate->id, 'title' => 'Task 1']);
        $row2 = EstimateRow::factory()->create(['estimate_id' => $roughEstimate->id, 'title' => 'Task 2']);

        EstimateInput::factory()->create([
            'estimate_row_id' => $row1->id,
            'hours_from' => 5,
            'hours_to' => 10,
            'confidence' => 4,
        ]);

        EstimateInput::factory()->create([
            'estimate_row_id' => $row2->id,
            'hours_from' => 2,
            'hours_to' => 4,
            'confidence' => 3,
        ]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $newEstimate = Estimate::where('title', $roughEstimate->title.' (Detail)')->first();

        $this->assertEquals(2, $newEstimate->rows->count());
        $this->assertEquals('Task 1', $newEstimate->rows[0]->title);
        $this->assertEquals('Task 2', $newEstimate->rows[1]->title);

        $this->assertEquals(1, $newEstimate->rows[0]->inputs->count());
        $this->assertEquals(5, $newEstimate->rows[0]->inputs[0]->hours_from);
        $this->assertEquals(10, $newEstimate->rows[0]->inputs[0]->hours_to);
        $this->assertEquals(4, $newEstimate->rows[0]->inputs[0]->confidence);

        $this->assertEquals(1, $newEstimate->rows[1]->inputs->count());
        $this->assertEquals(2, $newEstimate->rows[1]->inputs[0]->hours_from);
        $this->assertEquals(4, $newEstimate->rows[1]->inputs[0]->hours_to);
        $this->assertEquals(3, $newEstimate->rows[1]->inputs[0]->confidence);
    }

    public function test_duplicate_copies_tags()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create(['estimate_type' => 'rough']);
        $tag1 = Tag::factory()->create(['name' => 'Urgent']);
        $tag2 = Tag::factory()->create(['name' => 'Web']);
        $roughEstimate->tags()->attach([$tag1->id, $tag2->id]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $newEstimate = Estimate::where('title', $roughEstimate->title.' (Detail)')->first();

        $this->assertEquals(2, $newEstimate->tags->count());
        $this->assertEquals('Urgent', $newEstimate->tags[0]->name);
        $this->assertEquals('Web', $newEstimate->tags[1]->name);
    }

    public function test_duplicate_preserves_project_type()
    {
        $user = User::factory()->create();
        $projectType = \App\Models\ProjectType::factory()->create(['name' => 'Website']);
        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'project_type_id' => $projectType->id,
        ]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $newEstimate = Estimate::where('title', $roughEstimate->title.' (Detail)')->first();

        $this->assertEquals($projectType->id, $newEstimate->project_type_id);
    }

    public function test_duplicate_sets_correct_attributes()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'status' => 'draft',
            'is_blind' => true,
            'buffer_factor' => 1.5,
            'hourly_rate' => 150,
        ]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $newEstimate = Estimate::where('title', $roughEstimate->title.' (Detail)')->first();

        $this->assertEquals('detailed', $newEstimate->estimate_type);
        $this->assertEquals('draft', $newEstimate->status);
        $this->assertEquals($user->id, $newEstimate->user_id);
        $this->assertEquals($roughEstimate->id, $newEstimate->parent_estimate_id);
        $this->assertTrue($newEstimate->is_blind);
        $this->assertEquals(1.5, $newEstimate->buffer_factor);
        $this->assertEquals(150, $newEstimate->hourly_rate);
    }

    public function test_duplicate_only_works_for_rough_estimates()
    {
        $user = User::factory()->create();
        $detailedEstimate = Estimate::factory()->create(['estimate_type' => 'detailed']);

        $response = $this->actingAs($user)->post("/estimates/{$detailedEstimate->id}/duplicate");

        $response->assertStatus(400);
    }

    public function test_guest_cannot_duplicate_estimate()
    {
        $roughEstimate = Estimate::factory()->create(['estimate_type' => 'rough']);

        $response = $this->post("/estimates/{$roughEstimate->id}/duplicate");

        $response->assertRedirect(route('login'));
    }

    public function test_duplicate_creates_new_estimates_for_different_users()
    {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();
        $roughEstimate = Estimate::factory()->create(['estimate_type' => 'rough']);

        $this->actingAs($user1)->post("/estimates/{$roughEstimate->id}/duplicate");
        $this->actingAs($user2)->post("/estimates/{$roughEstimate->id}/duplicate");

        $this->assertEquals(1, Estimate::where('user_id', $user1->id)->where('estimate_type', 'detailed')->count());
        $this->assertEquals(1, Estimate::where('user_id', $user2->id)->where('estimate_type', 'detailed')->count());
    }

    public function test_detailed_estimate_shows_parent_in_version_history()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'title' => 'Parent Rough Estimate',
            'user_id' => $user->id,
        ]);

        $response = $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");
        $detailedEstimate = Estimate::where('title', 'Parent Rough Estimate (Detail)')->first();

        $response = $this->actingAs($user)->get("/estimates/{$detailedEstimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimate.parent')
            ->where('estimate.parent.id', $roughEstimate->id)
            ->where('estimate.parent.title', 'Parent Rough Estimate')
        );
    }

    public function test_rough_estimate_shows_children_in_version_history()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'title' => 'Main Rough Estimate',
            'user_id' => $user->id,
        ]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");
        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $response = $this->actingAs($user)->get("/estimates/{$roughEstimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimate.children')
            ->where('estimate.children', fn ($children) => count($children) === 2)
        );
    }

    public function test_soft_deleted_parent_is_not_shown()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'title' => 'Deleted Parent',
        ]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");
        $detailedEstimate = Estimate::where('title', 'Deleted Parent (Detail)')->first();

        $roughEstimate->delete();

        $response = $this->actingAs($user)->get("/estimates/{$detailedEstimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimate.parent', null)
        );
    }

    public function test_soft_deleted_children_are_not_shown()
    {
        $user = User::factory()->create();
        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'user_id' => $user->id,
        ]);

        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");
        $this->actingAs($user)->post("/estimates/{$roughEstimate->id}/duplicate");

        $children = $roughEstimate->fresh()->children;
        $child1 = $children[0];
        $child2 = $children[1];

        $child1->delete();

        $response = $this->actingAs($user)->get("/estimates/{$roughEstimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimate.children')
            ->where('estimate.children', fn ($children) => count($children) === 1 && $children[0]['id'] === $child2->id)
        );
    }

    public function test_version_history_loads_without_parent_or_children()
    {
        $user = User::factory()->create();
        $standaloneEstimate = Estimate::factory()->create([
            'estimate_type' => 'detailed',
            'title' => 'Standalone Estimate',
            'parent_estimate_id' => null,
            'user_id' => $user->id,
        ]);

        $response = $this->actingAs($user)->get("/estimates/{$standaloneEstimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimate.parent', null)
            ->where('estimate.children', fn ($children) => count($children) === 0)
        );
    }

    public function test_user_can_view_other_users_parent_estimate()
    {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $roughEstimate = Estimate::factory()->create([
            'estimate_type' => 'rough',
            'user_id' => $user1->id,
        ]);

        $this->actingAs($user1)->post("/estimates/{$roughEstimate->id}/duplicate");
        $detailedEstimate = Estimate::where('title', $roughEstimate->title.' (Detail)')->first();

        $response = $this->actingAs($user2)->get("/estimates/{$detailedEstimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimate.parent')
            ->where('estimate.parent.id', $roughEstimate->id)
        );
    }

    public function test_user_can_create_tag()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/tags', [
            'name' => 'New Tag',
        ]);

        $response->assertJsonStructure(['tag']);
        $this->assertDatabaseHas('tags', [
            'name' => 'New Tag',
        ]);
    }

    public function test_guest_cannot_create_tag()
    {
        $response = $this->post('/tags', [
            'name' => 'Guest Tag',
        ]);

        $response->assertRedirect(route('login'));
        $this->assertDatabaseMissing('tags', [
            'name' => 'Guest Tag',
        ]);
    }

    public function test_tag_name_must_be_unique()
    {
        $user = User::factory()->create();
        \App\Models\Tag::factory()->create(['name' => 'Existing Tag']);

        $response = $this->actingAs($user)->post('/tags', [
            'name' => 'Existing Tag',
        ]);

        $response->assertSessionHasErrors(['name']);
    }

    public function test_user_can_add_tags_to_estimate()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $tag1 = \App\Models\Tag::factory()->create(['name' => 'Tag 1']);
        $tag2 = \App\Models\Tag::factory()->create(['name' => 'Tag 2']);

        $response = $this->actingAs($user)->patch("/estimates/{$estimate->id}", [
            'tags' => [$tag1->id, $tag2->id],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_tag', [
            'estimate_id' => $estimate->id,
            'tag_id' => $tag1->id,
        ]);
        $this->assertDatabaseHas('estimate_tag', [
            'estimate_id' => $estimate->id,
            'tag_id' => $tag2->id,
        ]);
    }

    public function test_user_can_remove_tags_from_estimate()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $tag1 = \App\Models\Tag::factory()->create(['name' => 'Tag 1']);
        $tag2 = \App\Models\Tag::factory()->create(['name' => 'Tag 2']);
        $estimate->tags()->attach([$tag1->id, $tag2->id]);

        $response = $this->actingAs($user)->patch("/estimates/{$estimate->id}", [
            'tags' => [$tag1->id],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimate_tag', [
            'estimate_id' => $estimate->id,
            'tag_id' => $tag1->id,
        ]);
        $this->assertDatabaseMissing('estimate_tag', [
            'estimate_id' => $estimate->id,
            'tag_id' => $tag2->id,
        ]);
    }

    public function test_tags_are_loaded_on_estimate_page()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create();
        $tag = \App\Models\Tag::factory()->create(['name' => 'Test Tag']);
        $estimate->tags()->attach($tag->id);

        $response = $this->actingAs($user)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimate.tags')
            ->where('estimate.tags.0.name', 'Test Tag')
        );
    }

    public function test_all_tags_are_loaded_on_estimate_page()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create();
        \App\Models\Tag::factory()->count(3)->create();

        $response = $this->actingAs($user)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('tags')
            ->where('tags', fn ($tags) => count($tags) === 3)
        );
    }

    public function test_member_cannot_modify_tags_on_finalized_estimate()
    {
        $member = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'status' => 'finalized']);
        $tag = \App\Models\Tag::factory()->create();

        $response = $this->actingAs($member)->patch("/estimates/{$estimate->id}", [
            'tags' => [$tag->id],
        ]);

        $response->assertStatus(403);
        $this->assertDatabaseMissing('estimate_tag', [
            'estimate_id' => $estimate->id,
            'tag_id' => $tag->id,
        ]);
    }

    public function test_tags_index_returns_tags_with_estimates_count()
    {
        $user = User::factory()->create();
        $tag1 = \App\Models\Tag::factory()->create(['name' => 'Urgent']);
        $tag2 = \App\Models\Tag::factory()->create(['name' => 'Web']);

        Estimate::factory()->create(['user_id' => $user->id])->tags()->attach($tag1->id);
        Estimate::factory()->create(['user_id' => $user->id])->tags()->attach($tag1->id);
        Estimate::factory()->create(['user_id' => $user->id])->tags()->attach($tag2->id);

        $response = $this->actingAs($user)->get('/tags');

        $response->assertOk();
        $response->assertJsonStructure([
            'tags' => [
                '*' => ['id', 'name', 'estimates_count'],
            ],
        ]);
    }

    public function test_tag_can_be_deleted()
    {
        $user = User::factory()->create();
        $tag = \App\Models\Tag::factory()->create(['name' => 'ToDelete']);

        $response = $this->actingAs($user)->delete('/tags/'.$tag->id);

        $response->assertJson(['success' => true]);
        $this->assertDatabaseMissing('tags', [
            'id' => $tag->id,
        ]);
    }

    public function test_guest_cannot_delete_tag()
    {
        $tag = \App\Models\Tag::factory()->create();

        $response = $this->delete('/tags/'.$tag->id);

        $response->assertRedirect(route('login'));
    }

    public function test_tags_are_loaded_on_estimate_page_with_counts()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create();
        $tag = \App\Models\Tag::factory()->create(['name' => 'Test Tag']);
        $estimate->tags()->attach($tag->id);

        $response = $this->actingAs($user)->get("/estimates/{$estimate->id}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('tags')
            ->where('tags', fn ($tags) => count($tags) === 1 && isset($tags[0]['estimates_count']))
        );
    }

    public function test_estimates_index_can_be_filtered_by_tag()
    {
        $user = User::factory()->create();
        $tag1 = \App\Models\Tag::factory()->create(['name' => 'Urgent']);
        $tag2 = \App\Models\Tag::factory()->create(['name' => 'Web']);

        $estimate1 = Estimate::factory()->create(['user_id' => $user->id]);
        $estimate1->tags()->attach($tag1->id);

        $estimate2 = Estimate::factory()->create(['user_id' => $user->id]);
        $estimate2->tags()->attach($tag2->id);

        $response = $this->actingAs($user)->get('/estimates?tag_id='.$tag1->id);

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimates')
            ->where('estimates', fn ($estimates) => count($estimates) === 1 && $estimates[0]['id'] === $estimate1->id)
        );
    }

    public function test_estimates_index_can_be_filtered_by_project_type()
    {
        $user = User::factory()->create();
        $type1 = \App\Models\ProjectType::factory()->create(['name' => 'Website']);
        $type2 = \App\Models\ProjectType::factory()->create(['name' => 'Mobile']);

        $estimate1 = Estimate::factory()->create(['user_id' => $user->id, 'project_type_id' => $type1->id]);
        $estimate2 = Estimate::factory()->create(['user_id' => $user->id, 'project_type_id' => $type2->id]);

        $response = $this->actingAs($user)->get('/estimates?project_type_id='.$type1->id);

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimates')
            ->where('estimates', fn ($estimates) => count($estimates) === 1 && $estimates[0]['id'] === $estimate1->id)
        );
    }

    public function test_estimates_index_loads_all_filters()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/estimates');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('filters')
        );
    }

    public function test_estimates_index_shows_tags_in_table()
    {
        $user = User::factory()->create();
        $tag = \App\Models\Tag::factory()->create(['name' => 'Test Tag']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $estimate->tags()->attach($tag->id);

        $response = $this->actingAs($user)->get('/estimates');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('estimates')
            ->where('estimates', fn ($estimates) => count($estimates) === 1 && isset($estimates[0]['tags']))
        );
    }

    public function test_filtering_without_tag_returns_all_estimates()
    {
        $user = User::factory()->create();
        $tag = \App\Models\Tag::factory()->create(['name' => 'Test']);

        $estimate1 = Estimate::factory()->create(['user_id' => $user->id]);
        $estimate1->tags()->attach($tag->id);

        $estimate2 = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->get('/estimates');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimates', fn ($estimates) => count($estimates) === 2)
        );
    }

    public function test_clearing_tag_filter_returns_all_estimates()
    {
        $user = User::factory()->create();
        $tag = \App\Models\Tag::factory()->create(['name' => 'Test']);

        $estimate1 = Estimate::factory()->create(['user_id' => $user->id]);
        $estimate1->tags()->attach($tag->id);

        $estimate2 = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->get('/estimates?tag_id='.$tag->id);
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimates', fn ($estimates) => count($estimates) === 1)
        );

        $response = $this->actingAs($user)->get('/estimates');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimates', fn ($estimates) => count($estimates) === 2)
        );
    }

    public function test_clearing_project_type_filter_returns_all_estimates()
    {
        $user = User::factory()->create();
        $type1 = \App\Models\ProjectType::factory()->create(['name' => 'Website']);
        $type2 = \App\Models\ProjectType::factory()->create(['name' => 'Mobile']);

        $estimate1 = Estimate::factory()->create(['user_id' => $user->id, 'project_type_id' => $type1->id]);
        $estimate2 = Estimate::factory()->create(['user_id' => $user->id, 'project_type_id' => $type2->id]);

        $response = $this->actingAs($user)->get('/estimates?project_type_id='.$type1->id);
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimates', fn ($estimates) => count($estimates) === 1)
        );

        $response = $this->actingAs($user)->get('/estimates');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('estimates', fn ($estimates) => count($estimates) === 2)
        );
    }
}
