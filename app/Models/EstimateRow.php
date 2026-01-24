<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EstimateRow extends Model
{
    /** @use HasFactory<\Database\Factories\EstimateRowFactory> */
    use HasFactory;

    protected $fillable = [
        'estimate_id',
        'title',
        'description',
        'order',
        'is_suggested',
    ];

    protected function casts(): array
    {
        return [
            'is_suggested' => 'boolean',
        ];
    }

    public function estimate(): BelongsTo
    {
        return $this->belongsTo(Estimate::class);
    }

    public function inputs(): HasMany
    {
        return $this->hasMany(EstimateInput::class);
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'subject_id')
            ->where('subject_type', EstimateRow::class);
    }
}
