<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UserUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('user'));
    }

    public function rules(): array
    {
        $userId = $this->route('user')->id;

        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email,'.$userId],
            'is_active' => ['sometimes', 'boolean'],
            'role' => ['sometimes', 'string', 'in:member,manager,admin'],
            'email_notifications_enabled' => ['sometimes', 'boolean'],
            'can_manage_users' => ['sometimes', 'boolean'],
            'can_manage_project_types' => ['sometimes', 'boolean'],
            'can_assign' => ['sometimes', 'boolean'],
            'can_finalize' => ['sometimes', 'boolean'],
            'can_change_tags' => ['sometimes', 'boolean'],
            'can_enforce_blind_estimation' => ['sometimes', 'boolean'],
            'can_update_project_details' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Name is required.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please provide a valid email address.',
            'email.unique' => 'This email is already in use.',
            'role.in' => 'Role must be one of: member, manager, admin.',
        ];
    }
}
