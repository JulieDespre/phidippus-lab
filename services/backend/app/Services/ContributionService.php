<?php

namespace App\Services;

use App\Models\Consent;
use App\Models\Contribution;
use App\Models\Image;
use App\Models\ImageSource;
use App\Models\Observation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class ContributionService
{
    public function __construct(
        private readonly ImageStorageService $imageStorage
    ) {}

    public function create(array $data): Contribution
    {
        $storedFiles = [];

        try {
            return DB::transaction(function () use ($data, &$storedFiles) {

                $contribution = new Contribution();

                $contribution->origin = 'community';
                $contribution->submitted_at = now();

                $contribution->saveOrFail();

                $this->recordConsents($contribution, $data);

                foreach ($data['photos'] as $photo) {

                    $observation = new Observation();

                    $observation->observed_on =
                        $photo['observed_on'] ?? null;

                    $observation->notes =
                        $photo['notes'] ?? null;

                    $observation->saveOrFail();

                    $imageId = (string) Str::uuid();

                    $directory = "contributions/{$contribution->id}";

                    $filename = "{$imageId}.upload";

                    $storageKey = "{$directory}/{$filename}";

                    $storedFiles[] = $storageKey;

                    $storedImage = $this->imageStorage->store(
                        $photo['file'],
                        $directory,
                        $filename
                    );

                    $image = new Image();

                    $image->id = $imageId;

                    $image->contribution_id = $contribution->id;

                    $image->observation_id = $observation->id;

                    $image->storage_key = $storedImage['storage_key'];

                    $image->sha256 = $storedImage['sha256'];

                    $image->size_bytes = $storedImage['size_bytes'];

                    $image->mime_type = $storedImage['mime_type'];

                    $image->orientation =
                        $photo['orientation'] ?? 'unknown';

                    $image->security_status = 'pending';

                    $image->moderation_status = 'pending';

                    $image->review_status = 'pending';

                    $image->saveOrFail();

                    $source = new ImageSource();

                    $source->image_id = $image->id;

                    $source->source_type = 'community';

                    $source->saveOrFail();
                }

                return $contribution;
            });
        } catch (Throwable $exception) {

            foreach ($storedFiles as $storageKey) {

                try {
                    $this->imageStorage->delete($storageKey);
                } catch (Throwable $cleanupException) {
                    report($cleanupException);
                }
            }

            throw $exception;
        }
    }

    private function recordConsents(
        Contribution $contribution,
        array $data
    ): void {

        $permissions = [
            'education' => true,
            'scientific_research' => true,
            'model_training' => true,
            'public_gallery' => (bool) ($data['public_gallery'] ?? false),
            'public_dataset' => (bool) ($data['public_dataset'] ?? false),
        ];

        foreach ($permissions as $purpose => $granted) {

            $consent = new Consent();

            $consent->contribution_id = $contribution->id;

            $consent->purpose = $purpose;

            $consent->granted = $granted;

            $consent->policy_version =
                config('contributions.policy_version');

            $consent->consent_text =
                config("contributions.consents.{$purpose}");

            $consent->recorded_at = now();

            $consent->saveOrFail();
        }
    }
}
