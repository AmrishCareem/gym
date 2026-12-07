<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('planned_workout_days', function (Blueprint $table): void {
            $table->string('date', 10)->primary();
            $table->string('title');
            $table->string('category', 80);
            $table->boolean('is_rest_day')->default(false);
            $table->text('notes')->nullable();
            $table->json('exercises');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('planned_workout_days');
    }
};
