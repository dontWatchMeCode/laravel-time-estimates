<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_send_password_reset_link_to_user(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.send-password-reset', $user));

        $response->assertRedirect();
        $response->assertSessionHas('status');

        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_non_admin_cannot_send_password_reset_link(): void
    {
        Notification::fake();

        $member = User::factory()->create(['role' => 'member']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)
            ->post(route('admin.users.send-password-reset', $user));

        $response->assertForbidden();

        Notification::assertNothingSent();
    }

    public function test_manager_cannot_send_password_reset_link(): void
    {
        Notification::fake();

        $manager = User::factory()->create(['role' => 'manager']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($manager)
            ->post(route('admin.users.send-password-reset', $user));

        $response->assertForbidden();

        Notification::assertNothingSent();
    }

    public function test_unauthenticated_user_cannot_send_password_reset_link(): void
    {
        Notification::fake();

        $user = User::factory()->create(['role' => 'member']);

        $response = $this->post(route('admin.users.send-password-reset', $user));

        $response->assertRedirect(route('login'));

        Notification::assertNothingSent();
    }

    public function test_password_reset_link_can_be_sent_to_manager(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.send-password-reset', $manager));

        $response->assertRedirect();
        $response->assertSessionHas('status');

        Notification::assertSentTo($manager, ResetPassword::class);
    }

    public function test_password_reset_link_can_be_sent_to_admin(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $anotherAdmin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.send-password-reset', $anotherAdmin));

        $response->assertRedirect();
        $response->assertSessionHas('status');

        Notification::assertSentTo($anotherAdmin, ResetPassword::class);
    }

    public function test_password_reset_link_sent_to_inactive_user(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $inactiveUser = User::factory()->create(['role' => 'member', 'is_active' => false]);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.send-password-reset', $inactiveUser));

        $response->assertRedirect();
        $response->assertSessionHas('status');

        Notification::assertSentTo($inactiveUser, ResetPassword::class);
    }

    public function test_password_reset_link_is_sent_successfully(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.send-password-reset', $user));

        $response->assertRedirect();
        $response->assertSessionHas('status');

        Notification::assertSentTo($user, ResetPassword::class);
    }
}
