<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAdmin extends Command
{
    protected $signature = 'eventify:create-admin';

    protected $description = 'Create an administrator interactively without a password in command history';

    public function handle(): int
    {
        $data = ['name' => $this->ask('Administrator name'), 'email' => $this->ask('Administrator email'), 'password' => $this->secret('Password (at least 12 characters with letters and numbers)')];
        $data['email'] = is_string($data['email']) ? mb_strtolower(trim($data['email'])) : $data['email'];
        $validator = Validator::make($data, ['name' => 'required|string|max:255', 'email' => 'required|email|max:255|unique:users,email', 'password' => ['required', 'max:128', Password::min(12)->letters()->numbers()]]);
        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

return self::FAILURE;
        }
        $user = new User($data);
        $user->role = 'admin';
        $user->is_active = true;
        $user->save();
        $this->info('Administrator created.');

        return self::SUCCESS;
    }
}
