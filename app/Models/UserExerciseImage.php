<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserExerciseImage extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'exercise_id',
        'image_url',
        'male_image_url',
        'female_image_url',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
