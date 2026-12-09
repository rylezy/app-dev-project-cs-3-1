<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->role === 'student') {
            $q = $user->registrations()->where('status', 'registered');

            return response()->json(['Active registrations' => (clone $q)->count(), 'Upcoming events' => (clone $q)->whereHas('event', fn ($q) => $q->where('status', 'published')->where('starts_at', '>', now()))->count(), 'Attended' => (clone $q)->whereHas('attendance', fn ($q) => $q->where('status', 'present'))->count(), 'Cancelled registrations' => $user->registrations()->where('status', 'cancelled')->count()]);
        }
        $events = Event::query();
        if ($user->role === 'organizer') {
            $events->where('organizer_id', $user->id);
        }

        return response()->json(['Events' => (clone $events)->count(), 'Published' => (clone $events)->where('status', 'published')->count(), 'Registrations' => Registration::whereIn('event_id', (clone $events)->select('id'))->where('status', 'registered')->count(), 'Completed' => (clone $events)->where('status', 'completed')->count()]);
    }
}
