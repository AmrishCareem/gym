<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Exercise extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'user_id',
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
        'image_url',
        'male_image_url',
        'female_image_url',
        'is_custom',
        'seeded_at',
    ];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'secondary_muscles' => 'array',
            'instructions' => 'array',
            'is_custom' => 'boolean',
        ];
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'subCategory' => $this->sub_category,
            'primaryMuscle' => $this->primary_muscle,
            'secondaryMuscles' => $this->secondary_muscles ?? [],
            'equipment' => $this->equipment,
            'difficulty' => $this->difficulty,
            'recommendedScheme' => $this->recommended_scheme,
            'instructions' => $this->instructions ?? [],
            'tips' => $this->tips,
            'imageUrl' => $this->image_url,
            'maleImageUrl' => $this->male_image_url,
            'femaleImageUrl' => $this->female_image_url,
            'isCustom' => (bool) $this->is_custom,
            'createdAt' => $this->seeded_at ?? optional($this->created_at)->toISOString() ?? now()->toISOString(),
        ];
    }
}
