<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Estimate>
 */
class EstimateFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => \App\Models\User::factory(),
            'title' => $this->faker->sentence(),
            'client_name' => $this->faker->company(),
            'status' => 'draft',
            'buffer_factor' => config('estimates.default_buffer'),
            'hourly_rate' => config('estimates.default_hourly_rate'),
        ];
    }
}
