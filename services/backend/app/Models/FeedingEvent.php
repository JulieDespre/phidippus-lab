<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeedingEvent extends Model
{
    use HasUuids;

    protected $fillable = [
        'offered_on',
        'offered_at',
        'consumed_on',
        'consumed_at',
        'prey_type',
        'prey_size_mm',
        'prey_count',
        'outcome',
        'consumption_status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'offered_on' => 'immutable_date',
            'offered_at' => 'immutable_datetime',
            'consumed_on' => 'immutable_date',
            'consumed_at' => 'immutable_datetime',
            'prey_size_mm' => 'decimal:2',
            'prey_count' => 'integer',
        ];
    }

    public function spider(): BelongsTo
    {
        return $this->belongsTo(Spider::class);
    }
}
