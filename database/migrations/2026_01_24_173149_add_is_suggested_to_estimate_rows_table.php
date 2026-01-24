<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('estimate_rows', function (Blueprint $table) {
            $table->boolean('is_suggested')->default(false)->after('description');
        });
    }

    public function down(): void
    {
        Schema::table('estimate_rows', function (Blueprint $table) {
            $table->dropColumn('is_suggested');
        });
    }
};
