<?php

namespace Database\Seeders;

use App\Models\Tag;
use Illuminate\Database\Seeder;

class TagSeeder extends Seeder
{
    public function run(): void
    {
        $tags = [
            [
                'name' => 'Web Development',
                'slug' => 'web-development',
            ],
            [
                'name' => 'Mobile App',
                'slug' => 'mobile-app',
            ],
            [
                'name' => 'E-commerce',
                'slug' => 'e-commerce',
            ],
            [
                'name' => 'API Integration',
                'slug' => 'api-integration',
            ],
            [
                'name' => 'Database Design',
                'slug' => 'database-design',
            ],
            [
                'name' => 'UI/UX Design',
                'slug' => 'ui-ux-design',
            ],
            [
                'name' => 'Frontend',
                'slug' => 'frontend',
            ],
            [
                'name' => 'Backend',
                'slug' => 'backend',
            ],
            [
                'name' => 'DevOps',
                'slug' => 'devops',
            ],
            [
                'name' => 'Testing',
                'slug' => 'testing',
            ],
            [
                'name' => 'Security',
                'slug' => 'security',
            ],
            [
                'name' => 'Performance Optimization',
                'slug' => 'performance-optimization',
            ],
            [
                'name' => 'Third-party Integration',
                'slug' => 'third-party-integration',
            ],
            [
                'name' => 'CMS',
                'slug' => 'cms',
            ],
            [
                'name' => 'Laravel',
                'slug' => 'laravel',
            ],
            [
                'name' => 'React',
                'slug' => 'react',
            ],
            [
                'name' => 'Vue.js',
                'slug' => 'vuejs',
            ],
            [
                'name' => 'WordPress',
                'slug' => 'wordpress',
            ],
            [
                'name' => 'Migration',
                'slug' => 'migration',
            ],
            [
                'name' => 'Legacy Code',
                'slug' => 'legacy-code',
            ],
            [
                'name' => 'Consulting',
                'slug' => 'consulting',
            ],
            [
                'name' => 'MVP',
                'slug' => 'mvp',
            ],
            [
                'name' => 'Maintenance',
                'slug' => 'maintenance',
            ],
            [
                'name' => 'Bug Fixes',
                'slug' => 'bug-fixes',
            ],
            [
                'name' => 'Feature Additions',
                'slug' => 'feature-additions',
            ],
        ];

        foreach ($tags as $tag) {
            Tag::firstOrCreate(
                ['slug' => $tag['slug']],
                ['name' => $tag['name']],
            );
        }
    }
}
