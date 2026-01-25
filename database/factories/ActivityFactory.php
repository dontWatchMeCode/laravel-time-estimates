<?php

namespace Database\Factories;

use App\Models\Activity;
use App\Models\Estimate;
use App\Models\EstimateRow;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Activity>
 */
class ActivityFactory extends Factory
{
    protected $model = Activity::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'activity_type' => fake()->randomElement([
                'created_estimate',
                'deleted_estimate',
                'duplicated_estimate',
                'changed_estimate_status',
                'imported_rows',
                'assigned_user',
                'unassigned_user',
                'created_row',
                'updated_row',
                'deleted_row',
            ]),
            'subject_type' => fake()->randomElement([Estimate::class, EstimateRow::class]),
            'subject_id' => fake()->numberBetween(1, 100),
            'metadata' => [],
        ];
    }
}
