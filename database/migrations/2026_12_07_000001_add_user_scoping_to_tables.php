<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('exercises', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
        });

        Schema::table('workout_sessions', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
        });

        $existingPlanned = DB::table('planned_workout_days')->get()->map(fn ($row) => (array) $row)->all();
        Schema::drop('planned_workout_days');
        Schema::create('planned_workout_days', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('date', 10)->index();
            $table->string('title');
            $table->string('category', 80);
            $table->boolean('is_rest_day')->default(false);
            $table->text('notes')->nullable();
            $table->json('exercises');
            $table->timestamps();
            $table->unique(['user_id', 'date']);
        });
        foreach ($existingPlanned as $row) {
            DB::table('planned_workout_days')->insert([
                'user_id' => null,
                'date' => $row['date'],
                'title' => $row['title'],
                'category' => $row['category'],
                'is_rest_day' => $row['is_rest_day'],
                'notes' => $row['notes'],
                'exercises' => $row['exercises'],
                'created_at' => $row['created_at'],
                'updated_at' => $row['updated_at'],
            ]);
        }

        $existingSettings = DB::table('app_settings')->get()->map(fn ($row) => (array) $row)->all();
        Schema::drop('app_settings');
        Schema::create('app_settings', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained()->cascadeOnDelete();
            $table->string('key', 64)->default('default');
            $table->string('unit', 10)->default('kg');
            $table->unsignedInteger('default_rest_seconds')->default(90);
            $table->boolean('sound_enabled')->default(true);
            $table->string('guide_gender', 16)->default('male');
            $table->timestamps();
        });
        foreach ($existingSettings as $row) {
            DB::table('app_settings')->insert([
                'user_id' => null,
                'key' => $row['key'] ?? 'default',
                'unit' => $row['unit'],
                'default_rest_seconds' => $row['default_rest_seconds'],
                'sound_enabled' => $row['sound_enabled'],
                'guide_gender' => $row['guide_gender'],
                'created_at' => $row['created_at'],
                'updated_at' => $row['updated_at'],
            ]);
        }

        $existingPrescriptions = DB::table('workout_prescriptions')->get()->map(fn ($row) => (array) $row)->all();
        Schema::drop('workout_prescriptions');
        Schema::create('workout_prescriptions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('category', 80);
            $table->string('file_name', 255);
            $table->string('file_path', 255);
            $table->unsignedBigInteger('file_size')->default(0);
            $table->string('mime_type', 100)->default('application/pdf');
            $table->timestamps();
            $table->unique(['user_id', 'category']);
        });
        foreach ($existingPrescriptions as $row) {
            DB::table('workout_prescriptions')->insert([
                'user_id' => null,
                'category' => $row['category'],
                'file_name' => $row['file_name'],
                'file_path' => $row['file_path'],
                'file_size' => $row['file_size'],
                'mime_type' => $row['mime_type'],
                'created_at' => $row['created_at'],
                'updated_at' => $row['updated_at'],
            ]);
        }

        Schema::create('user_exercise_images', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('exercise_id', 100)->index();
            $table->mediumText('image_url')->nullable();
            $table->mediumText('male_image_url')->nullable();
            $table->mediumText('female_image_url')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'exercise_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_exercise_images');

        Schema::table('workout_sessions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('user_id');
        });

        Schema::table('exercises', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('user_id');
        });
    }
};
