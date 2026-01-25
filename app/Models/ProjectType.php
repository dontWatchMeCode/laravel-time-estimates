<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectType extends Model
{
    /** @use HasFactory<\Database\Factories\ProjectTypeFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
    ];

    public function estimates(): HasMany
    {
        return $this->hasMany(Estimate::class);
    }
}
