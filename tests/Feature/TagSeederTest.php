<?php

namespace Tests\Feature;

use App\Models\Tag;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TagSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_tag_seeder_creates_expected_tags()
    {
        $this->seed(\Database\Seeders\TagSeeder::class);

        $expectedTags = [
            'web-development',
            'mobile-app',
            'e-commerce',
            'api-integration',
            'database-design',
            'ui-ux-design',
            'frontend',
            'backend',
            'devops',
            'testing',
            'security',
            'performance-optimization',
            'third-party-integration',
            'cms',
            'laravel',
            'react',
            'vuejs',
            'wordpress',
            'migration',
            'legacy-code',
            'consulting',
            'mvp',
            'maintenance',
            'bug-fixes',
            'feature-additions',
        ];

        foreach ($expectedTags as $slug) {
            $this->assertDatabaseHas('tags', [
                'slug' => $slug,
            ]);
        }
    }

    public function test_tag_seeder_does_not_duplicate_tags()
    {
        Tag::factory()->create([
            'name' => 'Web Development',
            'slug' => 'web-development',
        ]);

        $initialCount = Tag::where('slug', 'web-development')->count();

        $this->assertEquals(1, $initialCount);

        $this->seed(\Database\Seeders\TagSeeder::class);

        $finalCount = Tag::where('slug', 'web-development')->count();

        $this->assertEquals(1, $finalCount);
    }

    public function test_tag_seeder_creates_all_tags()
    {
        $this->seed(\Database\Seeders\TagSeeder::class);

        $totalTags = Tag::count();

        $this->assertEquals(25, $totalTags);
    }
}
