<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('slug')->unique();
            $table->string('email')->nullable();
            $table->enum('plan', ['starter', 'pro', 'enterprise'])->default('starter');
            $table->enum('status', ['activo', 'trial', 'config', 'suspendido'])->default('config');
            $table->foreignId('suite_id')->nullable()->constrained('suites')->nullOnDelete();
            $table->string('db_name')->nullable();
            $table->boolean('api_enabled')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clientes');
    }
};
