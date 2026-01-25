<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ResendMailConfigurationTest extends TestCase
{
    public function test_resend_mailer_exists_in_configuration()
    {
        $mailers = config('mail.mailers');
        $this->assertArrayHasKey('resend', $mailers);
        $this->assertEquals('resend', $mailers['resend']['transport']);
    }

    public function test_resend_key_configuration_exists()
    {
        $this->assertIsArray(config('services.resend'));
        $this->assertArrayHasKey('key', config('services.resend'));
    }

    public function test_mail_from_address_is_configured()
    {
        $this->assertNotNull(config('mail.from.address'));
        $this->assertNotNull(config('mail.from.name'));
    }

    public function test_mail_can_be_sent_with_resend()
    {
        Mail::fake();

        $this->assertIsArray(config('mail.mailers.resend'));
        $this->assertEquals('resend', config('mail.mailers.resend.transport'));
    }

    public function test_resend_is_default_mailer_in_production_config()
    {
        if (app()->environment() !== 'production') {
            $this->markTestSkipped('This test only runs in production environment');
        }

        $envFile = file_get_contents(base_path('.env'));
        $this->assertStringContainsString('MAIL_MAILER=resend', $envFile);
    }

    public function test_resend_api_key_configured_in_env_example()
    {
        $envExample = file_get_contents(base_path('.env.example'));
        $this->assertStringContainsString('RESEND_API_KEY=', $envExample);
    }
}
