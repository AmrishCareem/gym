<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\WorkoutPrescription;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PrescriptionUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_upload_stream_and_delete_legs_prescription_pdf(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $this->actingAs($user);

        $pdf = UploadedFile::fake()->create('legs-workout-atlas.pdf', 120, 'application/pdf');

        $upload = $this->postJson('/api/prescriptions/Legs', [
            'pdf' => $pdf,
        ]);

        $upload->assertOk()
            ->assertJsonPath('category', 'Legs')
            ->assertJsonPath('fileName', 'legs-workout-atlas.pdf')
            ->assertJsonPath('mimeType', 'application/pdf');

        $record = WorkoutPrescription::query()->where('category', 'Legs')->first();
        $this->assertNotNull($record);
        Storage::disk('local')->assertExists($record->file_path);

        $bootstrap = $this->getJson('/api/bootstrap');
        $bootstrap->assertOk()
            ->assertJsonPath('prescriptions.Legs.fileName', 'legs-workout-atlas.pdf');

        $stream = $this->get('/api/prescriptions/Legs/file');
        $stream->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $delete = $this->deleteJson('/api/prescriptions/Legs');
        $delete->assertOk()->assertJsonPath('deleted', true);

        $this->assertDatabaseMissing('workout_prescriptions', ['category' => 'Legs']);
        Storage::disk('local')->assertMissing($record->file_path);
    }

    public function test_rejects_invalid_category_or_non_pdf_file(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->postJson('/api/prescriptions/InvalidCat', [
            'pdf' => UploadedFile::fake()->create('test.pdf', 10, 'application/pdf'),
        ])->assertStatus(422);

        $this->postJson('/api/prescriptions/Legs', [
            'pdf' => UploadedFile::fake()->create('not-a-pdf.txt', 10, 'text/plain'),
        ])->assertStatus(422);
    }
}
