<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    public function __construct()
    {
        // Middleware is handled in routes
    }

    /**
     * Get all messages for the authenticated user
     */
    public function index(): JsonResponse
    {
        $user = auth()->user();

        $messages = Message::with(['sender', 'recipient', 'job'])
            ->forUser($user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($messages);
    }

    /**
     * Send a new message
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'recipient_id' => 'required|exists:users,id',
            'betreff' => 'required|string|max:255',
            'inhalt' => 'required|string',
            'job_id' => 'nullable|exists:jobs,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validation failed', 'details' => $validator->errors()], 400);
        }

        $user = auth()->user();

        // Check if recipient exists
        $recipient = User::find($request->recipient_id);
        if (!$recipient) {
            return response()->json(['error' => 'Empfänger nicht gefunden'], 404);
        }

        $messageData = $request->only(['recipient_id', 'betreff', 'inhalt', 'job_id']);
        $messageData['sender_id'] = $user->id;

        $message = Message::create($messageData);
        $message->load(['sender', 'recipient', 'job']);

        return response()->json($message, 201);
    }

    /**
     * Get a specific message
     */
    public function show($id): JsonResponse
    {
        $user = auth()->user();

        $message = Message::with(['sender', 'recipient', 'job'])
            ->forUser($user->id)
            ->find($id);

        if (!$message) {
            return response()->json(['error' => 'Nachricht nicht gefunden'], 404);
        }

        return response()->json($message);
    }

    /**
     * Mark a message as read
     */
    public function markAsRead($id): JsonResponse
    {
        $user = auth()->user();

        $message = Message::where('id', $id)
            ->where('recipient_id', $user->id)
            ->first();

        if (!$message) {
            return response()->json(['error' => 'Nachricht nicht gefunden'], 404);
        }

        $message->update(['gelesen' => true]);

        return response()->json(['message' => 'Nachricht als gelesen markiert']);
    }

    /**
     * Get unread message count
     */
    public function unreadCount(): JsonResponse
    {
        $user = auth()->user();

        $count = Message::where('recipient_id', $user->id)
            ->where('gelesen', false)
            ->count();

        return response()->json(['unread_count' => $count]);
    }

    /**
     * Delete a message
     */
    public function destroy($id): JsonResponse
    {
        $user = auth()->user();

        $message = Message::forUser($user->id)->find($id);

        if (!$message) {
            return response()->json(['error' => 'Nachricht nicht gefunden'], 404);
        }

        $message->delete();

        return response()->json(['message' => 'Nachricht erfolgreich gelöscht']);
    }
}