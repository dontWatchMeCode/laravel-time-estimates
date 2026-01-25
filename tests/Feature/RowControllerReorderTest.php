<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RowControllerReorderTest extends TestCase
{
    use RefreshDatabase;

    public function test_reorder_rows_updates_order_correctly()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();
        $row1 = EstimateRow::factory()->for($estimate)->create(['order' => 0]);
        $row2 = EstimateRow::factory()->for($estimate)->create(['order' => 1]);
        $row3 = EstimateRow::factory()->for($estimate)->create(['order' => 2]);

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate->id,
                'ids' => [$row3->id, $row1->id, $row2->id],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row3->id,
            'order' => 0,
        ]);
        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row1->id,
            'order' => 1,
        ]);
        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row2->id,
            'order' => 2,
        ]);
    }

    public function test_reorder_fails_with_ids_from_different_estimate()
    {
        $user = User::factory()->create();
        $estimate1 = Estimate::factory()->for($user)->create();
        $estimate2 = Estimate::factory()->for($user)->create();
        $row1 = EstimateRow::factory()->for($estimate1)->create(['order' => 0]);
        $row2 = EstimateRow::factory()->for($estimate2)->create(['order' => 0]);

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate1->id,
                'ids' => [$row1->id, $row2->id],
            ])
            ->assertStatus(422);
    }

    public function test_reorder_fails_with_missing_ids()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();
        $row1 = EstimateRow::factory()->for($estimate)->create(['order' => 0]);
        $row2 = EstimateRow::factory()->for($estimate)->create(['order' => 1]);
        $row3 = EstimateRow::factory()->for($estimate)->create(['order' => 2]);

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate->id,
                'ids' => [$row1->id, $row2->id],
            ])
            ->assertStatus(422);
    }

    public function test_reorder_fails_with_extra_ids()
    {
        $user = User::factory()->create();
        $estimate1 = Estimate::factory()->for($user)->create();
        $estimate2 = Estimate::factory()->for($user)->create();
        $row1 = EstimateRow::factory()->for($estimate1)->create(['order' => 0]);
        $row2 = EstimateRow::factory()->for($estimate1)->create(['order' => 1]);
        $row3 = EstimateRow::factory()->for($estimate2)->create(['order' => 0]);

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate1->id,
                'ids' => [$row1->id, $row2->id, $row3->id],
            ])
            ->assertStatus(422);
    }

    public function test_reorder_preserves_existing_order_when_ids_match_current_order()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();
        $row1 = EstimateRow::factory()->for($estimate)->create(['order' => 0]);
        $row2 = EstimateRow::factory()->for($estimate)->create(['order' => 1]);
        $row3 = EstimateRow::factory()->for($estimate)->create(['order' => 2]);

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate->id,
                'ids' => [$row1->id, $row2->id, $row3->id],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row1->id,
            'order' => 0,
        ]);
        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row2->id,
            'order' => 1,
        ]);
        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row3->id,
            'order' => 2,
        ]);
    }

    public function test_reorder_handles_single_row()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();
        $row1 = EstimateRow::factory()->for($estimate)->create(['order' => 0]);

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate->id,
                'ids' => [$row1->id],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row1->id,
            'order' => 0,
        ]);
    }

    public function test_reorder_requires_authentication()
    {
        $this->post(route('rows.reorder'), [
            'estimate_id' => 1,
            'ids' => [1, 2, 3],
        ])->assertRedirect(route('login'));
    }

    public function test_reorder_validates_estimate_exists()
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => 999,
                'ids' => [1, 2, 3],
            ])
            ->assertStatus(302)
            ->assertSessionHasErrors();
    }

    public function test_reorder_validates_ids_are_array()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();

        $this->actingAs($user)
            ->post(route('rows.reorder'), [
                'estimate_id' => $estimate->id,
                'ids' => 'not-an-array',
            ])
            ->assertStatus(302);
    }

    public function test_create_row_assigns_correct_order_to_bottom()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();

        $row1 = EstimateRow::factory()->for($estimate)->create(['order' => 0]);
        $row2 = EstimateRow::factory()->for($estimate)->create(['order' => 1]);
        $row3 = EstimateRow::factory()->for($estimate)->create(['order' => 2]);

        $this->actingAs($user)
            ->post(route('rows.store'), [
                'estimate_id' => $estimate->id,
                'title' => 'New Task',
                'description' => 'Test description',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $estimate->id,
            'title' => 'New Task',
            'order' => 3,
        ]);

        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row1->id,
            'order' => 0,
        ]);
        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row2->id,
            'order' => 1,
        ]);
        $this->assertDatabaseHas('estimate_rows', [
            'id' => $row3->id,
            'order' => 2,
        ]);
    }

    public function test_create_first_row_assigns_order_zero()
    {
        $user = User::factory()->create();
        $estimate = Estimate::factory()->for($user)->create();

        $this->actingAs($user)
            ->post(route('rows.store'), [
                'estimate_id' => $estimate->id,
                'title' => 'First Task',
                'description' => 'Test description',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $estimate->id,
            'title' => 'First Task',
            'order' => 0,
        ]);
    }
}
