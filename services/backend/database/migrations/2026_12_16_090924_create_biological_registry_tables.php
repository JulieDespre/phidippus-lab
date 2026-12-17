<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contributors', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->string('display_name', 100)->nullable();

            $table->timestampsTz();
        });

        Schema::create('species', function (Blueprint $table) {
            $table->id();

            $table->string('genus', 100)->default('Phidippus');
            $table->string('specific_epithet', 100);
            $table->string('scientific_name', 200)->unique();
            $table->string('common_name', 150)->nullable();

            $table->timestampsTz();
        });

        Schema::create('spiders', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('contributor_id')
                ->nullable()
                ->constrained('contributors')
                ->restrictOnDelete();

            $table->foreignId('species_id')
                ->nullable()
                ->constrained('species')
                ->restrictOnDelete();

            $table->string('name', 100)->nullable();

            $table->enum('origin', [
                'captive',
                'wild',
                'unknown',
            ])->default('unknown');

            $table->date('birth_date')->nullable();

            $table->timestampsTz();

            $table->index('contributor_id');
            $table->index('species_id');
        });

        Schema::create('observations', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('spider_id')
                ->nullable()
                ->constrained('spiders')
                ->restrictOnDelete();

            $table->date('observed_on')->nullable();
            $table->timestampTz('observed_at')->nullable();

            $table->enum('sex', [
                'male',
                'female',
                'unknown',
            ])->default('unknown');

            $table->enum('life_stage', [
                'juvenile',
                'subadult',
                'adult',
                'unknown',
            ])->default('unknown');

            $table->unsignedSmallInteger('instar')->nullable();

            $table->enum('activity_level', [
                'active',
                'normal',
                'reduced',
                'inactive',
                'unknown',
            ])->default('unknown');

            $table->enum('suspected_premolt', [
                'yes',
                'no',
                'unknown',
            ])->default('unknown');

            $table->decimal('temperature_c', 5, 2)->nullable();
            $table->decimal('humidity_percent', 5, 2)->nullable();

            $table->text('notes')->nullable();

            $table->timestampsTz();

            $table->index(['spider_id', 'observed_on']);
            $table->index('life_stage');
            $table->index('sex');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('observations');
        Schema::dropIfExists('spiders');
        Schema::dropIfExists('species');
        Schema::dropIfExists('contributors');
    }
};
