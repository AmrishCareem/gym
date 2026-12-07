<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutSession extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'user_id',
        'title',
        'status',
        'started_at',
        'ended_at',
        'planned_date',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
        ];
    }

    public function exercises(): HasMany
    {
        return $this->hasMany(WorkoutExercise::class, 'workout_session_id')
            ->orderBy('sort_order');
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'startedAt' => $this->started_at,
            'finishedAt' => $this->ended_at,
            'plannedDate' => $this->planned_date,
            'notes' => $this->notes,
            'exercises' => $this->exercises->map(
                fn (WorkoutExercise $ex) => $ex->toFrontendArray(),
            )->values()->all(),
        ];
    }
}
