<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function users(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:200']]);
        $q = User::query();
        if (! empty($data['search'])) {
            $q->where(fn ($q) => $q->where('name', 'like', '%'.$data['search'].'%')->orWhere('email', 'like', '%'.$data['search'].'%'));
        }

        return response()->json($q->select(['id', 'name', 'email', 'role', 'is_active', 'student_number', 'program', 'year_level'])->orderBy('name')->orderBy('id')->paginate(20));
    }

    public function updateUser(Request $request, User $user): JsonResponse
    {
        $data = $request->validate(['role' => ['sometimes', 'in:student,organizer,admin'], 'is_active' => ['sometimes', 'boolean']]);
        DB::transaction(function () use ($user, $data): void {
            $admins = User::where('role', 'admin')->where('is_active', true)->orderBy('id')->lockForUpdate()->get();
            $user = User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            $role = $data['role'] ?? $user->role;
            $active = $data['is_active'] ?? $user->is_active;
            abort_if($user->role === 'admin' && $user->is_active && ($role !== 'admin' || ! $active) && $admins->count() <= 1, 409, 'The last active administrator must remain active.');
            abort_if($user->role === 'organizer' && ($role !== 'organizer' || ! $active) && $user->organizedEvents()->whereIn('status', ['draft', 'published'])->exists(), 409, 'Complete or cancel this organizer’s unfinished events first.');
            $user->forceFill(['role' => $role, 'is_active' => $active])->save();
        }, 3);

        return response()->json(['message' => 'Account updated.']);
    }

    public function categories(): JsonResponse
    {
        return response()->json(Category::orderBy('name')->get());
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100', 'unique:categories,name'], 'description' => ['nullable', 'string', 'max:2000']]);

        return response()->json(Category::create($data), 201);
    }

    public function updateCategory(Request $request, Category $category): JsonResponse
    {
        $data = $request->validate(['name' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('categories', 'name')->ignore($category->id)], 'description' => ['nullable', 'string', 'max:2000'], 'is_active' => ['sometimes', 'boolean']]);
        $category->update($data);

        return response()->json($category);
    }
}
