<?php

namespace Database\Seeders;

use App\Models\Exercise;
use Illuminate\Database\Seeder;

class ExerciseSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/exercises.json');
        if (! file_exists($path)) {
            return;
        }

        $items = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        $now = now();

        $rows = [];
        foreach ($items as $item) {
            $rows[] = [
                'id' => $item['id'],
                'name' => $item['name'],
                'category' => $item['category'] ?? 'Full Body',
                'sub_category' => $item['subCategory'] ?? 'General',
                'primary_muscle' => $item['primaryMuscle'] ?? 'Full Body',
                'secondary_muscles' => json_encode($item['secondaryMuscles'] ?? [], JSON_THROW_ON_ERROR),
                'equipment' => $item['equipment'] ?? 'Bodyweight',
                'difficulty' => $item['difficulty'] ?? 'Intermediate',
                'recommended_scheme' => $item['recommendedScheme'] ?? null,
                'instructions' => json_encode($item['instructions'] ?? [], JSON_THROW_ON_ERROR),
                'tips' => $item['tips'] ?? null,
                'is_custom' => (bool) ($item['isCustom'] ?? false),
                'seeded_at' => $item['createdAt'] ?? '2026-01-01T00:00:00.000Z',
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        foreach (array_chunk($rows, 100) as $chunk) {
            Exercise::upsert(
                $chunk,
                ['id'],
                [
                    'name',
                    'category',
                    'sub_category',
                    'primary_muscle',
                    'secondary_muscles',
                    'equipment',
                    'difficulty',
                    'recommended_scheme',
                    'instructions',
                    'tips',
                    'updated_at',
                ],
            );
        }
    }
}
