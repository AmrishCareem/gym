<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlannedWorkoutDay extends Model
{
    protected $fillable = [
        'user_id',
        'date',
        'title',
        'category',
        'is_rest_day',
        'notes',
        'exercises',
    ];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'is_rest_day' => 'boolean',
            'exercises' => 'array',
        ];
    }

    public function toFrontendArray(): array
    {
        return [
            'date' => $this->date,
            'title' => $this->title,
            'category' => $this->category,
            'isRestDay' => (bool) $this->is_rest_day,
            'notes' => $this->notes,
            'exercises' => $this->exercises ?? [],
        ];
    }
}
