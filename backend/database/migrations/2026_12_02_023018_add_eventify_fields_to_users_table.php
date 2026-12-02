<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', [
                'student',
                'organizer',
                'admin',
            ])->default('student')->index();

            $table->boolean('is_active')->default(true);

            $table->string('student_number', 50)->nullable()->unique();
            $table->string('program', 150)->nullable();
            $table->unsignedTinyInteger('year_level')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['student_number']);
            $table->dropIndex(['role']);

            $table->dropColumn([
                'role',
                'is_active',
                'student_number',
                'program',
                'year_level',
            ]);
        });
    }
};