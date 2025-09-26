<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    public function __construct()
    {
        // Middleware is handled in routes
    }

    /**
     * Get dashboard analytics (admin only)
     */
    public function dashboard(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $totalJobs = Job::count();
        $openJobs = Job::open()->count();
        $underReviewJobs = Job::underReview()->count();
        $approvedJobs = Job::approved()->count();
        $totalPartners = User::partners()->count();

        $approvalRate = $totalJobs > 0 ? round(($approvedJobs / $totalJobs) * 100, 2) : 0;

        return response()->json([
            'total_jobs' => $totalJobs,
            'open_jobs' => $openJobs,
            'under_review_jobs' => $underReviewJobs,
            'approved_jobs' => $approvedJobs,
            'total_partners' => $totalPartners,
            'approval_rate' => $approvalRate,
        ]);
    }

    /**
     * Get job statistics by month
     */
    public function jobsByMonth(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $jobStats = Job::selectRaw('
            DATE_FORMAT(created_at, "%Y-%m") as month,
            COUNT(*) as total,
            SUM(CASE WHEN status = "offen" THEN 1 ELSE 0 END) as open,
            SUM(CASE WHEN status = "unter_pruefung" THEN 1 ELSE 0 END) as under_review,
            SUM(CASE WHEN status = "genehmigt" THEN 1 ELSE 0 END) as approved
        ')
        ->where('created_at', '>=', now()->subMonths(12))
        ->groupBy('month')
        ->orderBy('month')
        ->get();

        return response()->json($jobStats);
    }

    /**
     * Get partner performance statistics
     */
    public function partnerPerformance(): JsonResponse
    {
        $user = auth()->user();

        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Admin-Berechtigung erforderlich'], 403);
        }

        $partnerStats = User::partners()
            ->selectRaw('
                users.*,
                COUNT(interested_jobs.id) as jobs_interested,
                COUNT(approved_jobs.id) as jobs_completed
            ')
            ->leftJoin('jobs as interested_jobs', 'users.id', '=', 'interested_jobs.interested_partner_id')
            ->leftJoin('jobs as approved_jobs', 'users.id', '=', 'approved_jobs.approved_partner_id')
            ->groupBy('users.id')
            ->get();

        return response()->json($partnerStats);
    }
}
