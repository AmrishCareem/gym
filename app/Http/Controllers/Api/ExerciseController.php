<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Models\User;
use App\Models\UserExerciseImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExerciseController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'id' => ['required', 'string', 'max:100'],
            'name' => ['required', 'string', 'max:191'],
            'category' => ['required', 'string', 'max:80'],
            'subCategory' => ['nullable', 'string', 'max:120'],
            'primaryMuscle' => ['required', 'string', 'max:80'],
            'secondaryMuscles' => ['nullable', 'array'],
            'equipment' => ['required', 'string', 'max:60'],
            'difficulty' => ['required', 'string', 'max:40'],
            'recommendedScheme' => ['nullable', 'string', 'max:80'],
            'instructions' => ['nullable', 'array'],
            'tips' => ['nullable', 'string'],
            'imageUrl' => ['nullable', 'string'],
            'maleImageUrl' => ['nullable', 'string'],
            'femaleImageUrl' => ['nullable', 'string'],
            'createdAt' => ['nullable', 'string', 'max:40'],
        ]);

        $existing = Exercise::find($validated['id']);
        if ($existing && (! $existing->is_custom || $existing->user_id !== $user->id)) {
            return response()->json(['message' => 'You cannot overwrite this exercise.'], 403);
        }

        $exercise = Exercise::updateOrCreate(
            ['id' => $validated['id']],
            [
                'user_id' => $user->id,
                'name' => $validated['name'],
                'category' => $validated['category'],
                'sub_category' => $validated['subCategory'] ?? 'Custom Exercises',
                'primary_muscle' => $validated['primaryMuscle'],
                'secondary_muscles' => $validated['secondaryMuscles'] ?? [],
                'equipment' => $validated['equipment'],
                'difficulty' => $validated['difficulty'],
                'recommended_scheme' => $validated['recommendedScheme'] ?? null,
                'instructions' => $validated['instructions'] ?? [],
                'tips' => $validated['tips'] ?? null,
                'image_url' => $validated['imageUrl'] ?? null,
                'male_image_url' => $validated['maleImageUrl'] ?? null,
                'female_image_url' => $validated['femaleImageUrl'] ?? null,
                'is_custom' => true,
                'seeded_at' => $validated['createdAt'] ?? now()->toISOString(),
            ],
        );

        return response()->json($exercise->toFrontendArray());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $exercise = Exercise::find($id);
        if (! $exercise) {
            return response()->json(['message' => 'Exercise not found.'], 404);
        }
        if (! $exercise->is_custom || $exercise->user_id !== $user->id) {
            return response()->json(['message' => 'Built-in or another user’s exercises cannot be deleted.'], 403);
        }

        UserExerciseImage::query()
            ->where('user_id', $user->id)
            ->where('exercise_id', $exercise->id)
            ->delete();

        $exercise->delete();

        return response()->json(['deleted' => true]);
    }

    public function updateImage(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $exercise = Exercise::findOrFail($id);
        if ($exercise->is_custom && $exercise->user_id !== $user->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $validated = $request->validate([
            'gender' => ['nullable', 'in:male,female'],
            'imageUrl' => ['nullable', 'string'],
        ]);

        $gender = $validated['gender'] ?? null;
        $url = $validated['imageUrl'] ?? null;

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

        $arr = $exercise->toFrontendArray();
        $arr['imageUrl'] = $override->image_url ?? ($exercise->user_id === $user->id ? $arr['imageUrl'] : null);
        $arr['maleImageUrl'] = $override->male_image_url ?? ($exercise->user_id === $user->id ? $arr['maleImageUrl'] : null);
        $arr['femaleImageUrl'] = $override->female_image_url ?? ($exercise->user_id === $user->id ? $arr['femaleImageUrl'] : null);

        return response()->json($arr);
    }
}
