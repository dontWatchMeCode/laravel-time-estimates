<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlindEstimationPermissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_toggle_blind_mode_on_estimate(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $estimate = Estimate::factory()->create(['user_id' => $admin->id, 'is_blind' => false]);

        $response = $this->actingAs($admin)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => true,
        ]);

        $response->assertRedirect();
        $this->assertTrue($estimate->fresh()->is_blind);
    }

    public function test_manager_with_default_permissions_cannot_toggle_blind_mode(): void
    {
        $manager = User::factory()->create(['role' => 'manager', 'is_active' => true]);
        $estimate = Estimate::factory()->create(['user_id' => $manager->id, 'is_blind' => false]);

        $response = $this->actingAs($manager)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => true,
        ]);

        $response->assertForbidden();
        $this->assertFalse($estimate->fresh()->is_blind);
    }

    public function test_manager_without_can_enforce_blind_estimation_cannot_toggle_blind_mode(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_enforce_blind_estimation' => false,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $manager->id, 'is_blind' => false]);

        $response = $this->actingAs($manager)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => true,
        ]);

        $response->assertForbidden();
        $this->assertFalse($estimate->fresh()->is_blind);
    }

    public function test_manager_with_can_enforce_blind_estimation_can_toggle_blind_mode(): void
    {
        $manager = User::factory()->create([
            'role' => 'manager',
            'can_enforce_blind_estimation' => true,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $manager->id, 'is_blind' => false]);

        $response = $this->actingAs($manager)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => true,
        ]);

        $response->assertRedirect();
        $this->assertTrue($estimate->fresh()->is_blind);
    }

    public function test_member_with_can_enforce_blind_estimation_can_toggle_blind_mode(): void
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_enforce_blind_estimation' => true,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'is_blind' => false]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => true,
        ]);

        $response->assertRedirect();
        $this->assertTrue($estimate->fresh()->is_blind);
    }

    public function test_member_without_can_enforce_blind_estimation_cannot_toggle_blind_mode(): void
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_enforce_blind_estimation' => false,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'is_blind' => false]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => true,
        ]);

        $response->assertForbidden();
        $this->assertFalse($estimate->fresh()->is_blind);
    }

    public function test_user_with_can_enforce_blind_estimation_can_disable_blind_mode(): void
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_enforce_blind_estimation' => true,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'is_blind' => true]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => false,
        ]);

        $response->assertRedirect();
        $this->assertFalse($estimate->fresh()->is_blind);
    }

    public function test_user_without_can_enforce_blind_estimation_cannot_disable_blind_mode(): void
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_enforce_blind_estimation' => false,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'is_blind' => true]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => $estimate->title,
            'is_blind' => false,
        ]);

        $response->assertForbidden();
        $this->assertTrue($estimate->fresh()->is_blind);
    }

    public function test_can_enforce_blind_estimation_only_applies_to_blind_mode_field(): void
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_enforce_blind_estimation' => false,
            'can_update_project_details' => true,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'hourly_rate' => 100]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => 'Updated Title',
            'hourly_rate' => 200,
        ]);

        $response->assertRedirect();
        $this->assertEquals('Updated Title', $estimate->fresh()->title);
        $this->assertEquals(200, $estimate->fresh()->hourly_rate);
    }

    public function test_can_enforce_blind_estimation_only_allows_blind_mode_changes(): void
    {
        $member = User::factory()->create([
            'role' => 'member',
            'can_enforce_blind_estimation' => true,
            'is_active' => true,
        ]);
        $estimate = Estimate::factory()->create(['user_id' => $member->id, 'is_blind' => false]);

        $response = $this->actingAs($member)->patch(route('estimates.update', $estimate), [
            'title' => 'Updated Title',
            'is_blind' => true,
        ]);

        $response->assertRedirect();
        $this->assertEquals('Updated Title', $estimate->fresh()->title);
        $this->assertTrue($estimate->fresh()->is_blind);
    }
}
