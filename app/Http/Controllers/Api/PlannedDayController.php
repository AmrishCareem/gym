<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PlannedWorkoutDay;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlannedDayController extends Controller
{
    public function upsert(Request $request, string $date): JsonResponse
    {
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return response()->json(['message' => 'Invalid date format (expected YYYY-MM-DD).'], 422);
        }

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:191'],
            'category' => ['required', 'string', 'max:80'],
            'isRestDay' => ['required', 'boolean'],
            'notes' => ['nullable', 'string'],
            'exercises' => ['present', 'array'],
        ]);

        $day = PlannedWorkoutDay::updateOrCreate(
            [
                'user_id' => $user->id,
                'date' => $date,
            ],
            [
                'title' => $validated['title'],
                'category' => $validated['category'],
                'is_rest_day' => $validated['isRestDay'],
                'notes' => $validated['notes'] ?? null,
                'exercises' => $validated['exercises'],
            ],
        );

        return response()->json($day->toFrontendArray());
    }

    public function destroy(Request $request, string $date): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        PlannedWorkoutDay::query()
            ->where('user_id', $user->id)
            ->where('date', $date)
            ->delete();

        return response()->json(['deleted' => true]);
    }
}
