<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Species;
use Illuminate\Http\JsonResponse;

class SpeciesController extends Controller
{
    public function index(): JsonResponse
    {
        $species = Species::query()
            ->select([
                'id',
                'scientific_name',
                'common_name',
            ])
            ->orderBy('scientific_name')
            ->get();

        return response()->json([
            'data' => $species,
        ]);
    }
}
