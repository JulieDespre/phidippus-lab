<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BiologicalEvent extends Model
{
    use HasUuids;

    protected $fillable = [
        'event_type',
        'occurred_on',
        'occurred_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'occurred_on' => 'immutable_date',
            'occurred_at' => 'immutable_datetime',
        ];
    }

    public function spider(): BelongsTo
    {
        return $this->belongsTo(Spider::class);
    }
}
