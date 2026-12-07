import { useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Dumbbell,
  ImageOff,
  Pencil,
  Play,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { getRepFrame } from '../data/repdbImages';
import type { Exercise, GuideGender, WeightUnit } from '../types/gym';
import { readImageAsDataUrl } from '../utils/imageUpload';
import { assetUrl } from '../utils/urls';
import { useModalEscape } from '../utils/useModalEscape';
import type {
  ExerciseHistoryPoint,
  ExerciseRecordSummary,
} from '../utils/workoutMath';
import { ExerciseAnimation, type PlaybackSpeed } from './ExerciseAnimation';
import { MuscleMap } from './MuscleMap';
import { ProgressSparkline } from './ProgressSparkline';

interface ExerciseDetailModalProps {
  exercise: Exercise;
  unit: WeightUnit;
  guideGender: GuideGender;
  onChangeGuideGender: (gender: GuideGender) => void;
  record?: ExerciseRecordSummary;
  historyPoints?: ExerciseHistoryPoint[];
  onClose: () => void;
  onAddToWorkout?: (exercise: Exercise) => void;
  onScheduleExercise?: (exercise: Exercise) => void;
  onUpdateImage?: (
    exerciseId: string,
    imageUrl: string | null,
    gender: GuideGender,
  ) => Promise<void>;
  onEditCustom?: (exercise: Exercise) => void;
  onDeleteCustom?: (exercise: Exercise) => void;
}

export function ExerciseDetailModal({
  exercise,
  unit,
  guideGender,
  onChangeGuideGender,
  record,
  historyPoints = [],
  onClose,
  onAddToWorkout,
  onScheduleExercise,
  onUpdateImage,
  onEditCustom,
  onDeleteCustom,
}: ExerciseDetailModalProps) {
  const activeCustomImage =
    guideGender === 'female'
      ? (exercise.femaleImageUrl ?? exercise.imageUrl)
      : (exercise.maleImageUrl ?? exercise.imageUrl);

  const [visualMode, setVisualMode] = useState<'motion' | 'photo'>(
    activeCustomImage ? 'photo' : 'motion',
  );
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useModalEscape(onClose);

  const repPair = getRepFrame(exercise.id);
  const hasMotionAnimation = Boolean(repPair?.start && repPair?.peak);
  const showingPhoto = Boolean(activeCustomImage) && visualMode === 'photo';

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdateImage) return;
    setImageError('');
    try {
      const dataUrl = await readImageAsDataUrl(file);
      await onUpdateImage(exercise.id, dataUrl, guideGender);
      setVisualMode('photo');
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : 'Failed to load image.',
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-detail-title"
      onClick={onClose}
    >
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="modal-header">
          <div>
            <div className="badge-row">
              <span className="badge badge-accent">{exercise.category}</span>
              <span className="badge">{exercise.subCategory}</span>
              <span className="badge">{exercise.equipment}</span>
              <span className="badge">{exercise.difficulty}</span>
              {exercise.recommendedScheme && (
                <span className="badge badge-scheme">
                  {exercise.recommendedScheme}
                </span>
              )}
              {exercise.isCustom && (
                <span className="badge badge-custom">Custom</span>
              )}
            </div>
            <h2 id="exercise-detail-title" className="modal-title">
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close exercise details"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="guide-gender-bar">
            <div className="guide-gender-heading">
              <span className="muscle-pane-title">Anatomical Guide</span>
              <span className="guide-gender-sub">
                Tailors anatomy map & custom uploads
              </span>
            </div>
            <div className="segmented segmented-sm" role="group" aria-label="Guide figure">
              <button
                type="button"
                className={`seg-btn ${guideGender === 'male' ? 'seg-active' : ''}`}
                onClick={() => {
                  onChangeGuideGender('male');
                  setVisualMode(
                    exercise.maleImageUrl ?? exercise.imageUrl
                      ? 'photo'
                      : 'motion',
                  );
                }}
              >
                Male
              </button>
              <button
                type="button"
                className={`seg-btn ${guideGender === 'female' ? 'seg-active' : ''}`}
                onClick={() => {
                  onChangeGuideGender('female');
                  setVisualMode(
                    exercise.femaleImageUrl ?? exercise.imageUrl
                      ? 'photo'
                      : 'motion',
                  );
                }}
              >
                Female
              </button>
            </div>
          </div>

          <div className="visual-showcase">
            <div className="visual-pane visual-pane-motion">
              <div className="visual-pane-topbar">
                {activeCustomImage ? (
                  <div className="visual-tabs">
                    <button
                      type="button"
                      className={`visual-tab ${!showingPhoto ? 'visual-tab-active' : ''}`}
                      onClick={() => setVisualMode('motion')}
                    >
                      <Play size={13} /> Motion
                    </button>
                    <button
                      type="button"
                      className={`visual-tab ${showingPhoto ? 'visual-tab-active' : ''}`}
                      onClick={() => setVisualMode('photo')}
                    >
                      <Camera size={13} /> Custom GIF
                    </button>
                  </div>
                ) : (
                  <span className="muscle-pane-title">
                    {hasMotionAnimation ? '5-Step Motion Video' : 'Movement Guide'}
                  </span>
                )}

                <div className="motion-controls">
                  {onUpdateImage && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      title={`Upload custom ${guideGender} GIF or photo`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera size={12} />
                      {activeCustomImage ? 'Swap' : 'Custom GIF'}
                    </button>
                  )}
                  {onUpdateImage && activeCustomImage && (
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-xs"
                      aria-label={`Remove custom ${guideGender} GIF`}
                      onClick={async () => {
                        await onUpdateImage(exercise.id, null, guideGender);
                        setVisualMode('motion');
                      }}
                    >
                      <ImageOff size={12} />
                    </button>
                  )}
                </div>
              </div>

              {showingPhoto && activeCustomImage ? (
                <div className="rep-animator">
                  <div className="rep-frame-box">
                    <img
                      src={assetUrl(activeCustomImage)}
                      alt={`${exercise.name} (${guideGender} guide)`}
                      className="rep-frame-img rep-frame-visible"
                    />
                  </div>
                  <div className="chalk-caption-row">
                    <span className="chalk-caption">
                      Custom {guideGender === 'female' ? 'Female' : 'Male'} Upload
                    </span>
                    <span className="chalk-working-text">
                      Working: <strong>{exercise.primaryMuscle}</strong>
                    </span>
                  </div>
                </div>
              ) : (
                <ExerciseAnimation
                  key={exercise.id}
                  exercise={exercise}
                  gender={guideGender}
                  paused={paused}
                  speed={speed}
                  onTogglePause={() => setPaused((p) => !p)}
                  onChangeSpeed={setSpeed}
                  onSelectPhase={() => setPaused(true)}
                />
              )}

              {onUpdateImage && (
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden-input"
                  onChange={(e) => void handlePhotoUpload(e)}
                />
              )}
              {imageError && <div className="alert-error">{imageError}</div>}
            </div>

            <div className="visual-pane">
              <div className="visual-pane-topbar">
                <span className="muscle-pane-title">Target Anatomy</span>
                <span className="badge">
                  {guideGender === 'female' ? 'Female' : 'Male'} · Front & Back
                </span>
              </div>
              <MuscleMap
                primaryMuscle={exercise.primaryMuscle}
                secondaryMuscles={exercise.secondaryMuscles}
                gender={guideGender}
                studio
                animated
              />
              <div className="chalk-caption-row">
                <span className="chalk-working-text">
                  Primary: <strong>{exercise.primaryMuscle}</strong>
                </span>
                {exercise.secondaryMuscles.length > 0 && (
                  <span className="chalk-secondary-text">
                    Secondary: <strong>{exercise.secondaryMuscles.join(', ')}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>

          {record && record.totalCompletedSets > 0 && (
            <div className="pr-banner">
              <Trophy size={18} />
              <div>
                <strong>Personal Best</strong>
                <div className="pr-metrics">
                  <span>
                    Heaviest: {record.bestWeight} {unit}
                  </span>
                  <span>
                    Est. 1RM: {record.bestEstimated1RM} {unit}
                  </span>
                  <span>{record.totalCompletedSets} logged sets</span>
                </div>
              </div>
            </div>
          )}

          <ProgressSparkline points={historyPoints} unit={unit} />

          <div className="detail-section">
            <h3>
              <Dumbbell size={16} /> How to perform
            </h3>
            {exercise.instructions.length > 0 ? (
              <ol className="instruction-list">
                {exercise.instructions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            ) : (
              <p className="muted-line">No instructions added yet.</p>
            )}
          </div>

          {exercise.tips && (
            <div className="tip-box">
              <strong>Form cue:</strong> {exercise.tips}
            </div>
          )}
        </div>

        <div className="modal-footer">
          {exercise.isCustom && onDeleteCustom && (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => onDeleteCustom(exercise)}
            >
              <Trash2 size={16} /> Delete
            </button>
          )}
          {exercise.isCustom && onEditCustom && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onEditCustom(exercise)}
            >
              <Pencil size={16} /> Edit
            </button>
          )}
          {onScheduleExercise && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                onScheduleExercise(exercise);
                onClose();
              }}
            >
              Add to Calendar
            </button>
          )}
          {onAddToWorkout ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onAddToWorkout(exercise);
                onClose();
              }}
            >
              <Plus size={16} /> Add to Workout
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onClose}
            >
              Back to Workout
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
