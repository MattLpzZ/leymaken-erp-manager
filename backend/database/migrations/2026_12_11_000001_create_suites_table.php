<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('suites', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('slug')->unique();
            $table->string('color', 20);
            $table->string('badge_class', 40);
            $table->string('descripcion')->nullable();
        });

        // Seed the 7 approved suites
        DB::table('suites')->insert([
            ['nombre' => 'Commerce',     'slug' => 'commerce',     'color' => '#34d399', 'badge_class' => 'badge-green',  'descripcion' => 'POS + tienda online'],
            ['nombre' => 'eCommerce',    'slug' => 'ecommerce',    'color' => '#34d399', 'badge_class' => 'badge-green',  'descripcion' => 'Tienda online sin POS'],
            ['nombre' => 'Construcción', 'slug' => 'construccion', 'color' => '#f59e0b', 'badge_class' => 'badge-amber',  'descripcion' => 'Proyectos y contratos'],
            ['nombre' => 'Agrimensura',  'slug' => 'agrimensura',  'color' => '#14b8a6', 'badge_class' => 'badge-teal',   'descripcion' => 'Levantamientos y mapas'],
            ['nombre' => 'Préstamos',    'slug' => 'prestamos',    'color' => '#8b5cf6', 'badge_class' => 'badge-violet', 'descripcion' => 'Fintech / cooperativas'],
            ['nombre' => 'Gerencia',     'slug' => 'gerencia',     'color' => '#f59e0b', 'badge_class' => 'badge-amber',  'descripcion' => 'Inteligencia de gerencia'],
            ['nombre' => 'Booking',      'slug' => 'booking',      'color' => '#0ea5e9', 'badge_class' => 'badge-sky',    'descripcion' => 'Reservas y tours'],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('suites');
    }
};
