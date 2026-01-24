<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ImportRowsTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_import_rows_from_estimate()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $sourceRow1 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id, 'order' => 0]);
        $sourceRow2 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id, 'order' => 1]);

        $response = $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow1->id, $sourceRow2->id],
        ]);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('imported_rows', 2));

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $targetEstimate->id,
            'title' => $sourceRow1->title,
            'is_suggested' => true,
            'order' => 0,
        ]);

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $targetEstimate->id,
            'title' => $sourceRow2->title,
            'is_suggested' => true,
            'order' => 1,
        ]);
    }

    public function test_import_preserves_row_order_and_appends_correctly()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        EstimateRow::factory()->create(['estimate_id' => $targetEstimate->id, 'order' => 0]);
        EstimateRow::factory()->create(['estimate_id' => $targetEstimate->id, 'order' => 1]);

        $sourceRow1 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);
        $sourceRow2 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);

        $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow1->id, $sourceRow2->id],
        ]);

        $importedRows = EstimateRow::where('estimate_id', $targetEstimate->id)
            ->where('is_suggested', true)
            ->orderBy('order')
            ->get();

        $this->assertEquals(2, $importedRows[0]->order);
        $this->assertEquals(3, $importedRows[1]->order);
    }

    public function test_import_marks_rows_as_suggested()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $sourceRow = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id, 'is_suggested' => false]);

        $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow->id],
        ]);

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $targetEstimate->id,
            'title' => $sourceRow->title,
            'is_suggested' => true,
        ]);
    }

    public function test_import_does_not_copy_inputs()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $sourceRow = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);
        EstimateInput::factory()->create(['estimate_row_id' => $sourceRow->id, 'hours' => 10]);

        $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow->id],
        ]);

        $importedRow = EstimateRow::where('estimate_id', $targetEstimate->id)
            ->where('title', $sourceRow->title)
            ->first();

        $this->assertEmpty($importedRow->inputs);
    }

    public function test_unauthenticated_user_cannot_import_rows()
    {
        $sourceEstimate = Estimate::factory()->create();
        $targetEstimate = Estimate::factory()->create();
        $sourceRow = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);

        $response = $this->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow->id],
        ]);

        $response->assertRedirect(route('login'));
    }

    public function test_user_without_update_permission_cannot_import_rows()
    {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $sourceEstimate = Estimate::factory()->create(['user_id' => $user1->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user2->id]);
        $sourceRow = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);

        $response = $this->actingAs($user1)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow->id],
        ]);

        $response->assertForbidden();
    }

    public function test_import_requires_valid_source_estimate_id()
    {
        $user = User::factory()->create();
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => 999999,
            'row_ids' => [1],
        ], [
            'accept' => 'application/json',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['source_estimate_id']);
    }

    public function test_import_requires_valid_row_ids()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [999999],
        ], [
            'accept' => 'application/json',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['row_ids.0']);
    }

    public function test_import_validates_required_fields()
    {
        $user = User::factory()->create();
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => null,
            'row_ids' => null,
        ], [
            'accept' => 'application/json',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['source_estimate_id', 'row_ids']);
    }

    public function test_import_requires_row_ids_array()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => 'not-an-array',
        ], [
            'accept' => 'application/json',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['row_ids']);
    }

    public function test_import_empty_row_ids_array_is_validated()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [],
        ], [
            'accept' => 'application/json',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['row_ids']);
    }

    public function test_import_partial_rows_from_estimate()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $sourceRow1 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);
        $sourceRow2 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);
        $sourceRow3 = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id]);

        $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow1->id, $sourceRow3->id],
        ]);

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $targetEstimate->id,
            'title' => $sourceRow1->title,
        ]);

        $this->assertDatabaseHas('estimate_rows', [
            'estimate_id' => $targetEstimate->id,
            'title' => $sourceRow3->title,
        ]);

        $this->assertDatabaseMissing('estimate_rows', [
            'estimate_id' => $targetEstimate->id,
            'title' => $sourceRow2->title,
        ]);
    }

    public function test_import_creates_new_row_instance_not_reference()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $sourceRow = EstimateRow::factory()->create(['estimate_id' => $sourceEstimate->id, 'title' => 'Original Task']);

        $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow->id],
        ]);

        $importedRow = EstimateRow::where('estimate_id', $targetEstimate->id)->first();

        $this->assertNotEquals($sourceRow->id, $importedRow->id);
        $this->assertEquals($targetEstimate->id, $importedRow->estimate_id);
    }

    public function test_import_preserves_title_and_description()
    {
        $user = User::factory()->create();
        $sourceEstimate = Estimate::factory()->create(['user_id' => $user->id]);
        $targetEstimate = Estimate::factory()->create(['user_id' => $user->id]);

        $sourceRow = EstimateRow::factory()->create([
            'estimate_id' => $sourceEstimate->id,
            'title' => 'Test Task Title',
            'description' => 'Test Task Description',
        ]);

        $this->actingAs($user)->post(route('estimates.import-rows', $targetEstimate->id), [
            'source_estimate_id' => $sourceEstimate->id,
            'row_ids' => [$sourceRow->id],
        ]);

        $importedRow = EstimateRow::where('estimate_id', $targetEstimate->id)->first();

        $this->assertEquals('Test Task Title', $importedRow->title);
        $this->assertEquals('Test Task Description', $importedRow->description);
    }
}
