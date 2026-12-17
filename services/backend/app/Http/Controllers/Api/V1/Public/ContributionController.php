<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContributionRequest;
use App\Services\ContributionService;
use Illuminate\Http\JsonResponse;

class ContributionController extends Controller
{
    public function policy(): JsonResponse
    {
        return response()->json([
            'data' => [
                'policy_version' =>
                config('contributions.policy_version'),

                'max_photos' =>
                config('contributions.max_photos'),

                'max_photo_size_kb' =>
                config('contributions.max_photo_size_kb'),

                'allowed_mime_types' =>
                config('contributions.allowed_mime_types'),

                'consents' =>
                config('contributions.consents'),
            ],
        ]);
    }

    public function store(
        StoreContributionRequest $request,
        ContributionService $service
    ): JsonResponse {

        $contribution = $service->create(
            $request->validated()
        );

        return response()->json([
            'message' => 'Merci pour ta contribution !',
            'data' => [
                'id' => $contribution->id,
                'status' => 'received',
            ],
        ], 201);
    }
}
