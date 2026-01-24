<?php

namespace App\Notifications;

use App\Models\Estimate;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EstimateAssigned extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Estimate $estimate,
        public string $role,
        public User $assignedBy,
    ) {}

    public function via(object $notifiable): array
    {
        $channels = ['mail', 'database'];

        if (! $notifiable->email_notifications_enabled) {
            return array_diff($channels, ['mail']);
        }

        return $channels;
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("You've been assigned to an estimate: {$this->estimate->title}")
            ->greeting("Hello {$notifiable->name},")
            ->line("You have been assigned as a {$this->role} to the estimate **{$this->estimate->title}**.")
            ->line("Assigned by: {$this->assignedBy->name}")
            ->action('View Estimate', route('estimates.show', $this->estimate->id))
            ->line('Thank you for using our application!');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'estimate_id' => $this->estimate->id,
            'estimate_title' => $this->estimate->title,
            'role' => $this->role,
            'assigned_by' => [
                'id' => $this->assignedBy->id,
                'name' => $this->assignedBy->name,
            ],
        ];
    }
}
