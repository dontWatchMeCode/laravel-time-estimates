<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\User;
use App\Notifications\EstimateAssigned;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EstimateAssignedNotificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_notification_is_sent_when_user_is_assigned_to_estimate()
    {
        Notification::fake();

        $assigner = User::factory()->create(['role' => 'admin']);
        $assignee = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $this->actingAs($assigner)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$assignee->id],
            'role' => 'assigned',
        ]);

        Notification::assertSentTo(
            $assignee,
            EstimateAssigned::class,
            fn ($notification) => $notification->estimate->id === $estimate->id
                && $notification->role === 'assigned'
                && $notification->assignedBy->id === $assigner->id,
        );
    }

    public function test_notification_is_sent_to_users_with_email_disabled_via_database_only()
    {
        Notification::fake();

        $assigner = User::factory()->create(['role' => 'admin']);
        $assignee = User::factory()->create(['email_notifications_enabled' => false]);
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $this->actingAs($assigner)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$assignee->id],
            'role' => 'assigned',
        ]);

        Notification::assertSentTo(
            $assignee,
            EstimateAssigned::class,
            fn ($notification) => $notification->estimate->id === $estimate->id,
        );
    }

    public function test_notification_includes_correct_via_channels()
    {
        $assigner = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $notification = new EstimateAssigned($estimate, 'assigned', $assigner);

        $assigneeWithEmailEnabled = User::factory()->create(['email_notifications_enabled' => true]);
        $this->assertEquals(['mail', 'database'], array_values($notification->via($assigneeWithEmailEnabled)));

        $assigneeWithEmailDisabled = User::factory()->create(['email_notifications_enabled' => false]);
        $this->assertEquals(['database'], array_values($notification->via($assigneeWithEmailDisabled)));
    }

    public function test_multiple_users_receive_notifications()
    {
        Notification::fake();

        $assigner = User::factory()->create(['role' => 'admin']);
        $assignees = User::factory()->count(3)->create();
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $this->actingAs($assigner)->post(route('estimates.assign', $estimate), [
            'user_ids' => $assignees->pluck('id')->toArray(),
            'role' => 'assigned',
        ]);

        foreach ($assignees as $assignee) {
            Notification::assertSentTo($assignee, EstimateAssigned::class);
        }
    }

    public function test_notification_to_mail_contains_correct_information()
    {
        $assigner = User::factory()->create(['role' => 'admin']);
        $assignee = User::factory()->create(['email_notifications_enabled' => true]);
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $notification = new EstimateAssigned($estimate, 'reviewer', $assigner);
        $mail = $notification->toMail($assignee);

        $this->assertStringContainsString($estimate->title, $mail->subject);
        $this->assertStringContainsString($estimate->title, $mail->render());
        $this->assertStringContainsString('reviewer', $mail->render());
        $this->assertStringContainsString($assigner->name, $mail->render());
    }

    public function test_notification_to_array_contains_correct_data()
    {
        $assigner = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $notification = new EstimateAssigned($estimate, 'observer', $assigner);
        $array = $notification->toArray($assigner);

        $this->assertEquals($estimate->id, $array['estimate_id']);
        $this->assertEquals($estimate->title, $array['estimate_title']);
        $this->assertEquals('observer', $array['role']);
        $this->assertEquals($assigner->id, $array['assigned_by']['id']);
        $this->assertEquals($assigner->name, $array['assigned_by']['name']);
    }

    public function test_notification_is_sent_immediately_without_queuing()
    {
        $assigner = User::factory()->create(['role' => 'admin']);
        $assignee = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $this->actingAs($assigner)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$assignee->id],
            'role' => 'assigned',
        ]);

        // Verify notification exists in database immediately (without queue worker)
        $this->assertDatabaseHas('notifications', [
            'notifiable_type' => get_class($assignee),
            'notifiable_id' => $assignee->id,
        ]);
    }

    public function test_notification_is_not_sent_to_already_assigned_users()
    {
        Notification::fake();

        $assigner = User::factory()->create(['role' => 'admin']);
        $existingAssignee = User::factory()->create();
        $newAssignee = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        // First assignment
        $estimate->assignedUsers()->attach($existingAssignee->id, [
            'role' => 'assigned',
            'assigned_by' => $assigner->id,
            'assigned_at' => now(),
        ]);

        // Second assignment includes both existing and new user
        $this->actingAs($assigner)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$existingAssignee->id, $newAssignee->id],
            'role' => 'assigned',
        ]);

        // New user should receive notification
        Notification::assertSentTo($newAssignee, EstimateAssigned::class);

        // Existing user should NOT receive duplicate notification
        Notification::assertNotSentTo($existingAssignee, EstimateAssigned::class);
    }

    public function test_user_assigning_themselves_does_not_receive_notification()
    {
        Notification::fake();

        $user = User::factory()->create(['role' => 'admin']);
        $otherUser = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $this->actingAs($user)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$user->id, $otherUser->id],
            'role' => 'assigned',
        ]);

        // Other user should receive notification
        Notification::assertSentTo($otherUser, EstimateAssigned::class);

        // User who assigned themselves should NOT receive notification
        Notification::assertNotSentTo($user, EstimateAssigned::class);
    }

    public function test_only_other_users_receive_notification_when_user_includes_themselves()
    {
        Notification::fake();

        $assigner = User::factory()->create(['role' => 'admin']);
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();
        $user3 = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $assigner->id]);

        $this->actingAs($assigner)->post(route('estimates.assign', $estimate), [
            'user_ids' => [$assigner->id, $user1->id, $user2->id, $user3->id],
            'role' => 'reviewer',
        ]);

        // Other users should receive notification
        Notification::assertSentTo($user1, EstimateAssigned::class);
        Notification::assertSentTo($user2, EstimateAssigned::class);
        Notification::assertSentTo($user3, EstimateAssigned::class);

        // Assigner who included themselves should NOT receive notification
        Notification::assertNotSentTo($assigner, EstimateAssigned::class);
    }
}
