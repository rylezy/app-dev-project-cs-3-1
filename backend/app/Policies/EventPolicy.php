<?php

namespace App\Policies;

use App\Models\Event;
use App\Models\User;

class EventPolicy
{
    public function manage(User $user, Event $event): bool
    {
        return $user->is_active && ($user->role === 'admin' || ($user->role === 'organizer' && $event->organizer_id === $user->id));
    }
}
