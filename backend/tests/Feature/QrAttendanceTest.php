<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Database\Factories\EventFactory;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class QrAttendanceTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeTime();
    }

    private function loginAs(User $user): static
    {
        Auth::forgetGuards();

        return $this->actingAs($user, 'web');
    }

    private function event(): Event
    {
        return EventFactory::new()->create(['starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    }

    private function registration(Event $event): Registration
    {
        return User::factory()->create()->registrations()->create(['event_id' => $event->id, 'status' => 'registered', 'registered_at' => now()->subDay()]);
    }

    private function ticket(Registration $registration): string
    {
        return $this->loginAs($registration->user)->getJson('/api/registrations/'.$registration->id.'/ticket')->assertOk()->json('token');
    }

    public function test_owner_can_scan_once_and_student_sees_attendance(): void
    {
        $event = $this->event();
        $registration = $this->registration($event);
        $token = $this->ticket($registration);
        $this->loginAs($event->organizer)->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertOk();
        $this->assertDatabaseHas('attendances', ['registration_id' => $registration->id, 'status' => 'present', 'recorded_by' => $event->organizer_id]);
        $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertConflict();
        $this->assertDatabaseCount('attendances', 1);
        $this->loginAs($registration->user)->getJson('/api/registrations')->assertOk()->assertJsonPath('data.0.attendance.status', 'present');
    }

    public function test_tickets_and_scanning_enforce_authentication_roles_and_ownership(): void
    {
        $event = $this->event();
        $registration = $this->registration($event);
        $this->getJson('/api/registrations/'.$registration->id.'/ticket')->assertUnauthorized();
        $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => 'invalid'])->assertUnauthorized();
        $token = $this->ticket($registration);
        $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertForbidden();
        $this->loginAs(User::factory()->create())->getJson('/api/registrations/'.$registration->id.'/ticket')->assertForbidden();
        $this->loginAs(User::factory()->create(['role' => 'organizer']))->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertForbidden();
        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_altered_malformed_and_wrong_event_tickets_are_rejected(): void
    {
        $event = $this->event();
        $token = $this->ticket($this->registration($event));
        $this->loginAs($event->organizer)->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => 'invalid'])->assertUnprocessable()->assertJsonValidationErrors('token');
        $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => substr($token, 0, -1).(str_ends_with($token, 'a') ? 'b' : 'a')])->assertUnprocessable();
        $other = $this->event();
        $this->loginAs($other->organizer)->postJson('/api/events/'.$other->id.'/qr-check-in', ['token' => $token])->assertUnprocessable();
        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_scanning_is_limited_to_the_published_event_schedule(): void
    {
        $event = $this->event();
        $registration = $this->registration($event);
        $token = $this->ticket($registration);
        $this->loginAs($event->organizer);
        foreach ([['starts_at' => now()->addHour()], ['starts_at' => now()->subHours(2), 'ends_at' => now()], ['ends_at' => now()->addHour(), 'status' => 'cancelled']] as $changes) {
            $event->update($changes);
            $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertConflict();
        }
        $this->assertDatabaseCount('attendances', 0);
        $this->loginAs($registration->user)->getJson('/api/registrations/'.$registration->id.'/ticket')->assertConflict();
    }

    public function test_cancelled_registration_and_inactive_student_are_rejected(): void
    {
        $event = $this->event();
        $registration = $this->registration($event);
        $token = $this->ticket($registration);
        $registration->update(['status' => 'cancelled']);
        $this->loginAs($registration->user)->getJson('/api/registrations/'.$registration->id.'/ticket')->assertConflict();
        $this->loginAs($event->organizer)->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertConflict();
        $registration->update(['status' => 'registered']);
        $registration->user->forceFill(['is_active' => false])->save();
        $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertConflict();
        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_admin_can_scan_but_cannot_overwrite_existing_attendance(): void
    {
        $event = $this->event();
        $registration = $this->registration($event);
        $token = $this->ticket($registration);
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $this->loginAs($admin)->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertOk();
        $registration->attendance()->update(['status' => 'absent']);
        $this->postJson('/api/events/'.$event->id.'/qr-check-in', ['token' => $token])->assertConflict();
        $this->assertDatabaseHas('attendances', ['registration_id' => $registration->id, 'status' => 'absent', 'recorded_by' => $admin->id]);
    }
}
