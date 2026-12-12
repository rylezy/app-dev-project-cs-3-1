<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class QrAttendanceController extends Controller
{
    public function ticket(Request $request, Registration $registration): JsonResponse
    {
        abort_unless($registration->user_id === $request->user()->id, 403);
        $event = $registration->event;
        abort_unless($registration->status === 'registered' && $event->status === 'published' && $event->ends_at->isFuture(), 409, 'A QR ticket is available only for an active registration to an upcoming or ongoing event.');

        return response()->json([
            'token' => 'eventify.v1.'.$registration->id.'.'.$this->signature($registration),
            'expires_at' => $event->ends_at->toISOString(),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function scan(Request $request, Event $event): JsonResponse
    {
        Gate::authorize('manage', $event);
        $data = $request->validate(['token' => ['required', 'string', 'max:200', 'regex:/^eventify\.v1\.[1-9][0-9]*\.[a-f0-9]{64}$/']]);
        $parts = explode('.', $data['token']);
        $name = DB::transaction(function () use ($request, $event, $parts): string {
            $event = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            abort_unless($event->status === 'published' && $event->starts_at->lte(now()) && $event->ends_at->isFuture(), 409, 'QR check-in is available only while the event is in progress.');
            $registration = Registration::whereKey($parts[2])->where('event_id', $event->id)->lockForUpdate()->first();
            abort_unless($registration && hash_equals($this->signature($registration), $parts[3]), 422, 'This QR ticket is invalid for this event.');
            abort_unless($registration->status === 'registered' && $registration->user->is_active, 409, 'This registration or student account is inactive.');
            abort_if($registration->attendance()->exists(), 409, 'Attendance is already recorded. Use the participant list for corrections.');
            $attendance = $registration->attendance()->make(['status' => 'present', 'recorded_at' => now()]);
            $attendance->recordedBy()->associate($request->user());
            $attendance->save();

            return $registration->user->name;
        }, 3);

        return response()->json(['message' => $name.' checked in as present.']);
    }

    private function signature(Registration $registration): string
    {
        $payload = implode('|', ['eventify-attendance-v1', $registration->id, $registration->event_id, $registration->user_id, $registration->registered_at->toISOString()]);

        return hash_hmac('sha256', $payload, config('app.key'));
    }
}
