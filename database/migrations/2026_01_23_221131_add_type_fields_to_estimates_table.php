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
        Schema::table('estimates', function (Blueprint $table) {
            $table->enum('estimate_type', ['rough', 'detailed'])->default('detailed')->after('status');
            $table->foreignId('parent_estimate_id')->nullable()->after('estimate_type')
                ->constrained('estimates')->nullOnDelete();
            $table->foreignId('project_type_id')->nullable()->after('parent_estimate_id')
                ->constrained('project_types')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('estimates', function (Blueprint $table) {
            $table->dropForeign(['parent_estimate_id']);
            $table->dropForeign(['project_type_id']);
            $table->dropColumn(['estimate_type', 'parent_estimate_id', 'project_type_id']);
        });
    }
};
