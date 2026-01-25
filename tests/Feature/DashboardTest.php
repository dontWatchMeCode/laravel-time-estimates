<?php

namespace Tests\Feature;

use App\Enums\EstimateStatus;
use App\Models\Activity;
use App\Models\Estimate;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_shows_only_draft_assigned_estimates()
    {
        $user = User::factory()->create();

        $draftEstimate = Estimate::factory()->create(['status' => EstimateStatus::Draft]);
        $finalizedEstimate = Estimate::factory()->create(['status' => EstimateStatus::Finalized]);

        $draftEstimate->assignedUsers()->attach($user->id, [
            'role' => 'member',
            'assigned_at' => now(),
            'assigned_by' => $draftEstimate->user_id,
        ]);

        $finalizedEstimate->assignedUsers()->attach($user->id, [
            'role' => 'member',
            'assigned_at' => now(),
            'assigned_by' => $finalizedEstimate->user_id,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->count('assignedEstimates', 1)
        );
    }

    public function test_dashboard_shows_recently_edited_estimates()
    {
        $user = User::factory()->create();

        $estimate = Estimate::factory()->create();
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);
        EstimateInput::factory()->create([
            'estimate_row_id' => $row->id,
            'user_id' => $user->id,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->count('recentlyEdited', 1)
        );
    }

    public function test_dashboard_shows_team_activities()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create();

        Activity::factory()->create([
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->has('teamActivities')
        );
    }

    public function test_dashboard_limits_team_activities_to_20()
    {
        $user = User::factory()->create();

        for ($i = 0; $i < 25; $i++) {
            Activity::factory()->create();
        }

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->count('teamActivities', 20)
        );
    }

    public function test_unauthenticated_user_cannot_access_dashboard()
    {
        $response = $this->get('/dashboard');

        $response->assertRedirect('/login');
    }

    public function test_dashboard_receives_required_data()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create();
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);
        EstimateInput::factory()->create([
            'estimate_row_id' => $row->id,
            'user_id' => $user->id,
        ]);

        Activity::factory()->create([
            'subject_type' => Estimate::class,
            'subject_id' => $estimate->id,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->has('recentlyEdited')
            ->has('assignedEstimates')
            ->has('teamActivities')
        );
    }
}
