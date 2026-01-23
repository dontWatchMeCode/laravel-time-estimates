<?php

namespace Database\Seeders;

use App\Models\ProjectType;
use Illuminate\Database\Seeder;

class ProjectTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $projectTypes = [
            'Website Relaunch',
            'TYPO3 Upgrade',
            'Web Application',
            'E-Commerce',
            'API Development',
            'Mobile App',
            'Maintenance',
            'Consulting',
        ];

        foreach ($projectTypes as $name) {
            ProjectType::firstOrCreate(
                ['slug' => \Illuminate\Support\Str::slug($name)],
                ['name' => $name]
            );
        }
    }
}
