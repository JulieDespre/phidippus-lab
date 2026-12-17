<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ImageStorageService
{
    public function store(
        UploadedFile $file,
        string $directory,
        string $filename
    ): array {
        $path = $file->getRealPath();

        if ($path === false) {
            throw new RuntimeException(
                'Unable to access the uploaded file.'
            );
        }

        $hash = hash_file('sha256', $path);

        $size = $file->getSize();

        $mimeType = $file->getMimeType();

        if (
            $hash === false ||
            $size === false ||
            $mimeType === null
        ) {
            throw new RuntimeException(
                'Unable to inspect the uploaded file.'
            );
        }

        $storageKey = Storage::disk('local')->putFileAs(
            $directory,
            $file,
            $filename
        );

        if ($storageKey === false) {
            throw new RuntimeException(
                'Unable to store the uploaded file.'
            );
        }

        return [
            'storage_key' => $storageKey,
            'sha256' => $hash,
            'size_bytes' => $size,
            'mime_type' => $mimeType,
        ];
    }

    public function delete(string $storageKey): void
    {
        Storage::disk('local')->delete($storageKey);
    }
}
