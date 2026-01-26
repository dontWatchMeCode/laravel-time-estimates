<?php

namespace App\Models;

use App\Enums\EstimateStatus;
use App\Enums\EstimateType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Estimate extends Model
{
    /** @use HasFactory<\Database\Factories\EstimateFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'client_name',
        'status',
        'estimate_type',
        'parent_estimate_id',
        'project_type_id',
        'is_blind',
        'buffer_factor',
        'hourly_rate',
    ];

    protected function casts(): array
    {
        return [
            'is_blind' => 'boolean',
            'buffer_factor' => 'float',
            'hourly_rate' => 'decimal:2',
            'status' => EstimateStatus::class,
            'estimate_type' => EstimateType::class,
        ];
    }

    // ==================
    // Relationships
    // ==================

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function rows(): HasMany
    {
        return $this->hasMany(EstimateRow::class);
    }

    public function projectType(): BelongsTo
    {
        return $this->belongsTo(ProjectType::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Estimate::class, 'parent_estimate_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Estimate::class, 'parent_estimate_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class)->withTimestamps();
    }

    public function assignedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'estimate_user')
            ->withPivot('role', 'assigned_at', 'assigned_by');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'subject_id')
            ->where('subject_type', Estimate::class);
    }

    // ==================
    // Query Scopes
    // ==================

    public function scopeWithTag(Builder $query, int $tagId): Builder
    {
        return $query->whereHas('tags', fn ($q) => $q->where('tags.id', $tagId));
    }

    public function scopeOfProjectType(Builder $query, int $projectTypeId): Builder
    {
        return $query->where('project_type_id', $projectTypeId);
    }

    public function scopeWithCommonRelations(Builder $query): Builder
    {
        return $query->with(['user', 'projectType', 'tags']);
    }

    public function scopeSearch(Builder $query, string $term): Builder
    {
        $escapedTerm = str_replace(['%', '_'], ['\\%', '\\_'], $term);

        return $query->where(function ($q) use ($escapedTerm) {
            $q->where('title', 'like', "%{$escapedTerm}%")
                ->orWhere('client_name', 'like', "%{$escapedTerm}%");
        });
    }

    public function scopeDraft(Builder $query): Builder
    {
        return $query->where('status', EstimateStatus::Draft);
    }

    public function scopeFinalized(Builder $query): Builder
    {
        return $query->where('status', EstimateStatus::Finalized);
    }

    // ==================
    // Helper Methods
    // ==================

    public function isRough(): bool
    {
        return $this->estimate_type === EstimateType::Rough;
    }

    public function isDetailed(): bool
    {
        return $this->estimate_type === EstimateType::Detailed;
    }

    public function isDraft(): bool
    {
        return $this->status === EstimateStatus::Draft;
    }

    public function isFinalized(): bool
    {
        return $this->status === EstimateStatus::Finalized;
    }

    public function isOwnedBy(User $user): bool
    {
        return $this->user_id === $user->id;
    }

    public function isAssignedTo(User $user): bool
    {
        return $this->assignedUsers()->where('users.id', $user->id)->exists();
    }

    // ==================
    // Accessors
    // ==================

    public function getTotalHoursAttribute(): float
    {
        return $this->rows()
            ->join('estimate_inputs', 'estimate_rows.id', '=', 'estimate_inputs.estimate_row_id')
            ->selectRaw('
                CASE
                    WHEN estimate_inputs.is_range = 1 THEN (estimate_inputs.hours_from + estimate_inputs.hours_to) / 2
                    ELSE estimate_inputs.hours
                END *
                CASE
                    WHEN estimate_inputs.unit = \'day\' THEN 8
                    ELSE 1
                END as hours
            ')
            ->pluck('hours')
            ->sum();
    }
}
