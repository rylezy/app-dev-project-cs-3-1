<?php

namespace App\Providers;

use App\Models\Event;
use App\Policies\EventPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        Gate::policy(Event::class, EventPolicy::class);
        RateLimiter::for('login', fn (Request $r) => [Limit::perMinute(30)->by($r->ip()), Limit::perMinute(6)->by(Str::lower((string) $r->input('email')).'|'.$r->ip())]);
        RateLimiter::for('register', fn (Request $r) => Limit::perMinute(5)->by($r->ip()));
    }
}
