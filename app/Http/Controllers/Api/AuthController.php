<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'authenticated' => $user !== null,
            'user' => $user?->toFrontendArray(),
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:191', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:128', 'confirmed'],
            'unit' => ['nullable', 'in:kg,lb'],
            'guideGender' => ['nullable', 'in:male,female'],
        ]);

        $email = strtolower(trim($validated['email']));

        $user = DB::transaction(function () use ($validated, $email): User {
            $user = User::create([
                'name' => trim($validated['name']),
                'email' => $email,
                'password' => $validated['password'],
            ]);

            AppSetting::create([
                'user_id' => $user->id,
                'key' => 'user-'.$user->id,
                'unit' => $validated['unit'] ?? 'kg',
                'default_rest_seconds' => 90,
                'sound_enabled' => true,
                'guide_gender' => $validated['guideGender'] ?? 'male',
            ]);

            return $user;
        });

        Auth::guard('web')->login($user, true);
        $request->session()->regenerate();

        return response()->json([
            'user' => $user->toFrontendArray(),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ]);

        $credentials = [
            'email' => strtolower(trim($validated['email'])),
            'password' => $validated['password'],
        ];

        if (! Auth::guard('web')->attempt($credentials, (bool) ($validated['remember'] ?? true))) {
            return response()->json([
                'message' => 'Invalid email or password.',
                'errors' => [
                    'email' => ['Invalid email or password.'],
                ],
            ], 422);
        }

        $request->session()->regenerate();

        /** @var User $user */
        $user = Auth::guard('web')->user();

        return response()->json([
            'user' => $user->toFrontendArray(),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['loggedOut' => true]);
    }
}
