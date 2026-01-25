<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\EstimateInput;
use App\Models\EstimateRow;
use App\Models\ProjectType;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SimilarEstimatesTest extends TestCase
{
    use RefreshDatabase;

    public function test_search_with_invalid_tag_id_returns_empty_results()
    {
        $user = User::factory()->create();

        Estimate::factory()->create(['title' => 'Test Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?tags[]=999999');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_search_with_non_existent_project_type_returns_empty_results()
    {
        $user = User::factory()->create();

        Estimate::factory()->create(['title' => 'Test Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?project_type_id=999999');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_search_with_invalid_exclude_id_returns_all_results()
    {
        $user = User::factory()->create();

        Estimate::factory()->count(3)->create(['title' => 'Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?exclude_id=999999');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 3));
    }

    public function test_search_with_estimate_without_project_type()
    {
        $user = User::factory()->create();

        $estimate1 = Estimate::factory()->create(['title' => 'Project A', 'project_type_id' => null]);
        $estimate2 = Estimate::factory()->create(['title' => 'Project B', 'project_type_id' => null]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 2)
            ->where('estimates.0.project_type', null)
            ->where('estimates.1.project_type', null)
        );
    }

    public function test_search_with_estimate_without_tags()
    {
        $user = User::factory()->create();

        Estimate::factory()->count(3)->create(['title' => 'Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?tags[]=999999');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_search_with_both_project_type_and_tags()
    {
        $user = User::factory()->create();

        $websiteType = ProjectType::factory()->create(['name' => 'Website']);
        $urgentTag = Tag::factory()->create(['name' => 'Urgent']);
        $webTag = Tag::factory()->create(['name' => 'Web']);

        $estimate1 = Estimate::factory()->create(['project_type_id' => $websiteType->id]);
        $estimate1->tags()->attach([$urgentTag->id, $webTag->id]);

        $estimate2 = Estimate::factory()->create(['project_type_id' => $websiteType->id]);
        $estimate2->tags()->attach($urgentTag->id);

        $estimate3 = Estimate::factory()->create(['project_type_id' => $websiteType->id]);
        $estimate3->tags()->attach($webTag->id);

        $response = $this->actingAs($user)->get('/api/estimates/search?project_type_id='.$websiteType->id.'&tags[]='.$urgentTag->id.'&tags[]='.$webTag->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate1->id)
        );
    }

    public function test_search_with_tag_ids_having_no_matching_estimates()
    {
        $user = User::factory()->create();
        $tag = Tag::factory()->create(['name' => 'Unused Tag']);

        Estimate::factory()->create(['title' => 'Test Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?tags[]='.$tag->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_search_returns_empty_results_when_no_matches()
    {
        $user = User::factory()->create();

        $projectType = ProjectType::factory()->create(['name' => 'Website']);
        $tag = Tag::factory()->create(['name' => 'Urgent']);

        Estimate::factory()->create(['title' => 'Mobile Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?project_type_id='.$projectType->id.'&tags[]='.$tag->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_search_handles_malformed_tag_array()
    {
        $user = User::factory()->create();

        Estimate::factory()->count(3)->create(['title' => 'Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?tags[]=invalid');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_unauthenticated_user_cannot_search_estimates()
    {
        Estimate::factory()->create(['title' => 'Test Project']);

        $response = $this->get('/api/estimates/search');

        $response->assertRedirect(route('login'));
    }

    public function test_search_handles_sql_like_injection_attempts()
    {
        $user = User::factory()->create();

        Estimate::factory()->create(['title' => 'Test Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?q=1\' OR \'1\'=\'1');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 0));
    }

    public function test_search_excludes_trashed_estimates()
    {
        $user = User::factory()->create();

        $estimate1 = Estimate::factory()->create(['title' => 'Active Project']);
        $estimate2 = Estimate::factory()->create(['title' => 'Deleted Project']);
        $estimate2->delete();

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate1->id)
        );
    }

    public function test_search_with_single_tag()
    {
        $user = User::factory()->create();

        $tag1 = Tag::factory()->create(['name' => 'Urgent']);
        $tag2 = Tag::factory()->create(['name' => 'Web']);

        $estimate1 = Estimate::factory()->create();
        $estimate1->tags()->attach($tag1->id);

        $estimate2 = Estimate::factory()->create();
        $estimate2->tags()->attach($tag2->id);

        $response = $this->actingAs($user)->get('/api/estimates/search?tags[]='.$tag1->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate1->id)
        );
    }

    public function test_search_with_multiple_tags_uses_and_logic()
    {
        $user = User::factory()->create();

        $tag1 = Tag::factory()->create(['name' => 'Urgent']);
        $tag2 = Tag::factory()->create(['name' => 'Web']);

        $estimate1 = Estimate::factory()->create();
        $estimate1->tags()->attach([$tag1->id, $tag2->id]);

        $estimate2 = Estimate::factory()->create();
        $estimate2->tags()->attach($tag1->id);

        $estimate3 = Estimate::factory()->create();
        $estimate3->tags()->attach($tag2->id);

        $response = $this->actingAs($user)->get('/api/estimates/search?tags[]='.$tag1->id.'&tags[]='.$tag2->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate1->id)
        );
    }

    public function test_search_includes_project_type_relationship()
    {
        $user = User::factory()->create();

        $projectType = ProjectType::factory()->create(['name' => 'Website']);
        $estimate = Estimate::factory()->create(['project_type_id' => $projectType->id]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.project_type.id', $projectType->id)
            ->where('estimates.0.project_type.name', 'Website')
        );
    }

    public function test_search_includes_tags_relationship()
    {
        $user = User::factory()->create();

        $tag1 = Tag::factory()->create(['name' => 'Urgent']);
        $tag2 = Tag::factory()->create(['name' => 'Web']);

        $estimate = Estimate::factory()->create();
        $estimate->tags()->attach([$tag1->id, $tag2->id]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.tags', fn ($tags) => count($tags) === 2
                && collect($tags)->pluck('id')->contains($tag1->id)
                && collect($tags)->pluck('id')->contains($tag2->id))
        );
    }

    public function test_search_includes_user_relationship()
    {
        $user = User::factory()->create(['name' => 'Test User']);
        $estimate = Estimate::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.user.id', $user->id)
            ->where('estimates.0.user.name', 'Test User')
        );
    }

    public function test_search_with_complex_filter_combination()
    {
        $user = User::factory()->create();

        $websiteType = ProjectType::factory()->create(['name' => 'Website']);
        $mobileType = ProjectType::factory()->create(['name' => 'Mobile']);

        $urgentTag = Tag::factory()->create(['name' => 'Urgent']);
        $webTag = Tag::factory()->create(['name' => 'Web']);

        $estimate1 = Estimate::factory()->create([
            'title' => 'Urgent Website Project',
            'project_type_id' => $websiteType->id,
        ]);
        $estimate1->tags()->attach([$urgentTag->id, $webTag->id]);

        $estimate2 = Estimate::factory()->create([
            'title' => 'Urgent Mobile Project',
            'project_type_id' => $mobileType->id,
        ]);
        $estimate2->tags()->attach($urgentTag->id);

        $estimate3 = Estimate::factory()->create([
            'title' => 'Website Project',
            'project_type_id' => $websiteType->id,
        ]);
        $estimate3->tags()->attach($webTag->id);

        $response = $this->actingAs($user)->get('/api/estimates/search?project_type_id='.$websiteType->id.'&tags[]='.$urgentTag->id.'&tags[]='.$webTag->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate1->id)
        );
    }

    public function test_search_exclude_id_works_with_other_filters()
    {
        $user = User::factory()->create();

        $websiteType = ProjectType::factory()->create(['name' => 'Website']);
        $tag = Tag::factory()->create(['name' => 'Urgent']);

        $estimate1 = Estimate::factory()->create(['project_type_id' => $websiteType->id]);
        $estimate1->tags()->attach($tag->id);

        $estimate2 = Estimate::factory()->create(['project_type_id' => $websiteType->id]);
        $estimate2->tags()->attach($tag->id);

        $response = $this->actingAs($user)->get('/api/estimates/search?exclude_id='.$estimate1->id.'&project_type_id='.$websiteType->id.'&tags[]='.$tag->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate2->id)
        );
    }

    public function test_search_returns_estimates_in_descending_order()
    {
        $user = User::factory()->create();

        $estimate1 = Estimate::factory()->create(['title' => 'Project A', 'created_at' => now()->subDays(3)]);
        $estimate2 = Estimate::factory()->create(['title' => 'Project B', 'created_at' => now()->subDays(2)]);
        $estimate3 = Estimate::factory()->create(['title' => 'Project C', 'created_at' => now()->subDays(1)]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->where('estimates.0.id', $estimate3->id)
            ->where('estimates.1.id', $estimate2->id)
            ->where('estimates.2.id', $estimate1->id)
        );
    }

    public function test_search_includes_rows_and_inputs_relationships()
    {
        $user = User::factory()->create();

        $estimate = Estimate::factory()->create(['title' => 'Test Project']);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id, 'title' => 'Task 1']);
        EstimateInput::factory()->create(['estimate_row_id' => $row->id, 'hours' => 10]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.rows', fn ($rows) => count($rows) === 1 && $rows[0]['title'] === 'Task 1')
        );
    }

    public function test_search_with_empty_query_string()
    {
        $user = User::factory()->create();

        Estimate::factory()->count(3)->create(['title' => 'Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search?q=');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 3));
    }

    public function test_search_is_case_insensitive_for_title()
    {
        $user = User::factory()->create();

        Estimate::factory()->create(['title' => 'Website Project']);
        Estimate::factory()->create(['title' => 'Mobile App']);

        $response = $this->actingAs($user)->get('/api/estimates/search?q=website');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.title', 'Website Project')
        );
    }

    public function test_search_is_case_insensitive_for_client_name()
    {
        $user = User::factory()->create();

        Estimate::factory()->create(['client_name' => 'Acme Corp']);
        Estimate::factory()->create(['client_name' => 'Beta Inc']);

        $response = $this->actingAs($user)->get('/api/estimates/search?q=acme');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.client_name', 'Acme Corp')
        );
    }

    public function test_search_returns_all_estimates_when_no_filters_provided()
    {
        $user = User::factory()->create();

        Estimate::factory()->count(3)->create(['title' => 'Project']);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json->has('estimates', 3));
    }

    public function test_search_returns_estimates_with_row_time_calculations()
    {
        $user = User::factory()->create();

        $estimate = Estimate::factory()->create(['title' => 'Test Project']);
        $row = EstimateRow::factory()->create(['estimate_id' => $estimate->id]);
        EstimateInput::factory()->create(['estimate_row_id' => $row->id, 'hours' => 10]);
        EstimateInput::factory()->create(['estimate_row_id' => $row->id, 'hours' => 20]);

        $response = $this->actingAs($user)->get('/api/estimates/search');

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate->id)
            ->where('estimates.0.rows.0.id', $row->id)
        );
    }

    public function test_search_excludes_current_estimate()
    {
        $user = User::factory()->create();

        $estimate1 = Estimate::factory()->create(['title' => 'Project 1']);
        $estimate2 = Estimate::factory()->create(['title' => 'Project 2']);

        $response = $this->actingAs($user)->get('/api/estimates/search?exclude_id='.$estimate1->id);

        $response->assertOk();
        $response->assertJson(fn ($json) => $json
            ->has('estimates', 1)
            ->where('estimates.0.id', $estimate2->id)
        );
    }
}
