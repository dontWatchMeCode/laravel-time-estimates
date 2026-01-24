<?php

namespace Tests\Feature;

use App\Models\Estimate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_client_search_returns_matching_clients()
    {
        $user = User::factory()->create();
        Estimate::factory()->for($user)->create(['client_name' => 'Acme Corporation']);
        Estimate::factory()->for($user)->create(['client_name' => 'Acme Industries']);
        Estimate::factory()->for($user)->create(['client_name' => 'Beta Inc']);

        $this->actingAs($user)
            ->get(route('clients.search', ['q' => 'Acme']))
            ->assertStatus(200)
            ->assertJson([
                'clients' => ['Acme Corporation', 'Acme Industries'],
            ]);
    }

    public function test_client_search_returns_empty_query_all_clients()
    {
        $user = User::factory()->create();
        Estimate::factory()->for($user)->create(['client_name' => 'Acme Corporation']);
        Estimate::factory()->for($user)->create(['client_name' => 'Beta Inc']);

        $this->actingAs($user)
            ->get(route('clients.search'))
            ->assertStatus(200)
            ->assertJsonCount(2, 'clients');
    }

    public function test_client_search_handles_special_characters_safely()
    {
        $user = User::factory()->create();
        Estimate::factory()->for($user)->create(['client_name' => 'TestCompany']);
        Estimate::factory()->for($user)->create(['client_name' => 'Other Company']);

        $this->actingAs($user)
            ->get(route('clients.search', ['q' => 'Test%Other%Company']))
            ->assertStatus(200)
            ->assertJsonCount(0, 'clients');
    }

    public function test_client_search_limits_results_to_ten()
    {
        $user = User::factory()->create();
        foreach (range(1, 15) as $i) {
            Estimate::factory()->for($user)->create(['client_name' => "Client {$i}"]);
        }

        $response = $this->actingAs($user)
            ->get(route('clients.search', ['q' => 'Client']))
            ->assertStatus(200);

        $this->assertCount(10, $response->json('clients'));
    }

    public function test_client_search_returns_distinct_client_names()
    {
        $user = User::factory()->create();
        Estimate::factory()->for($user)->create(['client_name' => 'Acme Corporation']);
        Estimate::factory()->for($user)->create(['client_name' => 'Acme Corporation']);
        Estimate::factory()->for($user)->create(['client_name' => 'Beta Inc']);

        $this->actingAs($user)
            ->get(route('clients.search', ['q' => 'Acme']))
            ->assertStatus(200)
            ->assertJsonCount(1, 'clients')
            ->assertJson([
                'clients' => ['Acme Corporation'],
            ]);
    }

    public function test_client_search_requires_authentication()
    {
        $this->get(route('clients.search'))
            ->assertRedirect(route('login'));
    }
}
