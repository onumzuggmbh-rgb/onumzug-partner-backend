<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rechnung;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;
use Carbon\Carbon;

class RechnungController extends Controller
{
    public function __construct()
    {
        // Middleware is handled in routes
    }

    /**
     * Get all invoices based on user role
     */
    public function index(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role === 'admin') {
            $rechnungen = Rechnung::with(['partner', 'creator'])
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            // Partners only see their own invoices
            $rechnungen = Rechnung::with(['partner', 'creator'])
                ->forPartner($user->id)
                ->orderBy('created_at', 'desc')
                ->get();
        }

        return response()->json($rechnungen);
    }

    /**
     * Create a new invoice (admin only)
     */
    public function store(Request $request): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $validator = Validator::make($request->all(), [
            'datum' => 'required|date',
            'rechnung_nr' => 'required|string|max:255',
            'betrag' => 'required|numeric|min:0',
            'partner_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        // Check if partner exists and is actually a partner
        $partner = User::partners()->find($request->partner_id);
        if (!$partner) {
            return response()->json(['error' => 'Partner nicht gefunden'], 404);
        }

        $rechnungData = $request->only(['datum', 'rechnung_nr', 'betrag', 'partner_id']);
        $rechnungData['created_by'] = $user->id;
        $rechnungData['datum'] = Carbon::parse($request->datum);

        $rechnung = Rechnung::create($rechnungData);
        $rechnung->load(['partner', 'creator']);

        return response()->json($rechnung, 201);
    }

    /**
     * Get a specific invoice
     */
    public function show($id): JsonResponse
    {
        $user = auth()->user();

        $rechnung = Rechnung::with(['partner', 'creator'])->find($id);

        if (!$rechnung) {
            return response()->json(['error' => 'Rechnung nicht gefunden'], 404);
        }

        // Check permissions
        if ($user->role === 'partner' && $rechnung->partner_id !== $user->id) {
            return response()->json(['error' => 'Zugriff verweigert'], 403);
        }

        return response()->json($rechnung);
    }

    /**
     * Update an invoice (admin only)
     */
    public function update(Request $request, $id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $rechnung = Rechnung::find($id);

        if (!$rechnung) {
            return response()->json(['error' => 'Rechnung nicht gefunden'], 404);
        }

        $validator = Validator::make($request->all(), [
            'datum' => 'sometimes|required|date',
            'rechnung_nr' => 'sometimes|required|string|max:255',
            'betrag' => 'sometimes|required|numeric|min:0',
            'partner_id' => 'sometimes|required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $updateData = $request->only(['datum', 'rechnung_nr', 'betrag', 'partner_id']);

        if (isset($updateData['datum'])) {
            $updateData['datum'] = Carbon::parse($updateData['datum']);
        }

        $rechnung->update($updateData);
        $rechnung->load(['partner', 'creator']);

        return response()->json($rechnung);
    }

    /**
     * Upload PDF for an invoice (admin only)
     */
    public function uploadPdf(Request $request, $id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $rechnung = Rechnung::find($id);

        if (!$rechnung) {
            return response()->json(['error' => 'Rechnung nicht gefunden'], 404);
        }

        $validator = Validator::make($request->all(), [
            'pdf' => 'required|file|mimes:pdf|max:10240', // 10MB max
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        try {
            $file = $request->file('pdf');
            $originalName = $file->getClientOriginalName();
            
            // Create a unique filename
            $filename = $rechnung->id . '_' . uniqid() . '.pdf';
            
            // Store the file
            $path = $file->storeAs('invoices', $filename, 'local');

            // Update the rechnung with file information
            $rechnung->update([
                'pdf_filename' => $originalName,
                'pdf_path' => $path,
            ]);

            return response()->json([
                'message' => 'PDF erfolgreich hochgeladen',
                'filename' => $filename
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => 'Fehler beim Hochladen: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Download PDF for an invoice
     */
    public function downloadPdf($id)
    {
        $user = auth()->user();

        $rechnung = Rechnung::find($id);

        if (!$rechnung) {
            return response()->json(['error' => 'Rechnung nicht gefunden'], 404);
        }

        // Check permissions
        if ($user->role === 'partner' && $rechnung->partner_id !== $user->id) {
            return response()->json(['error' => 'Zugriff verweigert'], 403);
        }

        if (!$rechnung->pdf_path || !Storage::exists($rechnung->pdf_path)) {
            return response()->json(['error' => 'PDF-Datei nicht gefunden'], 404);
        }

        $filename = $rechnung->pdf_filename ?: "rechnung_{$rechnung->id}.pdf";

        return Storage::download($rechnung->pdf_path, $filename);
    }

    /**
     * Delete an invoice (admin only)
     */
    public function destroy($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $rechnung = Rechnung::find($id);

        if (!$rechnung) {
            return response()->json(['error' => 'Rechnung nicht gefunden'], 404);
        }

        // Delete PDF file if exists
        if ($rechnung->pdf_path && Storage::exists($rechnung->pdf_path)) {
            Storage::delete($rechnung->pdf_path);
        }

        $rechnung->delete();

        return response()->json(['message' => 'Rechnung erfolgreich gelöscht']);
    }
}