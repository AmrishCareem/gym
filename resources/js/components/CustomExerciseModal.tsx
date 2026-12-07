import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Trash2, X } from 'lucide-react';
import {
  DIFFICULTIES,
  EQUIPMENT_TYPES,
  MUSCLE_GROUPS,
  WORKOUT_CATEGORIES,
  type Difficulty,
  type Equipment,
  type Exercise,
  type MuscleGroup,
  type WorkoutCategory,
} from '../types/gym';
import { readImageAsDataUrl } from '../utils/imageUpload';
import { useModalEscape } from '../utils/useModalEscape';

interface CustomExerciseModalProps {
  initial?: Exercise | null;
  defaultCategory?: WorkoutCategory;
  onClose: () => void;
  onSave: (exercise: Exercise) => Promise<void>;
}

export function CustomExerciseModal({
  initial,
  defaultCategory = 'Chest',
  onClose,
  onSave,
}: CustomExerciseModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState<WorkoutCategory>(
    initial?.category ?? defaultCategory,
  );
  const [subCategory, setSubCategory] = useState(
    initial?.subCategory ?? 'Custom Exercises',
  );
  const [primaryMuscle, setPrimaryMuscle] = useState<MuscleGroup>(
    initial?.primaryMuscle ?? 'Chest',
  );
  const [secondaryMuscles, setSecondaryMuscles] = useState<MuscleGroup[]>(
    initial?.secondaryMuscles ?? [],
  );
  const [equipment, setEquipment] = useState<Equipment>(
    initial?.equipment ?? 'Dumbbell',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initial?.difficulty ?? 'Beginner',
  );
  const [instructionsText, setInstructionsText] = useState(
    initial?.instructions.join('\n') ?? '',
  );
  const [tips, setTips] = useState(initial?.tips ?? '');
  const [imageUrl, setImageUrl] = useState<string | undefined>(
    initial?.imageUrl,
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useModalEscape(onClose);

  const toggleSecondary = (muscle: MuscleGroup) => {
    if (muscle === primaryMuscle) return;
    setSecondaryMuscles((prev) =>
      prev.includes(muscle)
        ? prev.filter((m) => m !== muscle)
        : [...prev, muscle],
    );
  };

  const handleImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setImageUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter an exercise name.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const instructions = instructionsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const exercise: Exercise = {
        id: initial?.id ?? `custom-${crypto.randomUUID()}`,
        name: trimmed,
        category,
        subCategory: subCategory.trim() || 'Custom Exercises',
        primaryMuscle,
        secondaryMuscles: secondaryMuscles.filter((m) => m !== primaryMuscle),
        equipment,
        difficulty,
        instructions,
        tips: tips.trim() || undefined,
        imageUrl,
        isCustom: true,
        createdAt: initial?.createdAt ?? new Date().toISOString(),
      };

      await onSave(exercise);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save exercise.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-exercise-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="modal-header">
          <h2 id="custom-exercise-title" className="modal-title">
            {initial ? 'Edit Custom Exercise' : 'New Custom Exercise'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close form"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-body form-stack">
            {error && <div className="alert-error">{error}</div>}

            <label className="field">
              <span>Exercise Name *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Landmine Chest Press"
                autoFocus
              />
            </label>

            <div className="field">
              <span>Exercise Photo or GIF (optional, saved to MySQL)</span>
            <div className="custom-photo-row">
              {imageUrl ? (
                <div className="custom-photo-preview-wrap">
                  <img
                    src={imageUrl}
                    alt="Exercise preview"
                    className="custom-photo-preview"
                  />
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-xs"
                    onClick={() => setImageUrl(undefined)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileRef.current?.click()}
                >
                  <Camera size={15} /> Upload Photo / GIF
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden-input"
                onChange={(e) => void handleImagePick(e)}
              />
            </div>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Workout Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkoutCategory)}
              >
                {WORKOUT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Group / Subcategory</span>
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="e.g., Dumbbells"
              />
            </label>

            <label className="field">
              <span>Primary Muscle</span>
              <select
                value={primaryMuscle}
                onChange={(e) => {
                  const next = e.target.value as MuscleGroup;
                  setPrimaryMuscle(next);
                  setSecondaryMuscles((prev) => prev.filter((m) => m !== next));
                }}
              >
                {MUSCLE_GROUPS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Equipment</span>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as Equipment)}
              >
                {EQUIPMENT_TYPES.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Difficulty</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="field">
            <span>Secondary Muscles</span>
            <div className="chip-wrap">
              {MUSCLE_GROUPS.filter((m) => m !== primaryMuscle).map((m) => {
                const active = secondaryMuscles.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    className={`chip ${active ? 'chip-active' : ''}`}
                    onClick={() => toggleSecondary(m)}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="field">
            <span>Instructions (one step per line)</span>
            <textarea
              rows={4}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              placeholder={'Set up bench and grip\nLower with control\nDrive up smoothly'}
            />
          </label>

            <label className="field">
              <span>Coaching Tip (optional)</span>
              <input
                type="text"
                value={tips}
                onChange={(e) => setTips(e.target.value)}
                placeholder="e.g., Keep ribs down and elbows at 45 degrees"
              />
            </label>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : initial ? 'Save Changes' : 'Create Exercise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
