<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RegistrationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->registrations()->with(['event.category', 'event.organizer:id,name', 'attendance'])->orderByDesc('registered_at')->orderByDesc('id')->paginate(15));
    }

    public function store(Request $request, Event $event): JsonResponse
    {
        $registration = DB::transaction(function () use ($request, $event): Registration {
            $event = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            abort_unless($event->status === 'published' && $event->starts_at->isFuture() && $event->registration_deadline->isFuture(), 409, 'Registration is closed for this event.');
            $registration = $request->user()->registrations()->where('event_id', $event->id)->lockForUpdate()->first();
            abort_if($registration && $registration->status === 'registered', 409, 'You are already registered.');
            abort_if($event->capacity !== null && $event->activeRegistrations()->count() >= $event->capacity, 409, 'This event is full.');
            if (! $registration) {
                $registration = $request->user()->registrations()->make(['event_id' => $event->id]);
            }
            $registration->fill(['status' => 'registered', 'registered_at' => now(), 'cancelled_at' => null])->save();

            return $registration;
        }, 3);

        return response()->json($registration->load('attendance'), 201);
    }

    public function cancel(Request $request, Registration $registration): JsonResponse
    {
        abort_unless($registration->user_id === $request->user()->id, 403);
        DB::transaction(function () use ($registration): void {
            $event = Event::whereKey($registration->event_id)->lockForUpdate()->firstOrFail();
            $registration = Registration::whereKey($registration->id)->lockForUpdate()->firstOrFail();
            abort_unless($event->status === 'published' && $event->registration_deadline->isFuture() && $event->starts_at->isFuture(), 409, 'Cancellation is closed for this event.');
            abort_unless($registration->status === 'registered', 409, 'This registration is already cancelled.');
            $registration->fill(['status' => 'cancelled', 'cancelled_at' => now()])->save();
        }, 3);

        return response()->json(['message' => 'Registration cancelled.']);
    }
}
