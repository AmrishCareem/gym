<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutExercise extends Model
{
    public $incrementing = false;

    public $timestamps = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'workout_session_id',
        'sort_order',
        'exercise_id',
        'exercise_name',
        'primary_muscle',
        'equipment',
        'rest_seconds',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'rest_seconds' => 'integer',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(WorkoutSession::class, 'workout_session_id');
    }

    public function sets(): HasMany
    {
        return $this->hasMany(WorkoutSet::class, 'workout_exercise_id')
            ->orderBy('sort_order');
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'exerciseId' => $this->exercise_id,
            'exerciseName' => $this->exercise_name,
            'primaryMuscle' => $this->primary_muscle,
            'equipment' => $this->equipment,
            'restSeconds' => (int) $this->rest_seconds,
            'notes' => $this->notes,
            'sets' => $this->sets->map(
                fn (WorkoutSet $s) => $s->toFrontendArray(),
            )->values()->all(),
        ];
    }
}
