<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_blind_mode_hides_other_users_estimates_in_api()
    {
        $owner = User::factory()->create();
        $member1 = User::factory()->create();
        $member2 = User::factory()->create();

        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'is_blind' => true,
            'status' => 'draft',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $input1 = EstimateInput::factory()->create([
            'estimate_row_id' => $row->id,
            'user_id' => $member1->id,
            'hours' => 10,
            'confidence' => 5,
        ]);

        $input2 = EstimateInput::factory()->create([
            'estimate_row_id' => $row->id,
            'user_id' => $member2->id,
            'hours' => 20,
            'confidence' => 3,
        ]);

        // Access as member1
        $response = $this->actingAs($member1)->getJson("/api/estimates/{$estimate->id}");

        $response->assertOk();
        $data = $response->json('estimate');

        $rowOutput = $data['rows'][0];
        $inputs = $rowOutput['inputs'];

        $rowOutput = $data['rows'][0];
        $inputs = $rowOutput['inputs'];

        $this->assertCount(2, $inputs);

        foreach ($inputs as $input) {
            if ($input['user_id'] === $member1->id) {
                $this->assertEquals(10, $input['hours']);
                $this->assertEquals(5, $input['confidence']);
            } else {
                $this->assertArrayNotHasKey('hours', $input);
                $this->assertArrayNotHasKey('confidence', $input);
            }
        }
    }

    public function test_admin_can_see_all_estimates_in_blind_mode()
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);
        $member = User::factory()->create();

        $estimate = Estimate::factory()->create([
            'is_blind' => true,
            'status' => 'draft',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        EstimateInput::factory()->create([
            'estimate_row_id' => $row->id,
            'user_id' => $member->id,
            'hours' => 10,
            'hours_from' => 10,
            'hours_to' => 10,
        ]);

        $response = $this->actingAs($admin)->getJson("/api/estimates/{$estimate->id}");

        $response->assertOk();
        $data = $response->json('estimate');
        $this->assertEquals(10, $data['rows'][0]['inputs'][0]['hours']);
    }

    public function test_member_cannot_update_critical_estimate_settings()
    {
        $member = User::factory()->create();
        $owner = User::factory()->create();
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'hourly_rate' => 150,
            'buffer_factor' => 1.2,
        ]);

        $response = $this->actingAs($member)->patch("/estimates/{$estimate->id}", [
            'hourly_rate' => 500,
            'buffer_factor' => 2.0,
            'title' => 'Hacked',
        ]);

        // It should abort(403) because member is not owner and not admin
        $response->assertStatus(403);
        $this->assertEquals(150, $estimate->fresh()->hourly_rate);
    }

    public function test_owner_cannot_update_critical_settings_if_not_admin()
    {
        $owner = User::factory()->create(['role' => 'member']);
        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'hourly_rate' => 150,
            'buffer_factor' => 1.2,
        ]);

        $response = $this->actingAs($owner)->patch("/estimates/{$estimate->id}", [
            'hourly_rate' => 500,
            'buffer_factor' => 2.0,
            'title' => 'Updated Title',
        ]);

        $response->assertRedirect();
        $this->assertEquals('Updated Title', $estimate->fresh()->title);
        $this->assertEquals(150, $estimate->fresh()->hourly_rate);
        $this->assertEquals(1.2, $estimate->fresh()->buffer_factor);
    }

    public function test_reorder_rows_validates_estimate_id()
    {
        $user = User::factory()->create();
        $estimate1 = Estimate::factory()->create(['user_id' => $user->id]);
        $estimate2 = Estimate::factory()->create(); // different owner

        $row1 = EstimateRow::factory()->create(['estimate_id' => $estimate1->id]);
        $row2 = EstimateRow::factory()->create(['estimate_id' => $estimate2->id]);

        // Try to reorder row2 using estimate1_id - should be rejected
        $response = $this->actingAs($user)->post('/rows/reorder', [
            'estimate_id' => $estimate1->id,
            'ids' => [$row2->id],
        ]);

        // Should reject because row IDs don't match estimate's rows
        $response->assertStatus(422);
    }

    public function test_cannot_mass_assign_user_id_on_estimate_update(): void
    {
        $owner = User::factory()->create();
        $attacker = User::factory()->create(['role' => 'admin']);
        $estimate = Estimate::factory()->create(['user_id' => $owner->id]);

        // Even an admin trying to change ownership via mass assignment should fail
        $response = $this->actingAs($attacker)->patch("/estimates/{$estimate->id}", [
            'user_id' => $attacker->id,
            'title' => 'New Title',
        ]);

        $response->assertRedirect();
        // user_id should remain unchanged since it's not in fillable
        $this->assertEquals($owner->id, $estimate->fresh()->user_id);
    }

    public function test_input_requires_hours_to_when_is_range_true(): void
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($user)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'hours_to' => null,
            'unit' => 'hour',
            'is_range' => true,
            'confidence' => 4,
        ]);

        $response->assertSessionHasErrors('hours_to');
    }

    public function test_input_hours_to_must_be_gte_hours_from(): void
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($user)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 10,
            'hours_to' => 5,
            'unit' => 'hour',
            'is_range' => true,
            'confidence' => 4,
        ]);

        $response->assertSessionHasErrors('hours_to');
    }

    public function test_input_valid_range_is_accepted(): void
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($user)->post('/inputs', [
            'estimate_row_id' => $row->id,
            'hours_from' => 5,
            'hours_to' => 10,
            'unit' => 'hour',
            'is_range' => true,
            'confidence' => 4,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('estimate_inputs', [
            'estimate_row_id' => $row->id,
            'user_id' => $user->id,
            'is_range' => true,
        ]);
    }

    public function test_cannot_demote_last_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        // Ensure this is the only admin
        $this->assertEquals(1, User::where('role', 'admin')->count());

        $response = $this->actingAs($admin)->patch("/admin/users/{$admin->id}", [
            'role' => 'member',
        ]);

        $response->assertSessionHasErrors('role');
        $this->assertEquals('admin', $admin->fresh()->role);
    }

    public function test_cannot_delete_last_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $otherAdmin = User::factory()->create(['role' => 'admin']);

        // Delete otherAdmin first so admin is the last one
        $this->actingAs($admin)->delete("/admin/users/{$otherAdmin->id}");
        $this->assertNull(User::find($otherAdmin->id));

        // Now try to delete the last admin
        $response = $this->actingAs($admin)->delete("/admin/users/{$admin->id}");

        // Should be forbidden (can't delete yourself)
        $response->assertStatus(403);
        $this->assertNotNull(User::find($admin->id));
    }

    public function test_admin_can_demote_when_other_admins_exist(): void
    {
        $admin1 = User::factory()->create(['role' => 'admin']);
        $admin2 = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin1)->patch("/admin/users/{$admin2->id}", [
            'role' => 'member',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertEquals('member', $admin2->fresh()->role);
    }

    public function test_any_authenticated_user_can_delete_rows_in_draft_estimate(): void
    {
        $owner = User::factory()->create(['role' => 'member']);
        $member = User::factory()->create(['role' => 'member']);

        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'status' => 'draft',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($member)->delete("/rows/{$row->id}");

        $response->assertRedirect();
        $this->assertNull(EstimateRow::find($row->id));
    }

    public function test_non_admin_cannot_delete_rows_in_finalized_estimate(): void
    {
        $owner = User::factory()->create(['role' => 'member']);
        $member = User::factory()->create(['role' => 'member']);

        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'status' => 'finalized',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($member)->delete("/rows/{$row->id}");

        $response->assertStatus(403);
        $this->assertNotNull(EstimateRow::find($row->id));
    }

    public function test_admin_can_delete_rows_in_finalized_estimate(): void
    {
        $adminEmail = config('estimates.admin_email');
        $admin = User::factory()->create(['email' => $adminEmail, 'role' => 'admin']);
        $owner = User::factory()->create();

        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'status' => 'finalized',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($admin)->delete("/rows/{$row->id}");

        $response->assertRedirect();
        $this->assertNull(EstimateRow::find($row->id));
    }

    public function test_manager_can_delete_rows_in_finalized_estimate(): void
    {
        $manager = User::factory()->create(['role' => 'manager']);
        $owner = User::factory()->create();

        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'status' => 'finalized',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->actingAs($manager)->delete("/rows/{$row->id}");

        $response->assertRedirect();
        $this->assertNull(EstimateRow::find($row->id));
    }

    public function test_unauthenticated_user_cannot_delete_row(): void
    {
        $owner = User::factory()->create();

        $estimate = Estimate::factory()->create([
            'user_id' => $owner->id,
            'status' => 'draft',
        ]);

        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);

        $response = $this->delete("/rows/{$row->id}");

        $response->assertRedirect(route('login'));
        $this->assertNotNull(EstimateRow::find($row->id));
    }
}
