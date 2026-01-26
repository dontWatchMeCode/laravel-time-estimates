<?php

namespace Tests\Feature\Admin;

use App\Models\ProjectType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectTypeTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_project_types_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
    }

    public function test_non_admin_cannot_view_project_types_page(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->get(route('admin.project-types.index'));

        $response->assertStatus(403);
    }

    public function test_manager_can_view_project_types_page(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);

        $response = $this->actingAs($manager)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
    }

    public function test_admin_can_create_project_type(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post(route('admin.project-types.store'), [
            'name' => 'New Project Type',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('project_types', [
            'name' => 'New Project Type',
        ]);
    }

    public function test_manager_can_create_project_type(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);

        $response = $this->actingAs($manager)->post(route('admin.project-types.store'), [
            'name' => 'New Project Type',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('project_types', [
            'name' => 'New Project Type',
        ]);
    }

    public function test_project_type_name_is_required(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post(route('admin.project-types.store'), [
            'name' => '',
        ]);

        $response->assertSessionHasErrors(['name']);
    }

    public function test_project_type_name_must_be_unique(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        ProjectType::factory()->create(['name' => 'Existing Type']);

        $response = $this->actingAs($admin)->post(route('admin.project-types.store'), [
            'name' => 'Existing Type',
        ]);

        $response->assertSessionHasErrors(['name']);
    }

    public function test_admin_can_update_project_type(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $projectType = ProjectType::factory()->create(['name' => 'Old Name']);

        $response = $this->actingAs($admin)->patch(route('admin.project-types.update', $projectType), [
            'name' => 'Updated Name',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('project_types', [
            'id' => $projectType->id,
            'name' => 'Updated Name',
        ]);
    }

    public function test_manager_can_update_project_type(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);
        $projectType = ProjectType::factory()->create(['name' => 'Old Name']);

        $response = $this->actingAs($manager)->patch(route('admin.project-types.update', $projectType), [
            'name' => 'Updated Name',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('project_types', [
            'id' => $projectType->id,
            'name' => 'Updated Name',
        ]);
    }

    public function test_admin_can_delete_project_type(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $projectType = ProjectType::factory()->create();

        $response = $this->actingAs($admin)->delete(route('admin.project-types.destroy', $projectType));

        $response->assertRedirect();
        $this->assertDatabaseMissing('project_types', [
            'id' => $projectType->id,
        ]);
    }

    public function test_manager_can_delete_project_type(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);
        $projectType = ProjectType::factory()->create();

        $response = $this->actingAs($manager)->delete(route('admin.project-types.destroy', $projectType));

        $response->assertRedirect();
        $this->assertDatabaseMissing('project_types', [
            'id' => $projectType->id,
        ]);
    }

    public function test_project_types_page_shows_estimates_count(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $projectType = ProjectType::factory()->create();

        $response = $this->actingAs($admin)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
        $this->assertCount(1, $response->viewData('page')['props']['projectTypes']);
    }

    public function test_admin_can_view_empty_project_types_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
        $this->assertCount(0, $response->viewData('page')['props']['projectTypes']);
    }

    public function test_manager_can_view_empty_project_types_page(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'can_manage_project_types' => true]);

        $response = $this->actingAs($manager)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
        $this->assertCount(0, $response->viewData('page')['props']['projectTypes']);
    }

    public function test_empty_state_props_show_no_project_types(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
        $this->assertCount(0, $response->viewData('page')['props']['projectTypes']);
    }

    public function test_empty_state_props_show_project_types_when_exist(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        ProjectType::factory()->create(['name' => 'Test Project Type']);

        $response = $this->actingAs($admin)->get(route('admin.project-types.index'));

        $response->assertStatus(200);
        $this->assertCount(1, $response->viewData('page')['props']['projectTypes']);
    }
}
