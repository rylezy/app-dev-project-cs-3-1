<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        abort_if(Auth::guard('web')->check(), 409, 'Log out before creating another account.');
        $request->merge(['email' => is_string($request->input('email')) ? Str::lower(trim($request->input('email'))) : $request->input('email')]);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'confirmed', 'max:128', Password::min(8)->letters()->numbers()],
            'student_number' => ['required', 'string', 'max:50', 'unique:users,student_number'],
            'program' => ['required', 'string', 'max:150'],
            'year_level' => ['required', 'integer', 'between:1,6'],
            'role' => ['prohibited'], 'is_active' => ['prohibited'],
        ]);
        unset($data['role'], $data['is_active']);
        $user = new User($data);
        $user->role = 'student';
        $user->is_active = true;
        $user->save();
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return response()->json($this->payload($user), 201);
    }

    public function login(Request $request): JsonResponse
    {
        abort_if(Auth::guard('web')->check(), 409, 'You are already signed in.');
        $data = $request->validate(['email' => ['required', 'email', 'max:255'], 'password' => ['required', 'string', 'max:128']]);
        if (! Auth::guard('web')->attempt(['email' => Str::lower($data['email']), 'password' => $data['password'], 'is_active' => true])) {
            throw ValidationException::withMessages(['email' => 'Credentials are incorrect or the account is inactive.']);
        }
        $request->session()->regenerate();

        return response()->json($this->payload(Auth::guard('web')->user()));
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($this->payload($request->user()));
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    private function payload(User $user): array
    {
        return ['user' => $user->only(['id', 'name', 'email', 'role', 'is_active', 'student_number', 'program', 'year_level']), 'redirect_to' => '/'.$user->role];
    }
}
