<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NavigationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_sees_project_types_in_navigation(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertTrue($data['isAdmin']);
        $this->assertTrue($data['isManager'] === false);
    }

    public function test_manager_sees_project_types_in_navigation(): void
    {
        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($manager)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertFalse($data['isAdmin']);
        $this->assertTrue($data['isManager']);
    }

    public function test_member_does_not_see_manager_flags_in_navigation(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertFalse($data['isAdmin']);
        $this->assertFalse($data['isManager']);
    }

    public function test_manager_can_access_project_types_page(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);

        $response = $this->actingAs($manager)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
    }

    public function test_admin_can_access_users_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('admin.users.index'));

        $response->assertStatus(200);
    }

    public function test_manager_cannot_access_users_page(): void
    {
        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($manager)->get(route('admin.users.index'));

        $response->assertStatus(403);
    }

    public function test_admin_has_can_manage_project_types_true(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertTrue($data['canManageProjectTypes']);
    }

    public function test_manager_with_permission_has_can_manage_project_types_true(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_manage_project_types' => true,
        ]);

        $response = $this->actingAs($manager)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertTrue($data['canManageProjectTypes']);
    }

    public function test_manager_without_permission_has_can_manage_project_types_false(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_manage_project_types' => false,
        ]);

        $response = $this->actingAs($manager)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertFalse($data['canManageProjectTypes']);
    }

    public function test_member_has_can_manage_project_types_false(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertFalse($data['canManageProjectTypes']);
    }

    public function test_admin_has_can_manage_users_true(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertTrue($data['canManageUsers']);
    }

    public function test_manager_with_permission_has_can_manage_users_true(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_manage_users' => true,
        ]);

        $response = $this->actingAs($manager)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertTrue($data['canManageUsers']);
    }

    public function test_manager_without_permission_has_can_manage_users_false(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_manage_users' => false,
        ]);

        $response = $this->actingAs($manager)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertFalse($data['canManageUsers']);
    }

    public function test_manager_with_permission_can_access_users_page(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_manage_users' => true,
        ]);

        $response = $this->actingAs($manager)->get(route('admin.users.index'));

        $response->assertStatus(200);
    }

    public function test_member_has_can_manage_users_false(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->get(route('dashboard'));

        $response->assertStatus(200);
        $data = $response->viewData('page')['props']['auth']['user'];
        $this->assertFalse($data['canManageUsers']);
    }
}
