<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exercises', function (Blueprint $table): void {
            $table->string('id', 100)->primary();
            $table->string('name');
            $table->string('category', 80)->index();
            $table->string('sub_category', 120)->default('General');
            $table->string('primary_muscle', 80)->index();
            $table->json('secondary_muscles');
            $table->string('equipment', 60)->index();
            $table->string('difficulty', 40)->default('Intermediate');
            $table->string('recommended_scheme', 80)->nullable();
            $table->json('instructions');
            $table->text('tips')->nullable();
            $table->mediumText('image_url')->nullable();
            $table->mediumText('male_image_url')->nullable();
            $table->mediumText('female_image_url')->nullable();
            $table->boolean('is_custom')->default(false)->index();
            $table->string('seeded_at', 40)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exercises');
    }
};
