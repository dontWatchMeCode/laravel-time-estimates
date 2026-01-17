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
    ];

    public function estimate(): BelongsTo
    {
        return $this->belongsTo(Estimate::class);
    }

    public function inputs(): HasMany
    {
        return $this->hasMany(EstimateInput::class);
    }
}
