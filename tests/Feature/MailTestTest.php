<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class MailTestTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_mail_test_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->get(route('admin.mail-test.index'));

        $response->assertStatus(200);
    }

    public function test_non_admin_cannot_view_mail_test_page(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->get(route('admin.mail-test.index'));

        $response->assertStatus(403);
    }

    public function test_manager_cannot_view_mail_test_page(): void
    {
        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($manager)->get(route('admin.mail-test.index'));

        $response->assertStatus(403);
    }

    public function test_guest_cannot_view_mail_test_page(): void
    {
        $response = $this->get(route('admin.mail-test.index'));

        $response->assertRedirect(route('login'));
    }

    public function test_admin_can_send_test_email(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        Config::set('mail.mailer', 'array');
        Config::set('mail.default', 'array');

        $response = $this->actingAs($admin)->post(route('admin.mail-test.send'), [
            'email' => 'test@example.com',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');
    }

    public function test_non_admin_cannot_send_test_email(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member)->post(route('admin.mail-test.send'), [
            'email' => 'test@example.com',
        ]);

        $response->assertStatus(403);
    }

    public function test_manager_cannot_send_test_email(): void
    {
        $manager = User::factory()->create(['role' => 'manager']);

        $response = $this->actingAs($manager)->post(route('admin.mail-test.send'), [
            'email' => 'test@example.com',
        ]);

        $response->assertStatus(403);
    }

    public function test_email_field_is_required(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post(route('admin.mail-test.send'), [
            'email' => '',
        ]);

        $response->assertSessionHasErrors(['email']);
    }

    public function test_email_must_be_valid(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post(route('admin.mail-test.send'), [
            'email' => 'invalid-email',
        ]);

        $response->assertSessionHasErrors(['email']);
    }
}
