<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AppSetting extends Model
{
    protected $fillable = [
        'user_id',
        'key',
        'unit',
        'default_rest_seconds',
        'sound_enabled',
        'guide_gender',
    ];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'default_rest_seconds' => 'integer',
            'sound_enabled' => 'boolean',
        ];
    }

    public static function forUser(User $user): self
    {
        return self::firstOrCreate(
            ['user_id' => $user->id],
            [
                'key' => 'user-'.$user->id,
                'unit' => 'kg',
                'default_rest_seconds' => 90,
                'sound_enabled' => true,
                'guide_gender' => 'male',
            ],
        );
    }

    public function toFrontendArray(): array
    {
        return [
            'unit' => $this->unit,
            'defaultRestSeconds' => (int) $this->default_rest_seconds,
            'soundEnabled' => (bool) $this->sound_enabled,
            'guideGender' => $this->guide_gender,
        ];
    }
}
