<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class JobController extends Controller
{
    public function __construct()
    {
        // Middleware is handled in routes
    }

    /**
     * Get all jobs based on user role
     */
    public function index(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role === 'admin') {
            $jobs = Job::with(['creator', 'interestedPartner', 'approvedPartner'])
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            // Partners see open jobs and their own jobs
            $jobs = Job::with(['creator', 'interestedPartner', 'approvedPartner'])
                ->forPartner($user->id)
                ->orderBy('created_at', 'desc')
                ->get();
        }

        return response()->json($jobs);
    }

    /**
     * Create a new job (admin only)
     */
    public function store(Request $request): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'telefon' => 'required|string|max:255',
            'demontage' => 'boolean',
            'montage' => 'boolean',
            'preis_inkl_mwst' => 'nullable|numeric',
            'umzugsdatum' => 'required|date',
            'umzugstermin' => 'nullable|string|max:255',
            'auszugsadresse' => 'required|array',
            'auszugsadresse.strasse_hausnummer' => 'required|string|max:255',
            'auszugsadresse.plz' => 'required|string|max:255',
            'auszugsadresse.ort' => 'required|string|max:255',
            'einzugsadresse' => 'required|array',
            'einzugsadresse.strasse_hausnummer' => 'required|string|max:255',
            'einzugsadresse.plz' => 'required|string|max:255',
            'einzugsadresse.ort' => 'required|string|max:255',
            'umzugsgutliste' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $jobData = $request->only([
            'name', 'telefon', 'demontage', 'montage', 'preis_inkl_mwst',
            'umzugsdatum', 'umzugstermin', 'auszugsadresse', 'einzugsadresse',
            'umzugsgutliste'
        ]);

        $jobData['created_by'] = $user->id;
        $jobData['umzugsdatum'] = Carbon::parse($request->umzugsdatum);

        $job = Job::create($jobData);
        $job->load(['creator', 'interestedPartner', 'approvedPartner']);

        return response()->json($job, 201);
    }

    /**
     * Get a specific job
     */
    public function show($id): JsonResponse
    {
        $user = auth()->user();

        $job = Job::with(['creator', 'interestedPartner', 'approvedPartner'])->find($id);

        if (!$job) {
            return response()->json(['error' => 'Auftrag nicht gefunden'], 404);
        }

        // Check permissions for partners
        if ($user->role === 'partner') {
            if (!($job->status === 'offen' || 
                  $job->interested_partner_id === $user->id || 
                  $job->approved_partner_id === $user->id)) {
                return response()->json(['error' => 'Zugriff verweigert'], 403);
            }
        }

        return response()->json($job);
    }

    /**
     * Update a job (admin only)
     */
    public function update(Request $request, $id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $job = Job::find($id);

        if (!$job) {
            return response()->json(['error' => 'Auftrag nicht gefunden'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'telefon' => 'sometimes|required|string|max:255',
            'demontage' => 'sometimes|boolean',
            'montage' => 'sometimes|boolean',
            'preis_inkl_mwst' => 'sometimes|nullable|numeric',
            'umzugsdatum' => 'sometimes|required|date',
            'umzugstermin' => 'sometimes|nullable|string|max:255',
            'auszugsadresse' => 'sometimes|required|array',
            'einzugsadresse' => 'sometimes|required|array',
            'umzugsgutliste' => 'sometimes|nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $updateData = $request->only([
            'name', 'telefon', 'demontage', 'montage', 'preis_inkl_mwst',
            'umzugsdatum', 'umzugstermin', 'auszugsadresse', 'einzugsadresse',
            'umzugsgutliste'
        ]);

        if (isset($updateData['umzugsdatum'])) {
            $updateData['umzugsdatum'] = Carbon::parse($updateData['umzugsdatum']);
        }

        $job->update($updateData);
        $job->load(['creator', 'interestedPartner', 'approvedPartner']);

        return response()->json($job);
    }

    /**
     * Delete a job (admin only)
     */
    public function destroy($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $job = Job::find($id);

        if (!$job) {
            return response()->json(['error' => 'Auftrag nicht gefunden'], 404);
        }

        $job->delete();

        return response()->json(['message' => 'Auftrag erfolgreich gelöscht']);
    }

    /**
     * Express interest in a job (partner only)
     */
    public function expressInterest($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'partner') {
            return response()->json(['error' => 'Nur Partner können Interesse zeigen'], 403);
        }

        $job = Job::find($id);

        if (!$job) {
            return response()->json(['error' => 'Auftrag nicht gefunden'], 404);
        }

        if ($job->status !== 'offen') {
            return response()->json(['error' => 'Auftrag ist nicht mehr verfügbar'], 400);
        }

        $job->update([
            'interested_partner_id' => $user->id,
            'status' => 'unter_pruefung'
        ]);

        return response()->json(['message' => 'Interesse erfolgreich geäußert']);
    }

    /**
     * Approve a job (admin only)
     */
    public function approve($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $job = Job::find($id);

        if (!$job) {
            return response()->json(['error' => 'Auftrag nicht gefunden'], 404);
        }

        if ($job->status !== 'unter_pruefung') {
            return response()->json(['error' => 'Auftrag ist nicht zur Genehmigung'], 400);
        }

        $job->update([
            'approved_partner_id' => $job->interested_partner_id,
            'status' => 'genehmigt'
        ]);

        return response()->json(['message' => 'Auftrag erfolgreich genehmigt']);
    }

    /**
     * Reject a job (admin only)
     */
    public function reject($id): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $job = Job::find($id);

        if (!$job) {
            return response()->json(['error' => 'Auftrag nicht gefunden'], 404);
        }

        if ($job->status !== 'unter_pruefung') {
            return response()->json(['error' => 'Auftrag ist nicht zur Ablehnung'], 400);
        }

        $job->update([
            'interested_partner_id' => null,
            'status' => 'offen'
        ]);

        return response()->json(['message' => 'Auftrag abgelehnt und wieder geöffnet']);
    }
}