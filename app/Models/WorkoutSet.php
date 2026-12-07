<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkoutSet extends Model
{
    public $incrementing = false;

    public $timestamps = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'workout_exercise_id',
        'sort_order',
        'weight',
        'reps',
        'completed',
        'is_warmup',
        'rpe',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'weight' => 'float',
            'reps' => 'integer',
            'completed' => 'boolean',
            'is_warmup' => 'boolean',
            'rpe' => 'float',
        ];
    }

    public function workoutExercise(): BelongsTo
    {
        return $this->belongsTo(WorkoutExercise::class, 'workout_exercise_id');
    }

    public function toFrontendArray(): array
    {
        $payload = [
            'id' => $this->id,
            'weight' => (float) $this->weight,
            'reps' => (int) $this->reps,
            'completed' => (bool) $this->completed,
        ];

        if ($this->is_warmup) {
            $payload['isWarmup'] = true;
        }
        if ($this->rpe !== null) {
            $payload['rpe'] = (float) $this->rpe;
        }

        return $payload;
    }
}
