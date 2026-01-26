<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('can_manage_users')->default(false);
            $table->boolean('can_manage_project_types')->default(false);
            $table->boolean('can_assign')->default(false);
            $table->boolean('can_finalize')->default(false);
            $table->boolean('can_change_tags')->default(false);
            $table->boolean('can_enforce_blind_estimation')->default(false);
            $table->boolean('can_update_project_details')->default(false);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'can_manage_users',
                'can_manage_project_types',
                'can_assign',
                'can_finalize',
                'can_change_tags',
                'can_enforce_blind_estimation',
                'can_update_project_details',
            ]);
        });
    }
};
