<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\EstimateInput>
 */
class EstimateInputFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $hours = $this->faker->randomFloat(2, 1, 20);

        return [
            'estimate_row_id' => \App\Models\EstimateRow::factory(),
            'user_id' => \App\Models\User::factory(),
            'hours' => $hours,
            'hours_from' => $hours,
            'hours_to' => $hours,
            'unit' => 'hour',
            'is_range' => false,
            'confidence' => $this->faker->numberBetween(1, 5),
        ];
    }
}
