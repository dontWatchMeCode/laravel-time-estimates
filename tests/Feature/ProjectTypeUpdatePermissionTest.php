<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\ProjectType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectTypeUpdatePermissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_update_project_type()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $owner = User::factory()->create(['role' => 'member']);
        $projectType1 = ProjectType::factory()->create();
        $projectType2 = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'project_type_id' => $projectType1->id,
        ]);

        $response = $this->actingAs($admin)->patch(route('estimates.update', $estimate), [
            'project_type_id' => $projectType2->id,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => $projectType2->id,
        ]);
    }

    public function test_manager_can_update_project_type()
    {
        $manager = User::factory()->create(['role' => 'manager']);
        $owner = User::factory()->create(['role' => 'member']);
        $projectType1 = ProjectType::factory()->create();
        $projectType2 = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'project_type_id' => $projectType1->id,
        ]);

        $response = $this->actingAs($manager)->patch(route('estimates.update', $estimate), [
            'project_type_id' => $projectType2->id,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => $projectType2->id,
        ]);
    }

    public function test_member_owner_with_permission_can_update_project_type()
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_update_project_details' => true,
        ]);
        $projectType1 = ProjectType::factory()->create();
        $projectType2 = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $member->id,
            'project_type_id' => $projectType1->id,
        ]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'project_type_id' => $projectType2->id,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => $projectType2->id,
        ]);
    }

    public function test_member_owner_without_permission_cannot_update_project_type()
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_update_project_details' => false,
        ]);
        $projectType1 = ProjectType::factory()->create();
        $projectType2 = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $member->id,
            'project_type_id' => $projectType1->id,
        ]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'project_type_id' => $projectType2->id,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => $projectType1->id,
        ]);
    }

    public function test_member_non_owner_cannot_update_project_type()
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_update_project_details' => true,
        ]);
        $owner = User::factory()->create(['role' => 'member']);
        $projectType1 = ProjectType::factory()->create();
        $projectType2 = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'project_type_id' => $projectType1->id,
        ]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'project_type_id' => $projectType2->id,
        ]);

        $response->assertStatus(403);
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => $projectType1->id,
        ]);
    }

    public function test_admin_can_remove_project_type()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $owner = User::factory()->create(['role' => 'member']);
        $projectType = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'project_type_id' => $projectType->id,
        ]);

        $response = $this->actingAs($admin)->patch(route('estimates.update', $estimate), [
            'project_type_id' => null,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => null,
        ]);
    }

    public function test_manager_can_remove_project_type()
    {
        $manager = User::factory()->create(['role' => 'manager']);
        $owner = User::factory()->create(['role' => 'member']);
        $projectType = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'project_type_id' => $projectType->id,
        ]);

        $response = $this->actingAs($manager)->patch(route('estimates.update', $estimate), [
            'project_type_id' => null,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => null,
        ]);
    }

    public function test_member_owner_with_permission_can_remove_project_type()
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_update_project_details' => true,
        ]);
        $projectType = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $member->id,
            'project_type_id' => $projectType->id,
        ]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'project_type_id' => null,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('estimates', [
            'id' => $estimate->id,
            'project_type_id' => null,
        ]);
    }

    public function test_other_sensitive_fields_also_respect_update_project_details_permission()
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_update_project_details' => false,
        ]);
        $projectType = ProjectType::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $member->id,
            'project_type_id' => null,
            'hourly_rate' => 100,
            'buffer_factor' => 1.2,
        ]);

        $newProjectType = ProjectType::factory()->create();

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'project_type_id' => $newProjectType->id,
            'hourly_rate' => 150,
            'buffer_factor' => 1.5,
        ]);

        $response->assertRedirect();

        $estimate->refresh();

        $this->assertNull($estimate->project_type_id);
        $this->assertEquals(100, $estimate->hourly_rate);
        $this->assertEquals(1.2, $estimate->buffer_factor);
    }
}
