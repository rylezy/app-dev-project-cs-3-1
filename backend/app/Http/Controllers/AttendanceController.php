<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class AttendanceController extends Controller
{
    public function report(Request $request, Event $event): JsonResponse
    {
        Gate::authorize('manage', $event);
        $registrations = $event->registrations()->with(['user:id,name,email,student_number,program,year_level', 'attendance'])->orderBy('id')->get();
        $active = $registrations->where('status', 'registered');
        $present = $active->filter(fn ($r) => $r->attendance?->status === 'present')->count();
        $absent = $active->filter(fn ($r) => $r->attendance?->status === 'absent')->count();

        return response()->json([
            'event' => $event->load(['category', 'organizer:id,name'])->loadCount('activeRegistrations'),
            'registrations' => $registrations,
            'summary' => ['registered' => $active->count(), 'cancelled' => $registrations->where('status', 'cancelled')->count(), 'present' => $present, 'absent' => $absent, 'unrecorded' => $active->count() - $present - $absent, 'attendance_rate' => $active->count() ? round($present / $active->count() * 100, 1) : null],
        ]);
    }

    public function store(Request $request, Event $event, Registration $registration): JsonResponse
    {
        Gate::authorize('manage', $event);
        abort_unless($registration->event_id === $event->id, 404);
        $data = $request->validate(['status' => ['required', 'in:present,absent']]);
        DB::transaction(function () use ($request, $event, $registration, $data): void {
            $event = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            $registration = Registration::whereKey($registration->id)->lockForUpdate()->firstOrFail();
            abort_unless(in_array($event->status, ['published', 'completed'], true) && $event->starts_at->lte(now()), 409, 'Attendance opens when a published event starts.');
            abort_unless($registration->status === 'registered', 409, 'Cancelled registrations cannot receive attendance.');
            abort_if($data['status'] === 'absent' && $event->ends_at->isFuture(), 409, 'Absence can only be recorded after the event ends.');
            $attendance = $registration->attendance()->firstOrNew();
            $attendance->fill(['status' => $data['status'], 'recorded_at' => now()]);
            $attendance->recordedBy()->associate($request->user());
            $attendance->save();
        }, 3);

        return response()->json(['message' => 'Attendance saved.']);
    }

    public function finalize(Request $request, Event $event): JsonResponse
    {
        Gate::authorize('manage', $event);
        $request->validate(['confirmed' => ['required', 'accepted']]);
        DB::transaction(function () use ($request, $event): void {
            $event = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            abort_unless($event->status === 'published' && $event->ends_at->lte(now()), 409, 'Only a finished, published event can be finalized.');
            $event->activeRegistrations()->whereDoesntHave('attendance')->chunkById(100, function ($registrations) use ($request): void {
                foreach ($registrations as $registration) {
                    $attendance = $registration->attendance()->make(['status' => 'absent', 'recorded_at' => now()]);
                    $attendance->recordedBy()->associate($request->user());
                    $attendance->save();
                }
            });
            $event->status = 'completed';
            $event->save();
        }, 3);

        return response()->json(['message' => 'Event completed. Remaining unrecorded participants were marked absent.']);
    }
}
