<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\User;
use Database\Factories\EventFactory;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class DatabaseBannerTest extends TestCase
{
    use LazilyRefreshDatabase;

    private function payload(Event $event): array
    {
        return $event->only(['title', 'description', 'venue', 'category_id', 'capacity']) + ['starts_at' => $event->starts_at->toISOString(), 'ends_at' => $event->ends_at->toISOString(), 'registration_deadline' => $event->registration_deadline->toISOString()];
    }

    public function test_database_banners_can_be_published_replaced_and_removed_with_draft_privacy(): void
    {
        config(['eventify.banner_disk' => 'database']);
        $template = EventFactory::new()->create();
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9WQAAAAASUVORK5CYII=');
        $this->actingAs($template->organizer, 'web');
        $response = $this->post('/api/events', $this->payload($template) + ['banner' => UploadedFile::fake()->createWithContent('banner.png', $png)], ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('banner_path', 'database');
        $id = $response->json('id');
        $this->get('/api/events/'.$id.'/banner')->assertOk()->assertHeader('Content-Type', 'image/png')->assertStreamedContent($png);
        Auth::forgetGuards();
        $this->actingAs(User::factory()->create(), 'web')->get('/api/events/'.$id.'/banner')->assertNotFound();
        Auth::forgetGuards();
        $this->actingAs($template->organizer, 'web')->postJson('/api/events/'.$id.'/publish')->assertOk();
        $this->putJson('/api/events/'.$id, $this->payload($template) + ['remove_banner' => true])->assertOk()->assertJsonPath('banner_path', null);
        $this->get('/api/events/'.$id.'/banner')->assertNotFound();
        $this->assertDatabaseMissing('event_banners', ['event_id' => $id]);
        $this->post('/api/events/'.$id, $this->payload($template) + ['_method' => 'PUT', 'banner' => UploadedFile::fake()->createWithContent('replacement.png', $png)], ['Accept' => 'application/json'])->assertOk();
        $this->assertDatabaseCount('event_banners', 1);
        $this->get('/api/events/'.$id.'/banner')->assertOk()->assertStreamedContent($png);
    }
}
