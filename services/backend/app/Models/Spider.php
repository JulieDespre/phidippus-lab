<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Spider extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'origin',
        'birth_date',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'immutable_date',
        ];
    }

    public function contributor(): BelongsTo
    {
        return $this->belongsTo(Contributor::class);
    }

    public function species(): BelongsTo
    {
        return $this->belongsTo(Species::class);
    }

    public function observations(): HasMany
    {
        return $this->hasMany(Observation::class);
    }

    public function feedingEvents(): HasMany
    {
        return $this->hasMany(FeedingEvent::class);
    }

    public function biologicalEvents(): HasMany
    {
        return $this->hasMany(BiologicalEvent::class);
    }
}
