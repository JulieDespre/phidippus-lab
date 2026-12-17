<?php

use App\Http\Controllers\Api\V1\Public\ContributionController;
use App\Http\Controllers\Api\V1\Public\SpeciesController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')
    ->name('api.v1.')
    ->group(function () {

        Route::get('/species', [SpeciesController::class, 'index'])
            ->middleware('throttle:60,1')
            ->name('species.index');

        Route::get(
            '/contribution-policy',
            [ContributionController::class, 'policy']
        )
            ->middleware('throttle:60,1')
            ->name('contributions.policy');

        Route::post(
            '/contributions',
            [ContributionController::class, 'store']
        )
            ->middleware('throttle:5,60,contributions')
            ->name('contributions.store');
    });
