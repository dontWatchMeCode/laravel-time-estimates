<?php

namespace App\Models;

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
        ];
    }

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

    public function isRough(): bool
    {
        return $this->estimate_type === 'rough';
    }

    public function isDetailed(): bool
    {
        return $this->estimate_type === 'detailed';
    }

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
