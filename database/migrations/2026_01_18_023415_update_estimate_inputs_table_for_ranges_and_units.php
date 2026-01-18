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
        Schema::table('estimate_inputs', function (Blueprint $table) {
            $table->decimal('hours_from', 8, 2)->nullable()->after('user_id');
            $table->decimal('hours_to', 8, 2)->nullable()->after('hours_from');
            $table->string('unit')->default('hour')->after('hours_to'); // hour or day
            $table->boolean('is_range')->default(false)->after('unit');
            $table->decimal('hours', 8, 2)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('estimate_inputs', function (Blueprint $table) {
            $table->dropColumn(['hours_from', 'hours_to', 'unit', 'is_range']);
            $table->decimal('hours', 8, 2)->nullable(false)->change();
        });
    }
};
