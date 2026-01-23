<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class ProjectType extends Model
{
    /** @use HasFactory<\Database\Factories\ProjectTypeFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
    ];

    protected static function booted(): void
    {
        static::creating(function (ProjectType $projectType) {
            if (empty($projectType->slug)) {
                $projectType->slug = Str::slug($projectType->name);
            }
        });
    }

    public function estimates(): HasMany
    {
        return $this->hasMany(Estimate::class);
    }
}
