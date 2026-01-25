<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ImpersonationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_impersonate_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $user));

        $response->assertRedirect(route('dashboard'));

        $this->assertAuthenticatedAs($user);
        $this->assertEquals($admin->id, $user->refresh()->impersonated_by);
        $this->assertEquals($admin->id, session()->get('impersonator_id'));
    }

    public function test_admin_cannot_impersonate_themselves(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $admin));

        $response->assertForbidden();
    }

    public function test_non_admin_cannot_impersonate_user(): void
    {
        $member = User::factory()->create(['role' => 'member']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)
            ->post(route('admin.impersonate.start', $user));

        $response->assertForbidden();
    }

    public function test_manager_cannot_impersonate_user(): void
    {
        $manager = User::factory()->create(['role' => 'manager']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($manager)
            ->post(route('admin.impersonate.start', $user));

        $response->assertForbidden();
    }

    public function test_user_can_stop_impersonation(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'member']);

        $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $user));

        $response = $this->actingAs($user)
            ->post(route('admin.impersonate.stop'));

        $response->assertRedirect(route('admin.users.index'));

        $this->assertAuthenticatedAs($admin);
        $this->assertNull($user->refresh()->impersonated_by);
        $this->assertNull(session()->get('impersonator_id'));
    }

    public function test_stop_impersonation_without_session_redirects_to_dashboard(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)
            ->post(route('admin.impersonate.stop'));

        $response->assertRedirect(route('dashboard'));
    }

    public function test_unauthenticated_user_cannot_start_impersonation(): void
    {
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->post(route('admin.impersonate.start', $user));

        $response->assertRedirect(route('login'));
    }

    public function test_unauthenticated_user_cannot_stop_impersonation(): void
    {
        $response = $this->post(route('admin.impersonate.stop'));

        $response->assertRedirect(route('login'));
    }

    public function test_impersonation_state_shared_via_inertia(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'member']);

        $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $user));

        $response = $this->get(route('dashboard'));

        $response->assertInertia(fn ($page) => $page
            ->where('auth.isImpersonating', true)
            ->where('auth.user.impersonatedBy', $admin->id)
        );
    }

    public function test_normal_user_is_not_impersonating(): void
    {
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($user)
            ->get(route('dashboard'));

        $response->assertInertia(fn ($page) => $page
            ->where('auth.isImpersonating', false)
            ->where('auth.user.impersonatedBy', null)
        );
    }

    public function test_stop_impersonation_handles_deleted_impersonator(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'member']);

        $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $user));

        // Delete the admin (impersonator) while impersonation is active
        $admin->delete();

        $response = $this->actingAs($user)
            ->withSession(['impersonator_id' => $admin->id])
            ->post(route('admin.impersonate.stop'));

        $response->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_admin_cannot_impersonate_inactive_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $inactiveUser = User::factory()->create(['role' => 'member', 'is_active' => false]);

        $response = $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $inactiveUser));

        $response->assertForbidden();
        $this->assertNull($inactiveUser->refresh()->impersonated_by);
    }

    public function test_admin_can_impersonate_active_user(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $activeUser = User::factory()->create(['role' => 'member', 'is_active' => true]);

        $response = $this->actingAs($admin)
            ->post(route('admin.impersonate.start', $activeUser));

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticatedAs($activeUser);
        $this->assertEquals($admin->id, $activeUser->refresh()->impersonated_by);
    }
}
