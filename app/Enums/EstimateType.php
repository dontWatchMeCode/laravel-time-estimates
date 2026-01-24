<?php

namespace App\Enums;

enum EstimateType: string
{
    case Rough = 'rough';
    case Detailed = 'detailed';

    public function label(): string
    {
        return match ($this) {
            self::Rough => 'Rough',
            self::Detailed => 'Detailed',
        };
    }
}
