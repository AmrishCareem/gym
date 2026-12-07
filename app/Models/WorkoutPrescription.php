<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkoutPrescription extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'category',
        'file_name',
        'file_path',
        'file_size',
        'mime_type',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'file_size' => 'integer',
        ];
    }

    /**
     * @return array{
     *   category: string,
     *   fileName: string,
     *   fileSize: int,
     *   mimeType: string,
     *   fileUrl: string,
     *   updatedAt: string|null
     * }
     */
    public function toFrontendArray(): array
    {
        return [
            'category' => $this->category,
            'fileName' => $this->file_name,
            'fileSize' => (int) $this->file_size,
            'mimeType' => $this->mime_type,
            'fileUrl' => '/api/prescriptions/'.rawurlencode($this->category).'/file?v='.($this->updated_at?->timestamp ?? time()),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
