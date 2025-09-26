<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function __construct()
    {
        // Remove middleware from constructor as it's handled in routes
    }

    /**
     * Register a new user
     */
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|unique:users',
            'password' => ['required', Password::min(8)],
            'role' => 'required|in:admin,partner',
            
            // Admin fields
            'full_name' => 'required_if:role,admin|string|max:255',
            
            // Partner fields
            'firmenname' => 'required_if:role,partner|string|max:255',
            'telefon' => 'required_if:role,partner|string|max:255',
            'handelsregister_nr' => 'nullable|string|max:255',
            'strasse_hausnummer' => 'nullable|string|max:255',
            'ort' => 'nullable|string|max:255',
            'plz' => 'nullable|string|max:255',
            'mwst_nr' => 'nullable|string|max:255',
            'steuernummer' => 'nullable|string|max:255',
            'iban' => 'nullable|string|max:255',
            'bic' => 'nullable|string|max:255',
            'bank' => 'nullable|string|max:255',
            'inhaber' => 'nullable|string|max:255',
            'gespraechspartner' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $userData = $request->only([
            'email', 'role', 'full_name', 'firmenname', 'handelsregister_nr',
            'strasse_hausnummer', 'ort', 'plz', 'mwst_nr', 'steuernummer',
            'iban', 'bic', 'bank', 'inhaber', 'telefon', 'gespraechspartner'
        ]);

        $userData['name'] = $request->role === 'admin' ? $request->full_name : $request->firmenname;
        $userData['password'] = Hash::make($request->password);

        $user = User::create($userData);

        $token = JWTAuth::fromUser($user);

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'user' => $user
        ], 201);
    }

    /**
     * Login user
     */
    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $credentials = $request->only('email', 'password');

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json(['error' => 'Falsche E-Mail oder Passwort'], 401);
        }

        $user = auth()->user();

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'user' => $user
        ]);
    }

    /**
     * Get authenticated user
     */
    public function me(): JsonResponse
    {
        return response()->json(auth()->user());
    }

    /**
     * Logout user
     */
    public function logout(): JsonResponse
    {
        JWTAuth::logout();
        return response()->json(['message' => 'Erfolgreich abgemeldet']);
    }

    /**
     * Refresh JWT token
     */
    public function refresh(): JsonResponse
    {
        $token = JWTAuth::refresh();
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer'
        ]);
    }

    /**
     * Change password
     */
    public function changePassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password' => ['required', Password::min(8), 'confirmed']
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $user = auth()->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['error' => 'Aktuelles Passwort ist falsch'], 400);
        }

        $user->update(['password' => Hash::make($request->new_password)]);

        return response()->json(['message' => 'Passwort erfolgreich geändert']);
    }
}