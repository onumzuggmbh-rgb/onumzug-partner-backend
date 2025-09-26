<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class PartnerController extends Controller
{
    public function __construct()
    {
        // Middleware is handled in routes
    }

    /**
     * Get all partners (admin only)
     */
    public function index(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $partners = User::partners()->orderBy('created_at', 'desc')->get();

        return response()->json($partners);
    }

    /**
     * Get admin users (for partners to send messages)
     */
    public function getAdminUsers(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'partner') {
            return response()->json(['error' => 'Nur Partner können Admin-Benutzer abrufen'], 403);
        }

        $adminUsers = User::admins()->select('id', 'name', 'full_name', 'email')->get();

        return response()->json($adminUsers);
    }

    /**
     * Create a new partner (admin only)
     */
    public function store(Request $request): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $validator = Validator::make($request->all(), [
            'email' => 'required|email|unique:users',
            'password' => ['required', Password::min(8)],
            'firmenname' => 'required|string|max:255',
            'strasse_hausnummer' => 'required|string|max:255',
            'ort' => 'required|string|max:255',
            'plz' => 'required|string|max:255',
            'telefon' => 'required|string|max:255',
            'handelsregister_nr' => 'nullable|string|max:255',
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

        $partnerData = $request->only([
            'email', 'firmenname', 'handelsregister_nr', 'strasse_hausnummer',
            'ort', 'plz', 'mwst_nr', 'steuernummer', 'iban', 'bic', 'bank',
            'inhaber', 'telefon', 'gespraechspartner'
        ]);

        $partnerData['name'] = $request->firmenname;
        $partnerData['password'] = Hash::make($request->password);
        $partnerData['role'] = 'partner';

        $partner = User::create($partnerData);

        return response()->json($partner, 201);
    }

    /**
     * Show a specific partner (admin only)
     */
    public function show($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $partner = User::partners()->find($id);

        if (!$partner) {
            return response()->json(['error' => 'Partner nicht gefunden'], 404);
        }

        return response()->json($partner);
    }

    /**
     * Update a partner (admin only)
     */
    public function update(Request $request, $id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $partner = User::partners()->find($id);

        if (!$partner) {
            return response()->json(['error' => 'Partner nicht gefunden'], 404);
        }

        $validator = Validator::make($request->all(), [
            'email' => 'sometimes|required|email|unique:users,email,' . $id,
            'password' => ['sometimes', 'required', Password::min(8)],
            'firmenname' => 'sometimes|required|string|max:255',
            'strasse_hausnummer' => 'sometimes|required|string|max:255',
            'ort' => 'sometimes|required|string|max:255',
            'plz' => 'sometimes|required|string|max:255',
            'telefon' => 'sometimes|required|string|max:255',
            'handelsregister_nr' => 'sometimes|nullable|string|max:255',
            'mwst_nr' => 'sometimes|nullable|string|max:255',
            'steuernummer' => 'sometimes|nullable|string|max:255',
            'iban' => 'sometimes|nullable|string|max:255',
            'bic' => 'sometimes|nullable|string|max:255',
            'bank' => 'sometimes|nullable|string|max:255',
            'inhaber' => 'sometimes|nullable|string|max:255',
            'gespraechspartner' => 'sometimes|nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $updateData = $request->only([
            'email', 'firmenname', 'handelsregister_nr', 'strasse_hausnummer',
            'ort', 'plz', 'mwst_nr', 'steuernummer', 'iban', 'bic', 'bank',
            'inhaber', 'telefon', 'gespraechspartner'
        ]);

        if ($request->has('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        if ($request->has('firmenname')) {
            $updateData['name'] = $request->firmenname;
        }

        $partner->update($updateData);

        return response()->json($partner);
    }

    /**
     * Delete a partner (admin only)
     */
    public function destroy($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $partner = User::partners()->find($id);

        if (!$partner) {
            return response()->json(['error' => 'Partner nicht gefunden'], 404);
        }

        $partner->delete();

        return response()->json(['message' => 'Partner erfolgreich gelöscht']);
    }
}