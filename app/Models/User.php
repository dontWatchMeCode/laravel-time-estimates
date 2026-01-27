<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'is_active',
        'role',
        'email_notifications_enabled',
        'impersonated_by',
        'can_manage_users',
        'can_manage_project_types',
        'can_assign',
        'can_finalize',
        'can_change_tags',
        'can_enforce_blind_estimation',
        'can_update_project_details',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => 'string',
            'email_notifications_enabled' => 'boolean',
            'is_active' => 'boolean',
            'can_manage_users' => 'boolean',
            'can_manage_project_types' => 'boolean',
            'can_assign' => 'boolean',
            'can_finalize' => 'boolean',
            'can_change_tags' => 'boolean',
            'can_enforce_blind_estimation' => 'boolean',
            'can_update_project_details' => 'boolean',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin' || $this->email === config('estimates.admin_email');
    }

    public function isManager(): bool
    {
        return $this->role === 'manager' || $this->email === config('estimates.manager_email');
    }

    public function isAdminOrManager(): bool
    {
        return $this->isAdmin() || $this->isManager();
    }

    public function estimates(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Estimate::class);
    }

    public function inputs(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(EstimateInput::class);
    }

    public function assignedEstimates(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Estimate::class, 'estimate_user')
            ->withPivot('role', 'assigned_at', 'assigned_by');
    }

    public function activities(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Activity::class);
    }

    public function canChangeRoleToNonAdmin(): bool
    {
        if (! $this->isAdmin()) {
            return true;
        }

        $adminCount = User::where('role', 'admin')->count();
        $hasOtherEmailAdmin = User::where('email', config('estimates.admin_email'))
            ->where('id', '!=', $this->id)
            ->exists();

        return $adminCount > 1 || $hasOtherEmailAdmin;
    }

    public function canManageEstimate(Estimate $estimate): bool
    {
        return $this->isAdminOrManager() || $estimate->isOwnedBy($this);
    }

    public function canInputOnEstimate(Estimate $estimate): bool
    {
        return $this->canManageEstimate($estimate) || $estimate->isAssignedTo($this);
    }

    public function canAssignUsers(Estimate $estimate): bool
    {
        return $this->isAdminOrManager() || $estimate->isOwnedBy($this);
    }

    public function canUnassignUsers(Estimate $estimate): bool
    {
        return $this->isAdminOrManager() || $estimate->isOwnedBy($this);
    }

    public function canManageUsers(): bool
    {
        return $this->isAdmin() || ($this->isManager() && $this->can_manage_users);
    }

    public function canManageProjectTypes(): bool
    {
        return $this->isAdmin() || ($this->isManager() && $this->can_manage_project_types);
    }

    public function canAssignUsersOnEstimate(Estimate $estimate): bool
    {
        if ($this->isManager()) {
            return true;
        }

        if ($this->isAdmin()) {
            return true;
        }

        if ($estimate->isOwnedBy($this)) {
            return true;
        }

        return $this->can_assign;
    }

    public function canFinalizeEstimate(Estimate $estimate): bool
    {
        if ($this->isManager()) {
            return true;
        }

        if ($this->isAdmin()) {
            return true;
        }

        if ($estimate->isOwnedBy($this) && $this->can_finalize) {
            return true;
        }

        return false;
    }

    public function canUnfinalizeEstimate(Estimate $estimate): bool
    {
        if ($this->isManager()) {
            return true;
        }

        if ($this->isAdmin()) {
            return true;
        }

        if ($estimate->isOwnedBy($this) && $this->can_finalize) {
            return true;
        }

        return false;
    }

    public function canChangeTags(): bool
    {
        if ($this->isManager()) {
            return true;
        }

        return $this->isAdmin() || $this->can_change_tags;
    }

    public function canEnforceBlindEstimation(): bool
    {
        if ($this->isManager()) {
            return true;
        }

        return $this->isAdmin() || $this->can_enforce_blind_estimation;
    }

    public function canUpdateProjectDetails(Estimate $estimate): bool
    {
        if ($this->isManager()) {
            return true;
        }

        if ($this->isAdmin()) {
            return true;
        }

        if ($estimate->isOwnedBy($this) && $this->can_update_project_details) {
            return true;
        }

        return false;
    }
}
