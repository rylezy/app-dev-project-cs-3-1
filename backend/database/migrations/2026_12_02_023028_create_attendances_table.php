<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();

            $table->foreignId('registration_id')
                ->unique()
                ->constrained('registrations')
                ->restrictOnDelete();

            $table->enum('status', [
                'present',
                'absent',
            ]);

            $table->foreignId('recorded_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->dateTime('recorded_at')->useCurrent();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};