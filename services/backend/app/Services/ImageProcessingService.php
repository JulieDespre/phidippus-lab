<?php

namespace App\Services;

use App\Models\Image;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ImageProcessingService
{
    private const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

    private const MAX_THUMBNAIL_BYTES = 1024 * 1024;

    public function process(string $imageId): void
    {
        $image = Image::findOrFail($imageId);

        if (! in_array($image->security_status, [
            'pending',
            'processing',
        ], true)) {
            return;
        }

        $image->security_status = 'processing';
        $image->saveOrFail();

        $disk = Storage::disk('local');

        $original = $disk->get($image->storage_key);

        if (! is_string($original) || $original === '') {
            throw new RuntimeException(
                'Original image could not be read.'
            );
        }

        if (! hash_equals(
            $image->sha256,
            hash('sha256', $original)
        )) {
            $this->quarantine($image);

            return;
        }

        $response = Http::acceptJson()
            ->connectTimeout(config('services.vision.connect_timeout'))
            ->timeout(config('services.vision.timeout'))
            ->withoutRedirecting()
            ->withBody($original, 'application/octet-stream')
            ->post(
                rtrim(config('services.vision.url'), '/')
                    . '/v1/images/process'
            );

        if (in_array($response->status(), [413, 422], true)) {

            $this->quarantine($image);

            return;
        }

        $response->throw();

        if (! $response->successful()) {
            throw new RuntimeException(
                'Unexpected Vision response.'
            );
        }

        $data = $response->json();

        if (! is_array($data)) {
            throw new RuntimeException(
                'Invalid Vision response.'
            );
        }

        $safeImage = $this->decodeImage(
            $data['safe_image'] ?? null,
            self::MAX_IMAGE_BYTES
        );

        $thumbnail = $this->decodeImage(
            $data['thumbnail'] ?? null,
            self::MAX_THUMBNAIL_BYTES
        );

        $dimensions = $this->validateJpeg($safeImage, 4096);

        $this->validateJpeg($thumbnail, 512);

        $this->validateMetadata(
            $data,
            $safeImage,
            $dimensions
        );

        $directory = "processed/{$image->id}";

        $safeStorageKey = "{$directory}/normalized.jpg";

        $thumbnailStorageKey = "{$directory}/thumbnail.jpg";

        if (! $disk->put(
            $safeStorageKey,
            $safeImage,
            'private'
        )) {
            throw new RuntimeException(
                'Unable to save processed image.'
            );
        }

        if (! $disk->put(
            $thumbnailStorageKey,
            $thumbnail,
            'private'
        )) {
            throw new RuntimeException(
                'Unable to save thumbnail.'
            );
        }

        $image->safe_storage_key = $safeStorageKey;

        $image->thumbnail_storage_key = $thumbnailStorageKey;

        $image->safe_sha256 = hash('sha256', $safeImage);

        $image->width_px = $dimensions[0];

        $image->height_px = $dimensions[1];

        $image->security_status = 'safe';

        $image->processed_at = now();

        $image->saveOrFail();
    }

    private function quarantine(Image $image): void
    {
        $image->security_status = 'quarantined';

        $image->processed_at = now();

        $image->saveOrFail();
    }

    private function decodeImage(
        mixed $encoded,
        int $maxBytes
    ): string {

        $maxEncodedBytes = 4 * (int) ceil($maxBytes / 3);

        if (
            ! is_string($encoded)
            || strlen($encoded) > $maxEncodedBytes
        ) {
            throw new RuntimeException(
                'Invalid encoded image.'
            );
        }

        $decoded = base64_decode($encoded, true);

        if (
            $decoded === false
            || $decoded === ''
            || strlen($decoded) > $maxBytes
        ) {
            throw new RuntimeException(
                'Invalid decoded image.'
            );
        }

        return $decoded;
    }

    private function validateJpeg(
        string $content,
        int $maxDimension
    ): array {

        $dimensions = getimagesizefromstring($content);

        if (
            $dimensions === false
            || $dimensions[2] !== IMAGETYPE_JPEG
            || $dimensions[0] <= 0
            || $dimensions[1] <= 0
            || $dimensions[0] > $maxDimension
            || $dimensions[1] > $maxDimension
        ) {
            throw new RuntimeException(
                'Invalid JPEG returned by Vision.'
            );
        }

        return $dimensions;
    }

    private function validateMetadata(
        array $data,
        string $safeImage,
        array $dimensions
    ): void {

        if (
            ($data['mime_type'] ?? null) !== 'image/jpeg'
            || ($data['size_bytes'] ?? null) !== strlen($safeImage)
            || ($data['width_px'] ?? null) !== $dimensions[0]
            || ($data['height_px'] ?? null) !== $dimensions[1]
            || ! is_string($data['sha256'] ?? null)
            || ! hash_equals(
                $data['sha256'],
                hash('sha256', $safeImage)
            )
        ) {
            throw new RuntimeException(
                'Vision metadata verification failed.'
            );
        }
    }
}
