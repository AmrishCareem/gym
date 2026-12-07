<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('app_settings', function (Blueprint $table): void {
            $table->string('key', 64)->primary();
            $table->string('unit', 10)->default('kg');
            $table->unsignedInteger('default_rest_seconds')->default(90);
            $table->boolean('sound_enabled')->default(true);
            $table->string('guide_gender', 16)->default('male');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_settings');
    }
};
