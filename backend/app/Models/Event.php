<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'category_id',
    'title',
    'description',
    'venue',
    'starts_at',
    'ends_at',
    'registration_deadline',
    'capacity',
    'banner_path',
    'status',
    'cancellation_reason',
])]
class Event extends Model
{
    protected $appends = ['banner_url'];

    public function getBannerUrlAttribute(): ?string
    {
        return $this->banner_path ? '/backend/api/events/'.$this->id.'/banner' : null;
    }

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'registration_deadline' => 'datetime',
            'capacity' => 'integer',
        ];
    }

    public function organizer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }

    public function activeRegistrations(): HasMany
    {
        return $this->hasMany(Registration::class)
            ->where('status', 'registered');
    }
}
