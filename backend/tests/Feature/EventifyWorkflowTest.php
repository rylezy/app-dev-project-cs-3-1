<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Database\Factories\EventFactory;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EventifyWorkflowTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeTime();
    }

    private function loginAs(User $user, string $guard = 'web'): static
    {
        Auth::forgetGuards();

        return $this->actingAs($user, $guard);
    }

    private function account(string $role = 'student'): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => true]);
    }

    private function event(array $data = []): Event
    {
        return EventFactory::new()->create($data);
    }

    private function signup(): array
    {
        return ['name' => 'New Student', 'email' => 'new@example.test', 'password' => 'ValidPassword123', 'password_confirmation' => 'ValidPassword123', 'student_number' => 'NEW-001', 'program' => 'BSCS', 'year_level' => 3];
    }

    private function enrollment(User $student, Event $event): Registration
    {
        return $student->registrations()->create(['event_id' => $event->id, 'status' => 'registered', 'registered_at' => now()]);
    }

    private function eventPayload(Event $event): array
    {
        return ['title' => $event->title, 'description' => $event->description, 'venue' => $event->venue, 'category_id' => $event->category_id, 'starts_at' => $event->starts_at->toISOString(), 'ends_at' => $event->ends_at->toISOString(), 'registration_deadline' => $event->registration_deadline->toISOString(), 'capacity' => $event->capacity];
    }

    public function test_logged_out_browser_gets_json_401(): void
    {
        $this->get('/api/user')->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');
    }

    public function test_registration_creates_a_student_and_authenticates(): void
    {
        $response = $this->postJson('/auth/register', $this->signup());
        $response->assertCreated()->assertJsonPath('user.role', 'student');
        $this->assertDatabaseHas('users', ['email' => 'new@example.test', 'role' => 'student', 'is_active' => 1]);
        $this->assertAuthenticated('web');
    }

    public function test_public_signup_cannot_assign_admin(): void
    {
        $this->postJson('/auth/register', [...$this->signup(), 'role' => 'admin'])->assertUnprocessable()->assertJsonValidationErrors('role');
        $this->assertDatabaseMissing('users', ['email' => 'new@example.test']);
    }

    public function test_duplicate_account_and_confirmation_are_validated(): void
    {
        $this->account();
        $data = $this->signup();
        $data['password_confirmation'] = 'different';
        $this->postJson('/auth/register', $data)->assertUnprocessable()->assertJsonValidationErrors('password');
        $user = $this->account();
        $data = $this->signup();
        $data['email'] = $user->email;
        $this->postJson('/auth/register', $data)->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_login_and_logout_revoke_access(): void
    {
        $user = User::factory()->create(['password' => 'ValidPassword123']);
        $this->postJson('/auth/login', ['email' => $user->email, 'password' => 'ValidPassword123'])->assertOk()->assertJsonPath('user.id', $user->id);
        $this->postJson('/auth/logout')->assertNoContent();
        $this->assertGuest('web');
        Auth::forgetGuards();
        $this->getJson('/api/user')->assertUnauthorized();
    }

    public function test_inactive_account_and_wrong_password_cannot_login(): void
    {
        $user = User::factory()->create(['password' => 'ValidPassword123', 'is_active' => false]);
        $this->postJson('/auth/login', ['email' => $user->email, 'password' => 'ValidPassword123'])->assertUnprocessable();
        $this->assertGuest('web');
        $user->forceFill(['is_active' => true])->save();
        $this->postJson('/auth/login', ['email' => $user->email, 'password' => 'wrong'])->assertUnprocessable();
    }

    public function test_role_permissions_and_existing_deactivated_session(): void
    {
        $student = $this->account();
        $this->loginAs($student, 'web')->getJson('/api/access/admin')->assertForbidden();
        $student->forceFill(['is_active' => false])->save();
        $this->getJson('/api/user')->assertForbidden();
    }

    public function test_anonymous_catalogue_hides_drafts_and_personal_data(): void
    {
        $public = $this->event();
        $draft = $this->event(['status' => 'draft']);
        $this->getJson('/api/events')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $public->id)->assertJsonMissingPath('data.0.organizer.email');
        $this->getJson('/api/events/'.$draft->id)->assertNotFound();
    }

    public function test_category_filter_and_search_find_the_matching_event(): void
    {
        $event = $this->event(['title' => 'Robotics Workshop']);
        $this->event(['title' => 'Music Day']);
        $this->getJson('/api/events?search=Robotics&category='.$event->category_id)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $event->id);
    }

    public function test_organizer_can_save_and_publish_a_draft(): void
    {
        $organizer = $this->account('organizer');
        $template = $this->event();
        $response = $this->loginAs($organizer, 'web')->postJson('/api/events', $this->eventPayload($template));
        $response->assertCreated()->assertJsonPath('status', 'draft')->assertJsonPath('organizer_id', $organizer->id);
        $id = $response->json('id');
        $this->postJson('/api/events/'.$id.'/publish')->assertOk();
        $this->assertDatabaseHas('events', ['id' => $id, 'status' => 'published']);
    }

    public function test_event_ownership_is_enforced_for_changes_and_reports(): void
    {
        $event = $this->event();
        $other = $this->account('organizer');
        $this->loginAs($other, 'web')->putJson('/api/events/'.$event->id, $this->eventPayload($event))->assertForbidden();
        $this->getJson('/api/events/'.$event->id.'/report')->assertForbidden();
        $this->postJson('/api/events/'.$event->id.'/cancel', ['reason' => 'Wrong owner'])->assertForbidden();
        $this->assertDatabaseHas('events', ['id' => $event->id, 'status' => 'published']);
    }

    public function test_event_policy_covers_owner_other_student_and_admin(): void
    {
        $event = $this->event();
        $this->assertTrue(Gate::forUser($event->organizer)->allows('manage', $event));
        $this->assertTrue(Gate::forUser($this->account('admin'))->allows('manage', $event));
        $this->assertFalse(Gate::forUser($this->account('organizer'))->allows('manage', $event));
        $this->assertFalse(Gate::forUser($this->account())->allows('manage', $event));
    }

    public function test_dates_and_capacity_validation_reject_invalid_events(): void
    {
        $template = $this->event();
        $data = $this->eventPayload($template);
        $data['ends_at'] = $data['starts_at'];
        $data['capacity'] = 0;
        $this->loginAs($template->organizer, 'web')->postJson('/api/events', $data)->assertUnprocessable()->assertJsonValidationErrors(['ends_at', 'capacity']);
    }

    public function test_last_seat_duplicate_cancellation_and_reregistration(): void
    {
        $event = $this->event(['capacity' => 1]);
        $one = $this->account();
        $two = $this->account();
        $response = $this->loginAs($one, 'web')->postJson('/api/events/'.$event->id.'/registrations');
        $response->assertCreated();
        $id = $response->json('id');
        $this->postJson('/api/events/'.$event->id.'/registrations')->assertConflict();
        $this->loginAs($two, 'web')->postJson('/api/events/'.$event->id.'/registrations')->assertConflict();
        $this->loginAs($one, 'web')->postJson('/api/registrations/'.$id.'/cancel')->assertOk();
        $this->postJson('/api/events/'.$event->id.'/registrations')->assertCreated()->assertJsonPath('id', $id);
        $this->assertDatabaseCount('registrations', 1);
    }

    public function test_closed_or_cancelled_event_rejects_registration(): void
    {
        $event = $this->event(['registration_deadline' => now()]);
        $this->loginAs($this->account(), 'web')->postJson('/api/events/'.$event->id.'/registrations')->assertConflict();
        $event->update(['registration_deadline' => now()->addDay(), 'status' => 'cancelled']);
        $this->postJson('/api/events/'.$event->id.'/registrations')->assertConflict();
        $this->assertDatabaseCount('registrations', 0);
    }

    public function test_registration_cannot_be_cancelled_by_another_student(): void
    {
        $registration = $this->enrollment($this->account(), $this->event());
        $this->loginAs($this->account(), 'web')->postJson('/api/registrations/'.$registration->id.'/cancel')->assertForbidden();
        $this->assertDatabaseHas('registrations', ['id' => $registration->id, 'status' => 'registered']);
    }

    public function test_capacity_cannot_drop_below_existing_registrations(): void
    {
        $event = $this->event();
        $this->enrollment($this->account(), $event);
        $this->enrollment($this->account(), $event);
        $this->loginAs($event->organizer, 'web')->putJson('/api/events/'.$event->id, [...$this->eventPayload($event), 'capacity' => 1])->assertUnprocessable();
        $this->assertDatabaseHas('events', ['id' => $event->id, 'capacity' => 20]);
    }

    public function test_attendance_waits_for_start_and_scopes_registration(): void
    {
        $event = $this->event();
        $registration = $this->enrollment($this->account(), $event);
        $other = $this->enrollment($this->account(), $this->event());
        $this->loginAs($event->organizer, 'web')->postJson('/api/events/'.$event->id.'/attendance/'.$registration->id, ['status' => 'present'])->assertConflict();
        $this->postJson('/api/events/'.$event->id.'/attendance/'.$other->id, ['status' => 'present'])->assertNotFound();
        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_attendance_finalization_and_student_history(): void
    {
        $event = $this->event(['starts_at' => now()->subHours(3), 'ends_at' => now()->subHour(), 'registration_deadline' => now()->subDay()]);
        $student = $this->account();
        $one = $this->enrollment($student, $event);
        $two = $this->enrollment($this->account(), $event);
        $cancelled = $this->enrollment($this->account(), $event);
        $cancelled->update(['status' => 'cancelled']);
        $this->loginAs($event->organizer, 'web')->postJson('/api/events/'.$event->id.'/attendance/'.$one->id, ['status' => 'present'])->assertOk();
        $this->postJson('/api/events/'.$event->id.'/finalize', ['confirmed' => true])->assertOk();
        $this->assertDatabaseHas('attendances', ['registration_id' => $two->id, 'status' => 'absent']);
        $this->assertDatabaseMissing('attendances', ['registration_id' => $cancelled->id]);
        $this->assertDatabaseHas('events', ['id' => $event->id, 'status' => 'completed']);
        $this->getJson('/api/events/'.$event->id.'/report')->assertOk()->assertJsonPath('summary.present', 1)->assertJsonPath('summary.absent', 1)->assertJsonPath('summary.attendance_rate', 50);
        $this->loginAs($student, 'web')->getJson('/api/registrations')->assertOk()->assertJsonPath('data.0.attendance.status', 'present');
    }

    public function test_cancelled_event_keeps_student_history(): void
    {
        $event = $this->event();
        $student = $this->account();
        $registration = $this->enrollment($student, $event);
        $this->loginAs($event->organizer, 'web')->postJson('/api/events/'.$event->id.'/cancel', ['reason' => 'Venue unavailable'])->assertOk();
        $this->loginAs($student, 'web')->getJson('/api/registrations')->assertOk()->assertJsonPath('data.0.event.status', 'cancelled');
        $this->assertModelExists($registration);
    }

    public function test_last_admin_and_unfinished_organizer_are_protected(): void
    {
        $admin = $this->account('admin');
        $event = $this->event();
        $this->loginAs($admin, 'web')->patchJson('/api/admin/users/'.$admin->id, ['is_active' => false])->assertConflict();
        $this->patchJson('/api/admin/users/'.$event->organizer_id, ['role' => 'student'])->assertConflict();
        $this->assertDatabaseHas('users', ['id' => $admin->id, 'is_active' => 1, 'role' => 'admin']);
    }

    public function test_admin_can_manage_categories_and_promote_students(): void
    {
        $student = $this->account();
        $admin = $this->account('admin');
        $response = $this->loginAs($admin, 'web')->postJson('/api/admin/categories', ['name' => 'Research']);
        $response->assertCreated();
        $this->patchJson('/api/admin/categories/'.$response->json('id'), ['is_active' => false])->assertOk();
        $this->patchJson('/api/admin/users/'.$student->id, ['role' => 'organizer'])->assertOk();
        $this->assertDatabaseHas('users', ['id' => $student->id, 'role' => 'organizer']);
    }

    public function test_banner_upload_and_unsafe_file_rejection(): void
    {
        config(['eventify.banner_disk' => 'public']);
        Storage::fake('public');
        $template = $this->event();
        $this->loginAs($template->organizer, 'web');
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9WQAAAAASUVORK5CYII=');
        $response = $this->post('/api/events', [...$this->eventPayload($template), 'banner' => UploadedFile::fake()->createWithContent('banner.png', $png)], ['Accept' => 'application/json']);
        $response->assertCreated();
        Storage::disk('public')->assertExists($response->json('banner_path'));
        $this->post('/api/events', [...$this->eventPayload($template), 'banner' => UploadedFile::fake()->create('unsafe.svg', 1, 'image/svg+xml')], ['Accept' => 'application/json'])->assertUnprocessable();
    }
}
