<?php

namespace App\Http\Requests;

use App\Models\Event;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EventRequest extends FormRequest
{
    public function authorize(): bool
    {
        $event = $this->route('event');

        return $event instanceof Event ? $this->user()->can('manage', $event) : $this->user()->role === 'organizer';
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'], 'description' => ['required', 'string', 'max:20000'],
            'venue' => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')->where('is_active', true)],
            'starts_at' => ['required', 'date', 'after:now'], 'ends_at' => ['required', 'date', 'after:starts_at'],
            'registration_deadline' => ['required', 'date', 'before_or_equal:starts_at'],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'banner' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:max_width=6000,max_height=6000'],
            'remove_banner' => ['sometimes', 'boolean'], 'status' => ['prohibited'], 'organizer_id' => ['prohibited'],
        ];
    }
}
