<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserDeleteTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_delete_other_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)->delete(route('admin.users.destroy', $user->id));

        $response->assertRedirect();
        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    public function test_admin_cannot_delete_themselves(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $response = $this->actingAs($admin)->delete(route('admin.users.destroy', $admin->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_manager_with_can_manage_users_cannot_delete_users(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => true, 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($manager)->delete(route('admin.users.destroy', $user->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_member_with_can_manage_users_cannot_delete_users(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_manage_users' => true, 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($member)->delete(route('admin.users.destroy', $user->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_manager_without_can_manage_users_cannot_delete_users(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_users' => false, 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($manager)->delete(route('admin.users.destroy', $user->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_member_without_can_manage_users_cannot_delete_users(): void
    {
        $member = User::factory()->create(['role' => 'member', 'can_manage_users' => false, 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($member)->delete(route('admin.users.destroy', $user->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_admin_cannot_delete_last_admin_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $response = $this->actingAs($admin)->delete(route('admin.users.destroy', $admin->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_admin_can_delete_admin_when_multiple_admins_exist(): void
    {
        $admin1 = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $admin2 = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $response = $this->actingAs($admin1)->delete(route('admin.users.destroy', $admin2->id));

        $response->assertRedirect();
        $this->assertDatabaseMissing('users', ['id' => $admin2->id]);
    }
}
