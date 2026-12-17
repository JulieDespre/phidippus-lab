<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feeding_events', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('spider_id')
                ->constrained('spiders')
                ->restrictOnDelete();

            $table->date('offered_on')->nullable();
            $table->timestampTz('offered_at')->nullable();

            $table->date('consumed_on')->nullable();
            $table->timestampTz('consumed_at')->nullable();

            $table->string('prey_type', 100)->nullable();
            $table->decimal('prey_size_mm', 6, 2)->nullable();
            $table->unsignedSmallInteger('prey_count')->nullable();

            $table->enum('outcome', [
                'accepted',
                'rejected',
                'unknown',
            ])->default('unknown');

            $table->enum('consumption_status', [
                'consumed',
                'partial',
                'not_consumed',
                'unknown',
            ])->default('unknown');

            $table->text('notes')->nullable();

            $table->timestampsTz();

            $table->index(['spider_id', 'offered_on']);
            $table->index(['spider_id', 'consumed_on']);
        });

        Schema::create('biological_events', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('spider_id')
                ->constrained('spiders')
                ->restrictOnDelete();

            $table->enum('event_type', [
                'molt',
                'water_offered',
                'drinking_observed',
                'egg_laying',
                'hatching',
                'other',
            ]);

            $table->date('occurred_on')->nullable();
            $table->timestampTz('occurred_at')->nullable();

            $table->text('notes')->nullable();

            $table->timestampsTz();

            $table->index([
                'spider_id',
                'event_type',
                'occurred_on',
            ]);
        });

        Schema::table('observations', function (Blueprint $table) {
            $table->foreignUuid('last_feeding_event_id')
                ->nullable()
                ->constrained('feeding_events')
                ->restrictOnDelete();

            $table->foreignUuid('related_feeding_event_id')
                ->nullable()
                ->constrained('feeding_events')
                ->restrictOnDelete();

            $table->enum('meal_context', [
                'before',
                'after',
                'other',
                'unknown',
            ])->default('unknown');

            $table->index('last_feeding_event_id');
            $table->index('related_feeding_event_id');
        });
    }

    public function down(): void
    {
        Schema::table('observations', function (Blueprint $table) {
            $table->dropIndex(['last_feeding_event_id']);
            $table->dropIndex(['related_feeding_event_id']);

            $table->dropConstrainedForeignId('last_feeding_event_id');
            $table->dropConstrainedForeignId('related_feeding_event_id');

            $table->dropColumn('meal_context');
        });

        Schema::dropIfExists('biological_events');
        Schema::dropIfExists('feeding_events');
    }
};
