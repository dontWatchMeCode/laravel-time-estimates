<?php

namespace App\Enums;

enum EstimateStatus: string
{
    case Draft = 'draft';
    case Finalized = 'finalized';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Finalized => 'Finalized',
        };
    }

    public function isEditable(): bool
    {
        return $this === self::Draft;
    }
}
