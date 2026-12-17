<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contributions', function (Blueprint $table) {

            $table->uuid('id')->primary();

            $table->foreignUuid('contributor_id')
                ->nullable()
                ->constrained('contributors')
                ->nullOnDelete();

            $table->enum('origin', [
                'community',
                'external_import',
            ])->default('community');

            $table->timestampTz('submitted_at')
                ->useCurrent();

            $table->timestampsTz();
        });

        Schema::create('images', function (Blueprint $table) {

            $table->uuid('id')->primary();

            $table->foreignUuid('contribution_id')
                ->constrained('contributions')
                ->cascadeOnDelete();

            $table->foreignUuid('observation_id')
                ->constrained('observations')
                ->restrictOnDelete();

            /*
             * Original file
             */

            $table->string('storage_key')->unique();

            $table->char('sha256', 64)->index();

            $table->unsignedBigInteger('size_bytes');

            $table->string('mime_type', 100);

            /*
             * Processed files
             */

            $table->string('safe_storage_key')
                ->nullable();

            $table->string('thumbnail_storage_key')
                ->nullable();

            $table->char('safe_sha256', 64)
                ->nullable();

            $table->unsignedInteger('width_px')
                ->nullable();

            $table->unsignedInteger('height_px')
                ->nullable();

            /*
             * Scientific information
             */

            $table->enum('orientation', [
                'dorsal',
                'ventral',
                'lateral',
                'frontal',
                'oblique',
                'unknown',
            ])->default('unknown');

            /*
             * Security
             */

            $table->enum('security_status', [
                'pending',
                'processing',
                'safe',
                'quarantined',
                'failed',
            ])->default('pending');

            /*
             * Moderation
             */

            $table->enum('moderation_status', [
                'pending',
                'approved',
                'rejected',
            ])->default('pending');

            $table->foreignId('moderated_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestampTz('moderated_at')
                ->nullable();

            /*
             * Scientific review
             */

            $table->enum('review_status', [
                'pending',
                'usable',
                'partially_usable',
                'unusable',
            ])->default('pending');

            $table->timestampTz('processed_at')
                ->nullable();

            $table->timestampsTz();

            $table->index('security_status');
            $table->index('moderation_status');
            $table->index('review_status');
            $table->index('orientation');
            $table->index('contribution_id');
            $table->index('observation_id');
        });

        Schema::create('image_sources', function (Blueprint $table) {

            $table->uuid('id')->primary();

            $table->foreignUuid('image_id')
                ->unique()
                ->constrained('images')
                ->cascadeOnDelete();

            $table->enum('source_type', [
                'community',
                'inaturalist',
                'wikimedia',
                'gbif',
                'other',
            ])->default('community');

            $table->string('external_id')
                ->nullable();

            $table->string('author')
                ->nullable();

            $table->text('original_url')
                ->nullable();

            $table->string('license_code')
                ->nullable();

            $table->text('license_url')
                ->nullable();

            $table->timestampTz('imported_at')
                ->nullable();

            $table->timestampTz('rights_verified_at')
                ->nullable();

            $table->timestampsTz();

            $table->index([
                'source_type',
                'external_id',
            ]);
        });

        Schema::create('consents', function (Blueprint $table) {

            $table->uuid('id')->primary();

            $table->foreignUuid('contribution_id')
                ->constrained('contributions')
                ->cascadeOnDelete();

            $table->enum('purpose', [
                'education',
                'scientific_research',
                'model_training',
                'public_gallery',
                'public_dataset',
            ]);

            $table->boolean('granted');

            $table->string('policy_version', 30);

            $table->text('consent_text');

            $table->timestampTz('recorded_at')
                ->useCurrent();

            $table->timestampTz('revoked_at')
                ->nullable();

            $table->timestampsTz();

            $table->unique([
                'contribution_id',
                'purpose',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consents');
        Schema::dropIfExists('image_sources');
        Schema::dropIfExists('images');
        Schema::dropIfExists('contributions');
    }
};
