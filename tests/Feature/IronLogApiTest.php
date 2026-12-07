<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IronLogApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_bootstrap_auto_seeds_exercises_and_settings(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->getJson('/api/bootstrap');

        $response->assertOk()
            ->assertJsonPath('user.email', $user->email)
            ->assertJsonPath('settings.unit', 'kg')
            ->assertJsonPath('settings.guideGender', 'male')
            ->assertJsonCount(297, 'exercises');
    }

    public function test_custom_exercise_and_gender_image_lifecycle(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->getJson('/api/bootstrap')->assertOk();

        $this->postJson('/api/exercises', [
            'id' => 'custom-cable-pullover',
            'name' => 'Custom Rope Pullover',
            'category' => 'Back',
            'subCategory' => 'Custom Exercises',
            'primaryMuscle' => 'Back',
            'secondaryMuscles' => ['Core'],
            'equipment' => 'Cable',
            'difficulty' => 'Beginner',
            'instructions' => ['Pull straight arm down cleanly.'],
        ])->assertOk()->assertJsonPath('isCustom', true);

        $this->postJson('/api/exercises/custom-cable-pullover/image', [
            'gender' => 'female',
            'imageUrl' => 'data:image/png;base64,iVBORw0KGgo=',
        ])->assertOk()->assertJsonPath('femaleImageUrl', 'data:image/png;base64,iVBORw0KGgo=');

        // Built-in exercises cannot be deleted
        $this->deleteJson('/api/exercises/barbell-bench-press')->assertStatus(403);

        // Custom exercise deletes cleanly
        $this->deleteJson('/api/exercises/custom-cable-pullover')->assertOk();
    }

    public function test_workout_calendar_settings_and_reset_flow(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->getJson('/api/bootstrap')->assertOk();

        $session = [
            'id' => 'sess-1',
            'title' => 'Chest Day',
            'startedAt' => '2026-12-06T08:00:00.000Z',
            'exercises' => [
                [
                    'id' => 'we-1',
                    'exerciseId' => 'barbell-bench-press',
                    'exerciseName' => 'Barbell Bench Press',
                    'primaryMuscle' => 'Chest',
                    'equipment' => 'Barbell',
                    'restSeconds' => 90,
                    'sets' => [
                        [
                            'id' => 'set-1',
                            'weight' => 80,
                            'reps' => 8,
                            'completed' => true,
                        ],
                    ],
                ],
            ],
        ];

        $this->putJson('/api/active-workout', $session)
            ->assertOk()
            ->assertJsonPath('title', 'Chest Day');

        $this->postJson('/api/active-workout/finish', $session)
            ->assertOk()
            ->assertJsonStructure(['id', 'title', 'finishedAt', 'exercises']);

        $this->putJson('/api/planned-days/2026-12-07', [
            'title' => 'Monday · Chest',
            'category' => 'Chest',
            'isRestDay' => false,
            'exercises' => [
                [
                    'id' => 'p-1',
                    'exerciseId' => 'barbell-bench-press',
                    'exerciseName' => 'Barbell Bench Press',
                    'category' => 'Chest',
                    'primaryMuscle' => 'Chest',
                    'equipment' => 'Barbell',
                    'targetSets' => 3,
                    'targetReps' => '8-10',
                ],
            ],
        ])->assertOk()->assertJsonPath('date', '2026-12-07');

        $this->putJson('/api/settings', [
            'unit' => 'lb',
            'defaultRestSeconds' => 120,
            'soundEnabled' => false,
            'guideGender' => 'female',
        ])->assertOk()->assertJsonPath('unit', 'lb')->assertJsonPath('guideGender', 'female');

        $bootstrap = $this->getJson('/api/bootstrap')->assertOk();
        $bootstrap->assertJsonCount(1, 'workouts');
        $this->assertNull($bootstrap->json('activeWorkout'));
        $this->assertArrayHasKey('2026-12-07', $bootstrap->json('plannedDays'));

        $this->postJson('/api/reset')
            ->assertOk()
            ->assertJsonCount(0, 'workouts')
            ->assertJsonCount(297, 'exercises')
            ->assertJsonPath('settings.unit', 'kg');
    }
}
