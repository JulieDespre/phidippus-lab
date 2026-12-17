<?php

namespace Database\Seeders;

use App\Models\Species;
use Illuminate\Database\Seeder;

class SpeciesSeeder extends Seeder
{
    public function run(): void
    {
        $epithets = [
            'regius',
            'audax',
            'otiosus',
            'apacheanus',
            'johnsoni',
            'mystaceus',
        ];

        foreach ($epithets as $epithet) {
            Species::updateOrCreate(
                [
                    'scientific_name' => "Phidippus {$epithet}",
                ],
                [
                    'genus' => 'Phidippus',
                    'specific_epithet' => $epithet,
                ]
            );
        }
    }
}
