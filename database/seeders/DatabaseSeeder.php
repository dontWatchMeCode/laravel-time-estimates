<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin User',
            'email' => config('estimates.admin_email'),
            'password' => bcrypt(config('estimates.admin_password')),
            'role' => 'admin',
        ]);

        User::factory()->create([
            'name' => 'Manager User',
            'email' => config('estimates.manager_email'),
            'password' => bcrypt(config('estimates.manager_password')),
            'role' => 'manager',
        ]);

        User::factory()->create([
            'name' => 'Team Member',
            'email' => 'member@company.com',
        ]);
    }
}
