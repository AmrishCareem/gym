<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workout_sessions', function (Blueprint $table): void {
            $table->string('id', 100)->primary();
            $table->string('title');
            $table->string('status', 20)->default('active')->index();
            $table->string('started_at', 40)->index();
            $table->string('ended_at', 40)->nullable();
            $table->string('planned_date', 10)->nullable()->index();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('workout_exercises', function (Blueprint $table): void {
            $table->string('id', 100)->primary();
            $table->string('workout_session_id', 100)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->string('exercise_id', 100);
            $table->string('exercise_name');
            $table->string('primary_muscle', 80);
            $table->string('equipment', 60);
            $table->unsignedInteger('rest_seconds')->default(90);
            $table->text('notes')->nullable();

            $table->foreign('workout_session_id')
                ->references('id')
                ->on('workout_sessions')
                ->onDelete('cascade');
        });

        Schema::create('workout_sets', function (Blueprint $table): void {
            $table->string('id', 100)->primary();
            $table->string('workout_exercise_id', 100)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->decimal('weight', 8, 2)->default(0);
            $table->unsignedInteger('reps')->default(0);
            $table->boolean('completed')->default(false);
            $table->boolean('is_warmup')->default(false);
            $table->decimal('rpe', 4, 1)->nullable();

            $table->foreign('workout_exercise_id')
                ->references('id')
                ->on('workout_exercises')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workout_sets');
        Schema::dropIfExists('workout_exercises');
        Schema::dropIfExists('workout_sessions');
    }
};
