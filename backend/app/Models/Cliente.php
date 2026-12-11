<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends Model
{
    protected $fillable = [
        'nombre', 'slug', 'email', 'plan', 'status',
        'suite_id', 'db_name', 'api_enabled',
    ];

    protected $casts = [
        'api_enabled' => 'boolean',
    ];

    public function suite(): BelongsTo
    {
        return $this->belongsTo(Suite::class);
    }

    public function apiKeys(): HasMany
    {
        return $this->hasMany(ApiKey::class);
    }
}
