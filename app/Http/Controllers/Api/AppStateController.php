<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\Exercise;
use App\Models\PlannedWorkoutDay;
use App\Models\User;
use App\Models\UserExerciseImage;
use App\Models\WorkoutExercise;
use App\Models\WorkoutPrescription;
use App\Models\WorkoutSession;
use App\Models\WorkoutSet;
use Database\Seeders\ExerciseSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class AppStateController extends Controller
{
    public function bootstrap(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (Exercise::query()->where('is_custom', false)->count() === 0) {
            app(ExerciseSeeder::class)->run();
        }

        $userImages = UserExerciseImage::query()
            ->where('user_id', $user->id)
            ->get()
            ->keyBy('exercise_id');

        $exercises = Exercise::query()
            ->where(function ($q) use ($user): void {
                $q->where('is_custom', false)->whereNull('user_id')
                    ->orWhere(function ($custom) use ($user): void {
                        $custom->where('is_custom', true)->where('user_id', $user->id);
                    });
            })
            ->orderBy('is_custom', 'desc')
            ->orderBy('name')
            ->get()
            ->map(function (Exercise $ex) use ($userImages, $user): array {
                $arr = $ex->toFrontendArray();
                $img = $userImages->get($ex->id);
                if ($img) {
                    $arr['imageUrl'] = $img->image_url ?? $arr['imageUrl'];
                    $arr['maleImageUrl'] = $img->male_image_url ?? $arr['maleImageUrl'];
                    $arr['femaleImageUrl'] = $img->female_image_url ?? $arr['femaleImageUrl'];
                } elseif ($ex->user_id !== $user->id) {
                    // Built-in exercises never leak another user's legacy image overrides
                    $arr['imageUrl'] = null;
                    $arr['maleImageUrl'] = null;
                    $arr['femaleImageUrl'] = null;
                }

                return $arr;
            })
            ->values();

        $workouts = WorkoutSession::query()
            ->where('user_id', $user->id)
            ->where('status', 'completed')
            ->with(['exercises.sets'])
            ->orderByDesc('started_at')
            ->get()
            ->map(fn (WorkoutSession $w) => $w->toFrontendArray())
            ->values();

        $activeSession = WorkoutSession::query()
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->with(['exercises.sets'])
            ->latest('updated_at')
            ->first();

        $plannedDays = [];
        foreach (PlannedWorkoutDay::query()->where('user_id', $user->id)->get() as $day) {
            $plannedDays[$day->date] = $day->toFrontendArray();
        }

        $prescriptions = [];
        foreach (WorkoutPrescription::query()->where('user_id', $user->id)->get() as $prescription) {
            $prescriptions[$prescription->category] = $prescription->toFrontendArray();
        }

        return response()->json([
            'user' => $user->toFrontendArray(),
            'exercises' => $exercises,
            'workouts' => $workouts,
            'activeWorkout' => $activeSession?->toFrontendArray(),
            'plannedDays' => (object) $plannedDays,
            'prescriptions' => (object) $prescriptions,
            'settings' => AppSetting::forUser($user)->toFrontendArray(),
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'unit' => ['required', 'in:kg,lb'],
            'defaultRestSeconds' => ['required', 'integer', 'min:10', 'max:600'],
            'soundEnabled' => ['required', 'boolean'],
            'guideGender' => ['required', 'in:male,female'],
        ]);

        $setting = AppSetting::forUser($user);
        $setting->update([
            'unit' => $validated['unit'],
            'default_rest_seconds' => $validated['defaultRestSeconds'],
            'sound_enabled' => $validated['soundEnabled'],
            'guide_gender' => $validated['guideGender'],
        ]);

        return response()->json($setting->toFrontendArray());
    }

    public function importBackup(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'mode' => ['required', 'in:merge,replace'],
            'payload' => ['required', 'array'],
            'payload.customExercises' => ['nullable', 'array'],
            'payload.workouts' => ['nullable', 'array'],
            'payload.plannedDays' => ['nullable', 'array'],
            'payload.settings' => ['nullable', 'array'],
            'payload.exerciseImages' => ['nullable', 'array'],
        ]);

        $mode = $validated['mode'];
        $payload = $validated['payload'];

        DB::transaction(function () use ($mode, $payload, $user): void {
            if ($mode === 'replace') {
                WorkoutSession::query()->where('user_id', $user->id)->delete();
                PlannedWorkoutDay::query()->where('user_id', $user->id)->delete();
                Exercise::query()
                    ->where('is_custom', true)
                    ->where('user_id', $user->id)
                    ->delete();
                UserExerciseImage::query()->where('user_id', $user->id)->delete();
            }

            foreach ($payload['customExercises'] ?? [] as $ex) {
                if (! is_array($ex) || empty($ex['id']) || empty($ex['name'])) {
                    continue;
                }
                $exId = (string) $ex['id'];
                $existing = Exercise::find($exId);
                if ($existing && $existing->user_id !== $user->id) {
                    $exId = 'u'.$user->id.'-'.$exId;
                }

                Exercise::updateOrCreate(
                    ['id' => $exId],
                    [
                        'user_id' => $user->id,
                        'name' => (string) $ex['name'],
                        'category' => (string) ($ex['category'] ?? 'Full Body'),
                        'sub_category' => (string) ($ex['subCategory'] ?? 'Custom Exercises'),
                        'primary_muscle' => (string) ($ex['primaryMuscle'] ?? 'Full Body'),
                        'secondary_muscles' => $ex['secondaryMuscles'] ?? [],
                        'equipment' => (string) ($ex['equipment'] ?? 'Other'),
                        'difficulty' => (string) ($ex['difficulty'] ?? 'Intermediate'),
                        'recommended_scheme' => $ex['recommendedScheme'] ?? null,
                        'instructions' => $ex['instructions'] ?? [],
                        'tips' => $ex['tips'] ?? null,
                        'image_url' => $ex['imageUrl'] ?? null,
                        'male_image_url' => $ex['maleImageUrl'] ?? null,
                        'female_image_url' => $ex['femaleImageUrl'] ?? null,
                        'is_custom' => true,
                        'seeded_at' => $ex['createdAt'] ?? now()->toISOString(),
                    ],
                );
            }

            foreach ($payload['exerciseImages'] ?? [] as $key => $url) {
                if (! is_string($key) || ($url !== null && ! is_string($url))) {
                    continue;
                }
                [$exerciseId, $gender] = array_pad(explode('::', $key, 2), 2, null);
                $exercise = Exercise::find($exerciseId);
                if (! $exercise) {
                    continue;
                }

                $override = UserExerciseImage::firstOrNew([
                    'user_id' => $user->id,
                    'exercise_id' => $exercise->id,
                ]);

                if ($gender === 'male') {
                    $override->male_image_url = $url;
                } elseif ($gender === 'female') {
                    $override->female_image_url = $url;
                } else {
                    $override->image_url = $url;
                }
                $override->save();
            }

            foreach ($payload['workouts'] ?? [] as $sessionData) {
                if (! is_array($sessionData) || empty($sessionData['id'])) {
                    continue;
                }
                self::upsertWorkoutSession($sessionData, 'completed', $user->id);
            }

            foreach ($payload['plannedDays'] ?? [] as $day) {
                if (! is_array($day) || empty($day['date'])) {
                    continue;
                }
                PlannedWorkoutDay::updateOrCreate(
                    [
                        'user_id' => $user->id,
                        'date' => (string) $day['date'],
                    ],
                    [
                        'title' => (string) ($day['title'] ?? 'Workout Plan'),
                        'category' => (string) ($day['category'] ?? 'Full Body'),
                        'is_rest_day' => (bool) ($day['isRestDay'] ?? false),
                        'notes' => $day['notes'] ?? null,
                        'exercises' => $day['exercises'] ?? [],
                    ],
                );
            }

            if (! empty($payload['settings']) && is_array($payload['settings'])) {
                $s = $payload['settings'];
                $setting = AppSetting::forUser($user);
                $setting->update([
                    'unit' => in_array($s['unit'] ?? '', ['kg', 'lb'], true) ? $s['unit'] : $setting->unit,
                    'default_rest_seconds' => max(10, min(600, (int) ($s['defaultRestSeconds'] ?? $setting->default_rest_seconds))),
                    'sound_enabled' => (bool) ($s['soundEnabled'] ?? $setting->sound_enabled),
                    'guide_gender' => in_array($s['guideGender'] ?? '', ['male', 'female'], true) ? $s['guideGender'] : $setting->guide_gender,
                ]);
            }
        });

        return $this->bootstrap($request);
    }

    public function resetAll(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        DB::transaction(function () use ($user): void {
            WorkoutSession::query()->where('user_id', $user->id)->delete();
            PlannedWorkoutDay::query()->where('user_id', $user->id)->delete();
            Exercise::query()
                ->where('is_custom', true)
                ->where('user_id', $user->id)
                ->delete();
            UserExerciseImage::query()->where('user_id', $user->id)->delete();

            $prescriptions = WorkoutPrescription::query()->where('user_id', $user->id)->get();
            foreach ($prescriptions as $prescription) {
                Storage::disk('local')->delete($prescription->file_path);
                $prescription->delete();
            }

            AppSetting::query()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'key' => 'user-'.$user->id,
                    'unit' => 'kg',
                    'default_rest_seconds' => 90,
                    'sound_enabled' => true,
                    'guide_gender' => 'male',
                ],
            );
        });

        return $this->bootstrap($request);
    }

    public static function upsertWorkoutSession(array $sessionData, string $status, int $userId): WorkoutSession
    {
        $sessionId = (string) $sessionData['id'];
        $existing = WorkoutSession::find($sessionId);
        if ($existing && $existing->user_id !== $userId) {
            abort(403, 'You do not have permission to modify this workout session.');
        }

        $session = WorkoutSession::updateOrCreate(
            ['id' => $sessionId],
            [
                'user_id' => $userId,
                'title' => (string) ($sessionData['title'] ?? 'Workout'),
                'status' => $status,
                'started_at' => (string) ($sessionData['startedAt'] ?? now()->toISOString()),
                'ended_at' => $sessionData['finishedAt'] ?? ($status === 'completed' ? now()->toISOString() : null),
                'planned_date' => $sessionData['plannedDate'] ?? null,
                'notes' => $sessionData['notes'] ?? null,
            ],
        );

        // Replace nested exercises/sets atomically inside the active transaction
        $session->exercises()->delete();

        foreach (array_values($sessionData['exercises'] ?? []) as $exIdx => $exItem) {
            if (! is_array($exItem) || empty($exItem['id'])) {
                continue;
            }
            $workoutEx = WorkoutExercise::create([
                'id' => (string) $exItem['id'],
                'workout_session_id' => $session->id,
                'sort_order' => $exIdx,
                'exercise_id' => (string) ($exItem['exerciseId'] ?? ''),
                'exercise_name' => (string) ($exItem['exerciseName'] ?? 'Exercise'),
                'primary_muscle' => (string) ($exItem['primaryMuscle'] ?? 'Full Body'),
                'equipment' => (string) ($exItem['equipment'] ?? 'Other'),
                'rest_seconds' => (int) ($exItem['restSeconds'] ?? 90),
                'notes' => $exItem['notes'] ?? null,
            ]);

            foreach (array_values($exItem['sets'] ?? []) as $setIdx => $setItem) {
                if (! is_array($setItem) || empty($setItem['id'])) {
                    continue;
                }
                WorkoutSet::create([
                    'id' => (string) $setItem['id'],
                    'workout_exercise_id' => $workoutEx->id,
                    'sort_order' => $setIdx,
                    'weight' => (float) ($setItem['weight'] ?? 0),
                    'reps' => (int) ($setItem['reps'] ?? 0),
                    'completed' => (bool) ($setItem['completed'] ?? false),
                    'is_warmup' => (bool) ($setItem['isWarmup'] ?? false),
                    'rpe' => isset($setItem['rpe']) ? (float) $setItem['rpe'] : null,
                ]);
            }
        }

        return $session->load('exercises.sets');
    }
}
