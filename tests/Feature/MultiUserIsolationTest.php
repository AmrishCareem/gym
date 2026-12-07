<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MultiUserIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_protected_endpoints(): void
    {
        $this->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('authenticated', false)
            ->assertJsonPath('user', null);

        $this->getJson('/api/bootstrap')->assertStatus(401);
        $this->putJson('/api/planned-days/2026-12-07', [])->assertStatus(401);
        $this->putJson('/api/active-workout', [])->assertStatus(401);
        $this->postJson('/api/exercises', [])->assertStatus(401);
    }

    public function test_two_users_have_completely_isolated_calendars_workouts_and_prescriptions(): void
    {
        Storage::fake('local');

        // 1. Register Friend A
        $this->postJson('/api/auth/register', [
            'name' => 'Alex',
            'email' => 'alex@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'unit' => 'lb',
            'guideGender' => 'male',
        ])->assertStatus(201)->assertJsonPath('user.name', 'Alex');

        // Alex creates schedule on 2026-12-07, logs a workout, adds custom exercise & PDF
        $this->putJson('/api/planned-days/2026-12-07', [
            'title' => 'Alex Push Day',
            'category' => 'Chest',
            'isRestDay' => false,
            'exercises' => [],
        ])->assertOk();

        $this->postJson('/api/active-workout/finish', [
            'id' => 'alex-sess-1',
            'title' => 'Alex Morning Bench',
            'startedAt' => '2026-12-07T07:00:00.000Z',
            'exercises' => [
                [
                    'id' => 'alex-we-1',
                    'exerciseId' => 'barbell-bench-press',
                    'exerciseName' => 'Barbell Bench Press',
                    'primaryMuscle' => 'Chest',
                    'equipment' => 'Barbell',
                    'restSeconds' => 90,
                    'sets' => [
                        [
                            'id' => 'alex-set-1',
                            'weight' => 80,
                            'reps' => 8,
                            'completed' => true,
                        ],
                    ],
                ],
            ],
        ])->assertOk();

        $this->postJson('/api/exercises', [
            'id' => 'alex-custom-fly',
            'name' => 'Alex Pec Fly',
            'category' => 'Chest',
            'primaryMuscle' => 'Chest',
            'equipment' => 'Cable',
            'difficulty' => 'Intermediate',
        ])->assertOk();

        $this->postJson('/api/prescriptions/Legs', [
            'pdf' => UploadedFile::fake()->create('alex-legs.pdf', 80, 'application/pdf'),
        ])->assertOk();

        $this->postJson('/api/auth/logout')->assertOk();
        $this->getJson('/api/bootstrap')->assertStatus(401);

        // 2. Register Friend B
        $this->postJson('/api/auth/register', [
            'name' => 'Sam',
            'email' => 'sam@example.com',
            'password' => 'samsecret1',
            'password_confirmation' => 'samsecret1',
            'unit' => 'kg',
            'guideGender' => 'female',
        ])->assertStatus(201)->assertJsonPath('user.name', 'Sam');

        // Sam sees fresh empty personal space (only 297 seeded exercises)
        $samBoot = $this->getJson('/api/bootstrap')->assertOk();
        $samBoot->assertJsonCount(0, 'workouts')
            ->assertJsonCount(297, 'exercises')
            ->assertJsonPath('settings.unit', 'kg')
            ->assertJsonPath('settings.guideGender', 'female');
        $this->assertSame([], $samBoot->json('plannedDays'));
        $this->assertSame([], $samBoot->json('prescriptions'));

        // Sam plans the SAME calendar date independently and cannot delete Alex's items
        $this->putJson('/api/planned-days/2026-12-07', [
            'title' => 'Sam Legs Day',
            'category' => 'Legs',
            'isRestDay' => false,
            'exercises' => [],
        ])->assertOk();

        $this->deleteJson('/api/exercises/alex-custom-fly')->assertStatus(403);
        $this->deleteJson('/api/workouts/alex-sess-1')->assertStatus(403);

        $this->postJson('/api/auth/logout')->assertOk();

        // 3. Alex logs back in -> sees ONLY Alex's data & Sam's date did NOT overwrite Alex's!
        $this->postJson('/api/auth/login', [
            'email' => 'alex@example.com',
            'password' => 'wrongpass',
        ])->assertStatus(422);

        $this->postJson('/api/auth/login', [
            'email' => 'alex@example.com',
            'password' => 'secret123',
        ])->assertOk()->assertJsonPath('user.name', 'Alex');

        $alexBoot = $this->getJson('/api/bootstrap')->assertOk();
        $alexBoot->assertJsonCount(1, 'workouts')
            ->assertJsonCount(298, 'exercises')
            ->assertJsonPath('plannedDays.2026-12-07.title', 'Alex Push Day')
            ->assertJsonPath('prescriptions.Legs.fileName', 'alex-legs.pdf')
            ->assertJsonPath('settings.unit', 'lb');
    }

    public function test_auth_validation_password_hashing_and_scoped_reset(): void
    {
        Storage::fake('local');

        // Reject weak password & duplicate email
        $this->postJson('/api/auth/register', [
            'name' => 'A',
            'email' => 'bad-email',
            'password' => '123',
            'password_confirmation' => '456',
        ])->assertStatus(422);

        $this->postJson('/api/auth/register', [
            'name' => 'Owner One',
            'email' => 'owner1@example.com',
            'password' => 'strongpass1',
            'password_confirmation' => 'strongpass1',
        ])->assertStatus(201);

        $this->assertDatabaseHas('users', ['email' => 'owner1@example.com']);
        $userRecord = User::where('email', 'owner1@example.com')->firstOrFail();
        $this->assertNotSame('strongpass1', $userRecord->password);

        // Seed catalog + Owner One workout, schedule, custom image override, & PDF
        $this->getJson('/api/bootstrap')->assertOk();

        $this->putJson('/api/planned-days/2026-12-08', [
            'title' => 'Owner One Back',
            'category' => 'Back',
            'isRestDay' => false,
            'exercises' => [],
        ])->assertOk();

        $this->postJson('/api/prescriptions/Legs', [
            'pdf' => UploadedFile::fake()->create('owner1-legs.pdf', 50, 'application/pdf'),
        ])->assertOk();

        $this->postJson('/api/exercises/barbell-bench-press/image', [
            'gender' => 'male',
            'imageUrl' => 'data:image/png;base64,iVBORw0KGgo=',
        ])->assertOk()->assertJsonPath('maleImageUrl', 'data:image/png;base64,iVBORw0KGgo=');

        $this->postJson('/api/auth/logout')->assertOk();

        // Owner Two registers, tries duplicate email (fails 422), then succeeds with own email
        $this->postJson('/api/auth/register', [
            'name' => 'Duplicate',
            'email' => 'owner1@example.com',
            'password' => 'strongpass1',
            'password_confirmation' => 'strongpass1',
        ])->assertStatus(422);

        $this->postJson('/api/auth/register', [
            'name' => 'Owner Two',
            'email' => 'owner2@example.com',
            'password' => 'strongpass2',
            'password_confirmation' => 'strongpass2',
        ])->assertStatus(201);

        // Owner Two does NOT see Owner One's custom bench press GIF or PDF
        $boot2 = $this->getJson('/api/bootstrap')->assertOk();
        $bench = collect($boot2->json('exercises'))->firstWhere('id', 'barbell-bench-press');
        $this->assertNull($bench['maleImageUrl'] ?? null);
        $this->get('/api/prescriptions/Legs/file')->assertStatus(404);

        // Owner Two uploads & resets ONLY Owner Two's data
        $this->postJson('/api/prescriptions/Legs', [
            'pdf' => UploadedFile::fake()->create('owner2-legs.pdf', 50, 'application/pdf'),
        ])->assertOk();

        $this->postJson('/api/backup/import', [
            'mode' => 'replace',
            'payload' => [
                'plannedDays' => [
                    [
                        'date' => '2026-12-08',
                        'title' => 'Owner Two Imported',
                        'category' => 'Legs',
                        'isRestDay' => false,
                        'exercises' => [],
                    ],
                ],
                'workouts' => [],
                'customExercises' => [],
            ],
        ])->assertOk()->assertJsonPath('plannedDays.2026-12-08.title', 'Owner Two Imported');

        $this->postJson('/api/reset')->assertOk();
        $this->get('/api/prescriptions/Legs/file')->assertStatus(404);

        $this->postJson('/api/auth/logout')->assertOk();

        // Verify Owner One's schedule, image override, and PDF survived Owner Two's replace + reset!
        $this->postJson('/api/auth/login', [
            'email' => 'owner1@example.com',
            'password' => 'strongpass1',
        ])->assertOk();

        $boot1 = $this->getJson('/api/bootstrap')->assertOk();
        $boot1->assertJsonPath('plannedDays.2026-12-08.title', 'Owner One Back')
            ->assertJsonPath('prescriptions.Legs.fileName', 'owner1-legs.pdf');
        $bench1 = collect($boot1->json('exercises'))->firstWhere('id', 'barbell-bench-press');
        $this->assertSame('data:image/png;base64,iVBORw0KGgo=', $bench1['maleImageUrl']);
        $this->get('/api/prescriptions/Legs/file')->assertOk();
    }
}
