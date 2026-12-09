<?php

namespace App\Http\Controllers;

use App\Http\Requests\EventRequest;
use App\Models\Category;
use App\Models\Event;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'category' => ['nullable', 'integer'], 'period' => ['nullable', 'in:upcoming,all']]);
        $query = $this->query()->whereIn('status', ['published', 'completed']);
        if (($data['period'] ?? 'upcoming') === 'upcoming') {
            $query->where('status', 'published')->where('ends_at', '>', now());
        }
        $this->filters($query, $data);

        return response()->json($query->orderBy('starts_at')->orderBy('id')->paginate(12));
    }

    public function categories(): JsonResponse
    {
        return response()->json(Category::where('is_active', true)->orderBy('name')->get());
    }

    public function show(Request $request, Event $event): JsonResponse
    {
        if (! in_array($event->status, ['published', 'completed'], true)) {
            $user = $request->user('sanctum');
            abort_unless($user && ($user->can('manage', $event) || $user->registrations()->where('event_id', $event->id)->exists()), 404);
        }
        $event->load(['category', 'organizer:id,name'])->loadCount('activeRegistrations');
        $user = $request->user('sanctum');
        $event->setAttribute('registration', $user?->registrations()->with('attendance')->where('event_id', $event->id)->first());

        return response()->json($event);
    }

    public function managed(Request $request): JsonResponse
    {
        $query = $this->query();
        if ($request->user()->role !== 'admin') {
            $query->where('organizer_id', $request->user()->id);
        }

        return response()->json($query->orderByDesc('created_at')->orderByDesc('id')->paginate(15));
    }

    public function store(EventRequest $request): JsonResponse
    {
        $event = $request->user()->organizedEvents()->create([...$request->safe()->only(['category_id', 'title', 'description', 'venue', 'starts_at', 'ends_at', 'registration_deadline', 'capacity']), 'status' => 'draft']);
        try {
            $this->saveBanner($request, $event);
        } catch (\Throwable $e) {
            $event->delete();
            throw $e;
        }

        return response()->json($event->fresh()->load(['category', 'organizer:id,name'])->loadCount('activeRegistrations'), 201);
    }

    public function update(EventRequest $request, Event $event): JsonResponse
    {
        DB::transaction(function () use ($request, $event): void {
            $locked = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            abort_if(in_array($locked->status, ['completed', 'cancelled'], true) || $locked->starts_at->isPast(), 409, 'This event can no longer be edited.');
            $capacity = $request->input('capacity');
            if ($capacity !== null && $locked->activeRegistrations()->count() > (int) $capacity) {
                throw ValidationException::withMessages(['capacity' => 'Capacity cannot be lower than active registrations.']);
            }
            $locked->fill($request->safe()->only(['category_id', 'title', 'description', 'venue', 'starts_at', 'ends_at', 'registration_deadline', 'capacity']))->save();
            $this->saveBanner($request, $locked);
        }, 3);

        return response()->json($event->fresh()->load(['category', 'organizer:id,name'])->loadCount('activeRegistrations'));
    }

    public function publish(Event $event): JsonResponse
    {
        Gate::authorize('manage', $event);
        DB::transaction(function () use ($event): void {
            $event = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            abort_unless($event->status === 'draft', 409, 'Only draft events can be published.');
            abort_unless($event->category->is_active && $event->starts_at->isFuture() && $event->registration_deadline->isFuture(), 422, 'Choose an active category and future event/deadline before publishing.');
            $event->status = 'published';
            $event->save();
        }, 3);

        return response()->json(['message' => 'Event published.']);
    }

    public function cancel(Request $request, Event $event): JsonResponse
    {
        Gate::authorize('manage', $event);
        $data = $request->validate(['reason' => ['required', 'string', 'max:2000']]);
        DB::transaction(function () use ($event, $data): void {
            $event = Event::whereKey($event->id)->lockForUpdate()->firstOrFail();
            abort_unless(in_array($event->status, ['draft', 'published'], true), 409, 'This event cannot be cancelled.');
            $event->status = 'cancelled';
            $event->cancellation_reason = $data['reason'];
            $event->save();
        }, 3);

        return response()->json(['message' => 'Event cancelled. Registration history was retained.']);
    }

    public function banner(Request $request, Event $event): StreamedResponse
    {
        if ($event->status === 'draft') {
            $user = $request->user('sanctum');
            abort_unless($user && $user->can('manage', $event), 404);
        }
        abort_unless($event->banner_path && Storage::disk(config('eventify.banner_disk'))->exists($event->banner_path), 404);

        return Storage::disk(config('eventify.banner_disk'))->response($event->banner_path, null, ['X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, max-age=300']);
    }

    private function query(): Builder
    {
        return Event::with(['category', 'organizer:id,name'])->withCount('activeRegistrations');
    }

    private function filters(Builder $query, array $data): void
    {
        if (! empty($data['category'])) {
            $query->where('category_id', $data['category']);
        }
        if (! empty($data['search'])) {
            $query->where(fn (Builder $q) => $q->where('title', 'like', '%'.$data['search'].'%')->orWhere('venue', 'like', '%'.$data['search'].'%'));
        }
    }

    private function saveBanner(Request $request, Event $event): void
    {
        if (! $request->hasFile('banner') && ! $request->boolean('remove_banner')) {
            return;
        }
        $disk = config('eventify.banner_disk');
        abort_if(app()->isProduction() && $disk !== 's3', 503, 'Persistent banner storage must be configured before uploading in production.');
        $old = $event->banner_path;
        $path = $request->hasFile('banner') ? $request->file('banner')->store('event-banners', $disk) : null;
        abort_if($request->hasFile('banner') && ! $path, 503, 'The banner could not be stored.');
        $event->banner_path = $path;
        $event->save();
        if ($old) {
            DB::afterCommit(fn () => Storage::disk($disk)->delete($old));
        }
    }
}
