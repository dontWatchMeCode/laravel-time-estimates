<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_update_user_name(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'name' => 'Updated Name',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Name',
        ]);
    }

    public function test_admin_can_update_user_email(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'email' => 'updated@example.com',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email' => 'updated@example.com',
        ]);
    }

    public function test_admin_can_update_email_notifications_enabled(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create([
            'role' => 'member',
            'is_active' => true,
            'email_notifications_enabled' => true,
        ]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'email_notifications_enabled' => false,
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email_notifications_enabled' => false,
        ]);
    }

    public function test_admin_can_update_multiple_user_attributes(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'name' => 'Updated Name',
                'email' => 'updated@example.com',
                'role' => 'manager',
                'email_notifications_enabled' => false,
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
            'role' => 'manager',
            'email_notifications_enabled' => false,
        ]);
    }

    public function test_non_admin_cannot_update_user(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($manager)
            ->patch(route('admin.users.update', $user->id), [
                'name' => 'Updated Name',
            ]);

        $response->assertForbidden();
    }

    public function test_email_must_be_unique(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user1 = User::factory()->create(['role' => 'member', 'is_active' => true]);
        $user2 = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user1->id), [
                'email' => $user2->email,
            ]);

        $response->assertSessionHasErrors('email');
    }

    public function test_email_must_be_valid_format(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'email' => 'invalid-email',
            ]);

        $response->assertSessionHasErrors('email');
    }

    public function test_name_must_not_exceed_255_characters(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'name' => str_repeat('a', 256),
            ]);

        $response->assertSessionHasErrors('name');
    }

    public function test_email_must_not_exceed_255_characters(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'email' => str_repeat('a', 250).'@example.com',
            ]);

        $response->assertSessionHasErrors('email');
    }

    public function test_role_must_be_valid(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $user->id), [
                'role' => 'invalid-role',
            ]);

        $response->assertSessionHasErrors('role');
    }
}
