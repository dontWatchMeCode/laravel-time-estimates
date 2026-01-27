<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ManagerUserRestrictionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_can_only_view_members_in_user_list(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member1 = User::factory()->create(['role' => 'member']);
        $member2 = User::factory()->create(['role' => 'member']);
        $otherManager = User::factory()->create(['role' => 'manager']);
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($manager)->get(route('admin.users.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->count('users', 2)
        );
        $this->assertDatabaseHas('users', ['id' => $member1->id, 'role' => 'member']);
        $this->assertDatabaseHas('users', ['id' => $member2->id, 'role' => 'member']);
        $this->assertDatabaseHas('users', ['id' => $otherManager->id, 'role' => 'manager']);
        $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => 'admin']);
    }

    public function test_manager_cannot_create_users_with_manager_role(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);

        $response = $this->actingAs($manager)->post(route('admin.users.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'manager',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasErrors(['role']);
        $this->assertDatabaseMissing('users', [
            'email' => 'test@example.com',
        ]);
    }

    public function test_manager_cannot_create_users_with_admin_role(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);

        $response = $this->actingAs($manager)->post(route('admin.users.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'admin',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasErrors(['role']);
        $this->assertDatabaseMissing('users', [
            'email' => 'test@example.com',
        ]);
    }

    public function test_manager_can_create_users_with_member_role(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);

        $response = $this->actingAs($manager)->post(route('admin.users.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'member',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com',
            'role' => 'member',
        ]);
    }

    public function test_manager_cannot_update_other_managers(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $otherManager = User::factory()->create(['role' => 'manager', 'name' => 'Old Name']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $otherManager), [
            'name' => 'New Name',
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('users', [
            'id' => $otherManager->id,
            'name' => 'Old Name',
        ]);
    }

    public function test_manager_cannot_update_admins(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $admin = User::factory()->create(['role' => 'admin', 'name' => 'Old Name']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $admin), [
            'name' => 'New Name',
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'name' => 'Old Name',
        ]);
    }

    public function test_manager_cannot_promote_member_to_manager(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $member), [
            'role' => 'manager',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasErrors(['role']);
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'role' => 'member',
        ]);
    }

    public function test_manager_cannot_promote_member_to_admin(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $member), [
            'role' => 'admin',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasErrors(['role']);
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'role' => 'member',
        ]);
    }

    public function test_manager_can_update_normal_member_users(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member', 'name' => 'Old Name']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $member), [
            'name' => 'New Name',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'name' => 'New Name',
        ]);
    }

    public function test_manager_can_deactivate_members(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $member), [
            'is_active' => false,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'is_active' => false,
        ]);
    }

    public function test_manager_cannot_deactivate_other_managers(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $otherManager = User::factory()->create(['role' => 'manager', 'is_active' => true]);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $otherManager), [
            'is_active' => false,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('users', [
            'id' => $otherManager->id,
            'is_active' => true,
        ]);
    }

    public function test_manager_cannot_deactivate_admins(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $admin), [
            'is_active' => false,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'is_active' => true,
        ]);
    }

    public function test_manager_can_update_member_emails(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member', 'email' => 'old@example.com']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $member), [
            'email' => 'new@example.com',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'email' => 'new@example.com',
        ]);
    }

    public function test_manager_cannot_modify_other_managers_email(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $otherManager = User::factory()->create(['role' => 'manager', 'email' => 'old@example.com']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $otherManager), [
            'email' => 'new@example.com',
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('users', [
            'id' => $otherManager->id,
            'email' => 'old@example.com',
        ]);
    }

    public function test_manager_cannot_modify_admins_email(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $admin = User::factory()->create(['role' => 'admin', 'email' => 'old@example.com']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $admin), [
            'email' => 'new@example.com',
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'email' => 'old@example.com',
        ]);
    }

    public function test_manager_with_can_manage_users_can_create_users(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);

        $response = $this->actingAs($manager)->post(route('admin.users.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'member',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com',
        ]);
    }

    public function test_manager_with_can_manage_users_can_update_users(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member', 'name' => 'Old Name']);

        $response = $this->actingAs($manager)->patch(route('admin.users.update', $member), [
            'name' => 'New Name',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'name' => 'New Name',
        ]);
    }

    public function test_manager_can_send_password_reset_emails_to_members(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($manager)->post(route('admin.users.send-password-reset', $member));

        $response->assertRedirect();
    }

    public function test_manager_cannot_send_password_reset_emails_to_managers(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $otherManager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($manager)->post(route('admin.users.send-password-reset', $otherManager));

        $response->assertForbidden();
    }

    public function test_manager_cannot_send_password_reset_emails_to_admins(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($manager)->post(route('admin.users.send-password-reset', $admin));

        $response->assertForbidden();
    }

    public function test_member_with_can_manage_users_cannot_access_users(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_manage_users' => true]);
        $otherMember = User::factory()->create(['role' => 'member']);

        $this->actingAs($member)->get(route('admin.users.index'))->assertForbidden();
        $this->actingAs($member)->post(route('admin.users.store'), [
            'name' => 'Test',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'member',
        ])->assertForbidden();
        $this->actingAs($member)->patch(route('admin.users.update', $otherMember), [
            'name' => 'New Name',
        ])->assertForbidden();
        $this->actingAs($member)->delete(route('admin.users.destroy', $otherMember))->assertForbidden();
    }

    public function test_manager_can_impersonate_members(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $member = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($manager)->post(route('admin.impersonate.start', $member));

        $response->assertRedirect();
    }

    public function test_manager_cannot_impersonate_managers(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $otherManager = User::factory()->create(['role' => 'manager', 'is_active' => true]);

        $response = $this->actingAs($manager)->post(route('admin.impersonate.start', $otherManager));

        $response->assertForbidden();
    }

    public function test_manager_cannot_impersonate_admins(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true]);
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $response = $this->actingAs($manager)->post(route('admin.impersonate.start', $admin));

        $response->assertForbidden();
    }

    public function test_admin_can_view_all_users(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);
        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($admin)->get(route('admin.users.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->count('users', 3)
        );
        $this->assertDatabaseHas('users', ['id' => $member->id, 'role' => 'member']);
        $this->assertDatabaseHas('users', ['id' => $manager->id, 'role' => 'manager']);
        $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => 'admin']);
    }

    public function test_admin_can_update_any_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $manager = User::factory()->create(['role' => 'manager', 'name' => 'Old Name']);

        $response = $this->actingAs($admin)->patch(route('admin.users.update', $manager), [
            'name' => 'New Name',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $manager->id,
            'name' => 'New Name',
        ]);
    }

    public function test_admin_can_deactivate_other_users(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)->patch(route('admin.users.update', $member), [
            'is_active' => false,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'is_active' => false,
        ]);
    }

    public function test_admin_can_change_user_roles(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($admin)->patch(route('admin.users.update', $member), [
            'role' => 'manager',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $member->id,
            'role' => 'manager',
        ]);
    }
}
