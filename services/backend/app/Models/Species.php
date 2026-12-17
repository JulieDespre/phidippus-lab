<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Species extends Model
{
    protected $table = 'species';

    protected $fillable = [
        'genus',
        'specific_epithet',
        'scientific_name',
        'common_name',
    ];

    public function spiders(): HasMany
    {
        return $this->hasMany(Spider::class);
    }
}
