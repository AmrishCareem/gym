<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\WorkoutPrescription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WorkoutPrescriptionController extends Controller
{
    /**
     * Valid workout categories supported by IronLog.
     *
     * @var list<string>
     */
    private const ALLOWED_CATEGORIES = [
        'Chest',
        'Back',
        'Legs',
        'Shoulders',
        'Biceps',
        'Triceps',
        'Abs & Core',
        'Forearms & Grip',
        'Full Body',
    ];

    public function store(Request $request, string $category): JsonResponse
    {
        if (! in_array($category, self::ALLOWED_CATEGORIES, true)) {
            return response()->json(['message' => 'Invalid workout category.'], 422);
        }

        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'pdf' => ['required', 'file', 'mimes:pdf', 'max:20480'],
        ]);

        $file = $validated['pdf'];
        $existing = WorkoutPrescription::query()
            ->where('user_id', $user->id)
            ->where('category', $category)
            ->first();

        $safeSlug = Str::slug($category);
        $storedName = $safeSlug.'-'.Str::random(8).'.pdf';
        $storedPath = $file->storeAs('prescriptions/user-'.$user->id, $storedName, 'local');

        if ($existing && $existing->file_path !== $storedPath) {
            Storage::disk('local')->delete($existing->file_path);
        }

        $prescription = WorkoutPrescription::updateOrCreate(
            [
                'user_id' => $user->id,
                'category' => $category,
            ],
            [
                'file_name' => $file->getClientOriginalName() ?: ($safeSlug.'-workout.pdf'),
                'file_path' => $storedPath,
                'file_size' => (int) $file->getSize(),
                'mime_type' => 'application/pdf',
            ],
        );

        return response()->json($prescription->toFrontendArray());
    }

    public function showFile(Request $request, string $category): StreamedResponse|JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $prescription = WorkoutPrescription::query()
            ->where('user_id', $user->id)
            ->where('category', $category)
            ->first();

        if (! $prescription || ! Storage::disk('local')->exists($prescription->file_path)) {
            return response()->json(['message' => 'Prescription PDF not found.'], 404);
        }

        $safeFileName = addslashes($prescription->file_name);

        return Storage::disk('local')->response($prescription->file_path, $prescription->file_name, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$safeFileName.'"',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    public function destroy(Request $request, string $category): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $prescription = WorkoutPrescription::query()
            ->where('user_id', $user->id)
            ->where('category', $category)
            ->first();

        if ($prescription) {
            Storage::disk('local')->delete($prescription->file_path);
            $prescription->delete();
        }

        return response()->json(['deleted' => true]);
    }
}
