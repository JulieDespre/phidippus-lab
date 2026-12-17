<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Database\Seeders\SpeciesSeeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SpeciesSeeder::class,
        ]);
    }
}
