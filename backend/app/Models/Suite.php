<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Suite extends Model
{
    public $timestamps = false;

    protected $fillable = ['nombre', 'slug', 'color', 'badge_class', 'descripcion'];

    public function clientes(): HasMany
    {
        return $this->hasMany(Cliente::class);
    }
}
