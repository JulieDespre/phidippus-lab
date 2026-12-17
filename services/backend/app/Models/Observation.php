<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Observation extends Model
{
    use HasUuids;

    protected $fillable = [
        'observed_on',
        'observed_at',
        'sex',
        'life_stage',
        'instar',
        'activity_level',
        'suspected_premolt',
        'temperature_c',
        'humidity_percent',
        'notes',
        'meal_context',
    ];

    public function lastFeedingEvent(): BelongsTo
    {
        return $this->belongsTo(
            FeedingEvent::class,
            'last_feeding_event_id'
        );
    }

    public function relatedFeedingEvent(): BelongsTo
    {
        return $this->belongsTo(
            FeedingEvent::class,
            'related_feeding_event_id'
        );
    }

    protected function casts(): array
    {
        return [
            'observed_on' => 'immutable_date',
            'observed_at' => 'immutable_datetime',
            'instar' => 'integer',
            'temperature_c' => 'decimal:2',
            'humidity_percent' => 'decimal:2',
            'meal_context' => 'string',
        ];
    }

    public function spider(): BelongsTo
    {
        return $this->belongsTo(Spider::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(Image::class);
    }
}
