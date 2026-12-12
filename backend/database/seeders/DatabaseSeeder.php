<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new \RuntimeException(
                'These demo records may only be seeded locally or in testing.'
            );
        }

        DB::transaction(function () {
            $password = 'EventifyDemo!2026';

            /*
             * Demo accounts.
             */
            $accounts = [
                [
                    'name' => 'Demo Administrator',
                    'email' => 'admin@eventify.test',
                    'role' => 'admin',
                ],
                [
                    'name' => 'Demo Organizer One',
                    'email' => 'organizer1@eventify.test',
                    'role' => 'organizer',
                ],
                [
                    'name' => 'Demo Organizer Two',
                    'email' => 'organizer2@eventify.test',
                    'role' => 'organizer',
                ],
                [
                    'name' => 'Demo Student One',
                    'email' => 'student1@eventify.test',
                    'role' => 'student',
                    'student_number' => 'DEMO-001',
                ],
                [
                    'name' => 'Demo Student Two',
                    'email' => 'student2@eventify.test',
                    'role' => 'student',
                    'student_number' => 'DEMO-002',
                ],
                [
                    'name' => 'Demo Student Three',
                    'email' => 'student3@eventify.test',
                    'role' => 'student',
                    'student_number' => 'DEMO-003',
                ],
            ];

            $users = [];

            foreach ($accounts as $account) {
                $isStudent = $account['role'] === 'student';

                $user = User::firstOrNew([
                    'email' => $account['email'],
                ]);

                $user->forceFill([
                    'name' => $account['name'],
                    'password' => $password,
                    'role' => $account['role'],
                    'is_active' => true,
                    'student_number' => $account['student_number'] ?? null,
                    'program' => $isStudent ? 'BS Computer Science' : null,
                    'year_level' => $isStudent ? 3 : null,
                ]);

                // The User model hashes the password automatically.
                $user->save();

                $users[$account['email']] = $user;
            }

            /*
             * Event categories.
             */
            $categories = [];

            foreach ([
                'Seminar',
                'Workshop',
                'Orientation',
                'Competition',
                'Campus Activity',
            ] as $name) {
                $categories[$name] = Category::updateOrCreate(
                    ['name' => $name],
                    [
                        'description' => "Demo category: {$name}.",
                        'is_active' => true,
                    ]
                );
            }

            $organizer = $users['organizer1@eventify.test'];
            $otherOrganizer = $users['organizer2@eventify.test'];

            $student1 = $users['student1@eventify.test'];
            $student2 = $users['student2@eventify.test'];
            $student3 = $users['student3@eventify.test'];

            /*
             * Dates are relative to when this seeder runs.
             */
            $now = now()->startOfMinute();

            $eventDefinitions = [
                'ongoing' => [
                    'organizer' => $organizer,
                    'title' => '[DEMO] Ongoing Campus Workshop',
                    'category' => 'Workshop',
                    'starts_at' => $now->copy()->subHour(),
                    'capacity' => 50,
                    'status' => 'published',
                ],
                'open' => [
                    'organizer' => $organizer,
                    'title' => '[DEMO] Technology Seminar',
                    'category' => 'Seminar',
                    'starts_at' => $now->copy()->addDays(3),
                    'capacity' => 50,
                    'status' => 'published',
                ],
                'full' => [
                    'organizer' => $organizer,
                    'title' => '[DEMO] Small Coding Workshop',
                    'category' => 'Workshop',
                    'starts_at' => $now->copy()->addDays(5),
                    'capacity' => 1,
                    'status' => 'published',
                ],
                'completed' => [
                    'organizer' => $organizer,
                    'title' => '[DEMO] Completed Orientation',
                    'category' => 'Orientation',
                    'starts_at' => $now->copy()->subDays(2),
                    'capacity' => 100,
                    'status' => 'completed',
                ],
                'draft' => [
                    'organizer' => $otherOrganizer,
                    'title' => '[DEMO] Draft Programming Competition',
                    'category' => 'Competition',
                    'starts_at' => $now->copy()->addDays(7),
                    'capacity' => 30,
                    'status' => 'draft',
                ],
                'cancelled' => [
                    'organizer' => $otherOrganizer,
                    'title' => '[DEMO] Cancelled Campus Activity',
                    'category' => 'Campus Activity',
                    'starts_at' => $now->copy()->addDays(8),
                    'capacity' => null,
                    'status' => 'cancelled',
                ],
            ];

            $events = [];

            foreach ($eventDefinitions as $key => $definition) {
                $startsAt = $definition['starts_at'];

                $event = $definition['organizer']
                    ->organizedEvents()
                    ->firstOrNew([
                        'title' => $definition['title'],
                    ]);

                $event->fill([
                    'category_id' => $categories[$definition['category']]->id,
                    'description' => 'Fictional event for development and demonstration.',
                    'venue' => 'Demo Venue',
                    'starts_at' => $startsAt,
                    'ends_at' => $startsAt->copy()->addHours(2),
                    'registration_deadline' => $startsAt->copy()->subDay(),
                    'capacity' => $definition['capacity'],
                    'banner_path' => null,
                    'status' => $definition['status'],
                    'cancellation_reason' => $key === 'cancelled'
                        ? 'Demo cancellation.'
                        : null,
                ]);

                $event->save();

                $events[$key] = $event;
            }

            /*
             * Registration examples.
             */
            $registrationDefinitions = [
                [$student1, 'ongoing', 'registered'],
                [$student1, 'open', 'registered'],
                [$student3, 'open', 'cancelled'],
                [$student2, 'full', 'registered'],
                [$student1, 'completed', 'registered'],
                [$student2, 'completed', 'registered'],
            ];

            $completedRegistrations = [];

            foreach ($registrationDefinitions as [$student, $eventKey, $status]) {
                $event = $events[$eventKey];

                $registeredAt = $eventKey === 'completed'
                    ? $event->starts_at->copy()->subDays(2)
                    : $now->copy()->subHours(2);

                $registration = $student->registrations()->updateOrCreate(
                    ['event_id' => $event->id],
                    [
                        'status' => $status,
                        'registered_at' => $registeredAt,
                        'cancelled_at' => $status === 'cancelled'
                            ? $now->copy()->subHour()
                            : null,
                    ]
                );

                if ($eventKey === 'completed') {
                    $completedRegistrations[$student->email] = $registration;
                }
            }

            /*
             * Attendance examples.
             */
            foreach ([
                'student1@eventify.test' => 'present',
                'student2@eventify.test' => 'absent',
            ] as $email => $status) {
                $registration = $completedRegistrations[$email];

                $attendance = $registration->attendance()->firstOrNew();

                $attendance->fill([
                    'status' => $status,
                    'recorded_at' => $events['completed']->ends_at->copy(),
                ]);

                $attendance->recordedBy()->associate($organizer);
                $attendance->save();
            }
        });

        $this->command?->info('Eventify demo records seeded successfully.');
    }
}
