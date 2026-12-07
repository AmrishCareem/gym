<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\WorkoutSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkoutController extends Controller
{
    public function saveActive(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'id' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:191'],
            'startedAt' => ['required', 'string', 'max:40'],
            'plannedDate' => ['nullable', 'string', 'max:10'],
            'notes' => ['nullable', 'string'],
            'exercises' => ['present', 'array'],
        ]);

        $session = DB::transaction(function () use ($validated, $user): WorkoutSession {
            WorkoutSession::query()
                ->where('user_id', $user->id)
                ->where('status', 'active')
                ->where('id', '!=', $validated['id'])
                ->delete();

            return AppStateController::upsertWorkoutSession($validated, 'active', $user->id);
        });

        return response()->json($session->toFrontendArray());
    }

    public function discardActive(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        WorkoutSession::query()
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->delete();

        return response()->json(['discarded' => true]);
    }

    public function finishActive(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'id' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:191'],
            'startedAt' => ['required', 'string', 'max:40'],
            'finishedAt' => ['nullable', 'string', 'max:40'],
            'plannedDate' => ['nullable', 'string', 'max:10'],
            'notes' => ['nullable', 'string'],
            'exercises' => ['required', 'array'],
        ]);

        $validated['finishedAt'] = $validated['finishedAt'] ?? now()->toISOString();

        $session = DB::transaction(function () use ($validated, $user): WorkoutSession {
            WorkoutSession::query()
                ->where('user_id', $user->id)
                ->where('status', 'active')
                ->where('id', '!=', $validated['id'])
                ->delete();

            return AppStateController::upsertWorkoutSession($validated, 'completed', $user->id);
        });

        return response()->json($session->toFrontendArray());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $deleted = WorkoutSession::query()
            ->where('user_id', $user->id)
            ->where('id', $id)
            ->delete();

        if ($deleted === 0 && WorkoutSession::query()->where('id', $id)->exists()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return response()->json(['deleted' => true]);
    }
}
