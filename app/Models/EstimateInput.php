<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EstimateInput extends Model
{
    /** @use HasFactory<\Database\Factories\EstimateInputFactory> */
    use HasFactory;

    protected $fillable = [
        'estimate_row_id',
        'user_id',
        'hours',
        'hours_from',
        'hours_to',
        'unit',
        'is_range',
        'confidence',
    ];

    protected function casts(): array
    {
        return [
            'hours' => 'decimal:2',
            'hours_from' => 'decimal:2',
            'hours_to' => 'decimal:2',
            'is_range' => 'boolean',
            'confidence' => 'integer',
        ];
    }

    public function row(): BelongsTo
    {
        return $this->belongsTo(EstimateRow::class, 'estimate_row_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function calculateNormalizedHours(array $data): float
    {
        $from = $data['hours_from'] ?? $data['hours'] ?? 0;
        $to = $data['is_range'] ? ($data['hours_to'] ?? $from) : $from;
        $meanInUnit = ($from + $to) / 2;

        return $data['unit'] === 'day' ? $meanInUnit * 8 : $meanInUnit;
    }
}
