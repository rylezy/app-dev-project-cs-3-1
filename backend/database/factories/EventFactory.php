<?php

namespace Database\Factories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;

class EventFactory extends Factory
{
    protected $model = Event::class;

    public function definition(): array
    {
        return ['organizer_id' => UserFactory::new()->state(['role' => 'organizer']), 'category_id' => CategoryFactory::new(), 'title' => fake()->sentence(4), 'description' => 'Test event description', 'venue' => 'Campus hall', 'starts_at' => now()->addDays(3), 'ends_at' => now()->addDays(3)->addHours(2), 'registration_deadline' => now()->addDays(2), 'capacity' => 20, 'status' => 'published'];
    }
}
