<?php

namespace App\Jobs;

use App\Models\Image;
use App\Services\ImageProcessingService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Middleware\WithoutOverlapping;
use Throwable;

class ProcessUploadedImage implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 80;

    public function __construct(
        public string $imageId
    ) {}

    public function middleware(): array
    {
        return [
            (new WithoutOverlapping(
                "image-processing:{$this->imageId}"
            ))
                ->expireAfter(120)
                ->dontRelease(),
        ];
    }

    public function backoff(): array
    {
        return [15, 60, 120];
    }

    public function handle(
        ImageProcessingService $service
    ): void {

        $service->process($this->imageId);
    }

    public function failed(?Throwable $exception): void
    {
        Image::query()
            ->whereKey($this->imageId)
            ->whereIn('security_status', [
                'pending',
                'processing',
            ])
            ->update([
                'security_status' => 'failed',
                'processed_at' => now(),
            ]);
    }
}
