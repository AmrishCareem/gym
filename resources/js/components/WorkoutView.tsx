import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Dumbbell,
  Flame,
  Info,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Timer,
  Trash2,
} from 'lucide-react';
import { getRepFrame } from '../data/repdbImages';
import { assetUrl } from '../utils/urls';
import type {
  AppSettings,
  Exercise,
  GuideGender,
  PlannedWorkoutDay,
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from '../types/gym';
import {
  calculateWorkoutVolume,
  countCompletedSets,
  formatDuration,
  formatTimerSeconds,
  getExerciseProgressHistory,
  getLastExerciseSets,
  type ExerciseRecordSummary,
} from '../utils/workoutMath';
import { MuscleMap } from './MuscleMap';
import { playRestCompleteChime } from '../utils/sound';

const ExerciseDetailModal = lazy(() =>
  import('./ExerciseDetailModal').then((m) => ({
    default: m.ExerciseDetailModal,
  })),
);

interface WorkoutViewProps {
  activeWorkout: WorkoutSession | null;
  exercises: Exercise[];
  workouts: WorkoutSession[];
  records?: Record<string, ExerciseRecordSummary>;
  settings: AppSettings;
  todayPlan?: PlannedWorkoutDay | null;
  onStartPlannedDay?: (day: PlannedWorkoutDay) => void;
  onRepeatWorkout?: (session: WorkoutSession) => void;
  onChangeGuideGender?: (gender: GuideGender) => void;
  onUpdateExerciseImage?: (
    exerciseId: string,
    imageUrl: string | null,
    gender: GuideGender,
  ) => Promise<void>;
  onStartEmpty: (title?: string) => void;
  onStartQuickSplit: (title: string, exerciseIds: string[]) => void;
  onUpdateWorkout: (session: WorkoutSession) => void;
  onFinishWorkout: () => Promise<void>;
  onDiscardWorkout: () => Promise<void>;
  onBrowseLibrary: () => void;
}

const QUICK_SPLITS: Array<{
  title: string;
  subtitle: string;
  tone: 'push' | 'pull' | 'legs';
  exerciseIds: string[];
}> = [
  {
    title: 'Push Day',
    subtitle: 'Chest, Shoulders & Triceps',
    tone: 'push',
    exerciseIds: [
      'barbell-bench-press',
      'incline-dumbbell-press',
      'overhead-barbell-press',
      'dumbbell-lateral-raise',
      'cable-tricep-pushdown',
    ],
  },
  {
    title: 'Pull Day',
    subtitle: 'Back & Biceps',
    tone: 'pull',
    exerciseIds: [
      'pull-up',
      'barbell-bent-over-row',
      'lat-pulldown',
      'cable-face-pull',
      'barbell-bicep-curl',
    ],
  },
  {
    title: 'Leg Day',
    subtitle: 'Quads, Hamstrings, Glutes & Calves',
    tone: 'legs',
    exerciseIds: [
      'barbell-back-squat',
      'romanian-deadlift',
      'leg-press',
      'lying-leg-curl',
      'standing-calf-raise',
    ],
  },
];

export function WorkoutView({
  activeWorkout,
  exercises,
  workouts,
  records,
  settings,
  todayPlan,
  onStartPlannedDay,
  onRepeatWorkout,
  onChangeGuideGender,
  onUpdateExerciseImage,
  onStartEmpty,
  onStartQuickSplit,
  onUpdateWorkout,
  onFinishWorkout,
  onDiscardWorkout,
  onBrowseLibrary,
}: WorkoutViewProps) {
  const [restRemaining, setRestRemaining] = useState<number | null>(null);
  const [restTotal, setRestTotal] = useState<number>(
    settings.defaultRestSeconds,
  );
  const [, setTick] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [guideExerciseId, setGuideExerciseId] = useState<string | null>(null);

  // Update elapsed duration badge every 30s during an active workout
  useEffect(() => {
    if (!activeWorkout) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, [activeWorkout]);

  // Countdown rest timer
  useEffect(() => {
    if (restRemaining === null) return;
    const timer = window.setTimeout(() => {
      setRestRemaining((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (settings.soundEnabled) {
            playRestCompleteChime();
          }
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [restRemaining, settings.soundEnabled]);

  if (!activeWorkout) {
    return (
      <section className="view-stack">
        <header className="view-header">
          <div>
            <h1>Workout Logger</h1>
            <p className="subtitle">
              Start an empty workout, pick a split, or add exercises from the
              library.
            </p>
          </div>
        </header>

        <div className="hero-card">
          <div>
            <span className="command-eyebrow">Active Training Hub</span>
            <h2>Ready to train?</h2>
            <p className="muted-line">
              Every set saves automatically to your MySQL workout log as you
              train.
            </p>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onStartEmpty('Quick Workout')}
            >
              <Play size={16} /> Start Empty Workout
            </button>
            {workouts.length > 0 && onRepeatWorkout && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onRepeatWorkout(workouts[0])}
              >
                <RotateCcw size={16} /> Repeat Last
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onBrowseLibrary}
            >
              <Dumbbell size={16} /> Pick from Library
            </button>
          </div>
        </div>

        {todayPlan && !todayPlan.isRestDay && todayPlan.exercises.length > 0 && onStartPlannedDay && (
          <div className="today-plan-banner">
            <div>
              <span className="command-eyebrow">
                <Calendar size={12} /> Scheduled for Today
              </span>
              <h3>{todayPlan.title}</h3>
              <p className="muted-line">
                {todayPlan.exercises.map((e) => e.exerciseName).join(' · ')}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onStartPlannedDay(todayPlan)}
            >
              <Play size={15} /> Start Today&apos;s Plan
            </button>
          </div>
        )}

        <div className="section-block">
          <h2 className="section-title">Quick Split Starters</h2>
          <div className="split-grid">
            {QUICK_SPLITS.map((split) => (
              <div key={split.title} className={`split-card split-card-${split.tone}`}>
                <div>
                  <div className="split-card-top">
                    <span className="badge badge-accent">
                      {split.exerciseIds.length} exercises
                    </span>
                  </div>
                  <h3>{split.title}</h3>
                  <p className="muted-line">{split.subtitle}</p>
                  <p className="split-list">
                    {split.exerciseIds
                      .map(
                        (id) => exercises.find((e) => e.id === id)?.name ?? id,
                      )
                      .join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onStartQuickSplit(split.title, split.exerciseIds)
                  }
                >
                  <Play size={14} /> Start {split.title}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const updateExercise = (
    exItemId: string,
    updater: (ex: WorkoutExercise) => WorkoutExercise,
  ) => {
    onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) =>
        ex.id === exItemId ? updater(ex) : ex,
      ),
    });
  };

  const removeExercise = (exItemId: string) => {
    onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter((ex) => ex.id !== exItemId),
    });
  };

  const addSet = (exItem: WorkoutExercise) => {
    const lastSet = exItem.sets[exItem.sets.length - 1];
    const nextSet: WorkoutSet = {
      id: crypto.randomUUID(),
      weight: lastSet?.weight ?? 0,
      reps: lastSet?.reps ?? 10,
      completed: false,
    };
    updateExercise(exItem.id, (ex) => ({
      ...ex,
      sets: [...ex.sets, nextSet],
    }));
  };

  const updateSet = (
    exItem: WorkoutExercise,
    setId: string,
    patch: Partial<WorkoutSet>,
  ) => {
    const wasCompleted =
      exItem.sets.find((s) => s.id === setId)?.completed ?? false;
    updateExercise(exItem.id, (ex) => ({
      ...ex,
      sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
    }));
    if (!wasCompleted && patch.completed === true) {
      const target = exItem.restSeconds || settings.defaultRestSeconds;
      setRestTotal(target);
      setRestRemaining(target);
    }
  };

  const removeSet = (exItemId: string, setId: string) => {
    updateExercise(exItemId, (ex) => ({
      ...ex,
      sets: ex.sets.filter((s) => s.id !== setId),
    }));
  };

  const volume = calculateWorkoutVolume(activeWorkout);
  const completedSets = countCompletedSets(activeWorkout);
  const totalSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + ex.sets.length,
    0,
  );
  const progressPct =
    totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  return (
    <section className="view-stack">
      <header className="workout-topbar">
        <div className="workout-title-wrap">
          <div className="workout-live-tag">
            <span className="live-dot-inline" /> LIVE SESSION
          </div>
          <input
            type="text"
            aria-label="Workout title"
            className="workout-title-input"
            value={activeWorkout.title}
            onChange={(e) =>
              onUpdateWorkout({ ...activeWorkout, title: e.target.value })
            }
          />
          <div className="workout-stats-row">
            <span className="workout-stat-chip">
              <Clock size={14} /> {formatDuration(activeWorkout.startedAt)}
            </span>
            <span className="workout-stat-chip">
              <Flame size={14} /> {completedSets}/{totalSets} sets ({progressPct}%)
            </span>
            <span className="workout-stat-chip">
              <Dumbbell size={14} /> {volume.toLocaleString()} {settings.unit} volume
            </span>
          </div>
        </div>

        <div className="workout-header-actions">
          {!confirmDiscard ? (
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => setConfirmDiscard(true)}
            >
              Discard
            </button>
          ) : (
            <div className="discard-confirm-group">
              <button
                type="button"
                className="btn btn-danger btn-xs"
                onClick={async () => {
                  setConfirmDiscard(false);
                  await onDiscardWorkout();
                }}
              >
                Confirm Discard
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() => setConfirmDiscard(false)}
              >
                Keep
              </button>
            </div>
          )}
          <button
            type="button"
            className="btn btn-success btn-sm"
            disabled={finishing || activeWorkout.exercises.length === 0}
            onClick={async () => {
              setFinishing(true);
              try {
                await onFinishWorkout();
                setRestRemaining(null);
                setConfirmDiscard(false);
              } finally {
                setFinishing(false);
              }
            }}
          >
            <Check size={16} /> {finishing ? 'Saving…' : 'Finish'}
          </button>
        </div>

        {totalSets > 0 && (
          <div className="session-progress-track" aria-label="Workout progress">
            <div
              className="session-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </header>

      {restRemaining === null && activeWorkout.exercises.length > 0 && (
        <div className="rest-quick-bar">
          <span className="rest-quick-label">
            <Timer size={14} /> Quick Rest Timer
          </span>
          <div className="rest-quick-pills">
            {[45, 60, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                className="chip"
                onClick={() => {
                  setRestTotal(sec);
                  setRestRemaining(sec);
                }}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>
      )}

      {restRemaining !== null && (
        <div className="rest-banner" role="status" aria-live="polite">
          <div className="rest-banner-row">
            <div className="rest-time">
              <Clock size={18} />
              <span>Rest: {formatTimerSeconds(restRemaining)}</span>
            </div>
            <div className="rest-controls">
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() =>
                  setRestRemaining((prev) =>
                    prev !== null ? Math.max(5, prev - 15) : null,
                  )
                }
              >
                -15s
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() => {
                  setRestRemaining((prev) =>
                    prev !== null ? prev + 15 : null,
                  );
                  setRestTotal((prev) => Math.max(prev, (restRemaining ?? 0) + 15));
                }}
              >
                +15s
              </button>
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={() => setRestRemaining(null)}
              >
                <SkipForward size={14} /> Skip
              </button>
            </div>
          </div>
          <div className="rest-progress-track">
            <div
              className="rest-progress-fill"
              style={{
                width: `${Math.min(100, Math.max(0, (restRemaining / Math.max(1, restTotal)) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {activeWorkout.exercises.length === 0 ? (
        <div className="empty-card">
          <p>No exercises in this workout yet.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onBrowseLibrary}
          >
            <Plus size={16} /> Add Exercise from Library
          </button>
        </div>
      ) : (
        <div className="workout-exercise-list">
          {activeWorkout.exercises.map((exItem) => {
            const catalogEx = exercises.find((e) => e.id === exItem.exerciseId);
            const customThumb =
              settings.guideGender === 'female'
                ? (catalogEx?.femaleImageUrl ?? catalogEx?.imageUrl)
                : (catalogEx?.maleImageUrl ?? catalogEx?.imageUrl);
            const thumbSrc = customThumb
              ? assetUrl(customThumb)
              : getRepFrame(exItem.exerciseId)?.start;
            const prevSets = getLastExerciseSets(workouts, exItem.exerciseId);
            return (
            <article key={exItem.id} className="workout-ex-card">
              <div className="workout-ex-header">
                <div className="workout-ex-title-group">
                  <button
                    type="button"
                    aria-label={`Open guide for ${exItem.exerciseName}`}
                    className={`workout-ex-thumb workout-ex-thumb-btn ${
                      thumbSrc && !customThumb ? 'exercise-thumb-studio' : ''
                    }`}
                    onClick={() => setGuideExerciseId(exItem.exerciseId)}
                  >
                    {thumbSrc ? (
                      <img src={thumbSrc} alt={exItem.exerciseName} />
                    ) : (
                      <MuscleMap
                        primaryMuscle={exItem.primaryMuscle}
                        secondaryMuscles={catalogEx?.secondaryMuscles}
                        gender={settings.guideGender}
                        compact
                        animated={false}
                      />
                    )}
                  </button>
                  <div>
                    <div className="badge-row">
                      <span className="badge badge-accent">
                        {exItem.primaryMuscle}
                      </span>
                      <span className="badge">{exItem.equipment}</span>
                    </div>
                    <h3>{exItem.exerciseName}</h3>
                    {prevSets.length > 0 && (
                      <p className="prev-hint">
                        Last:{' '}
                        {prevSets
                          .slice(0, 3)
                          .map((s) => `${s.weight}${settings.unit}×${s.reps}`)
                          .join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="workout-ex-actions">
                  <button
                    type="button"
                    className="icon-btn icon-btn-info"
                    aria-label={`Exercise info for ${exItem.exerciseName}`}
                    title="How it works & Motion GIF"
                    onClick={() => setGuideExerciseId(exItem.exerciseId)}
                  >
                    <Info size={18} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${exItem.exerciseName}`}
                    onClick={() => removeExercise(exItem.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="sets-table">
                <div className="sets-head">
                  <span>Set</span>
                  <span>{settings.unit}</span>
                  <span>Reps</span>
                  <span>Done</span>
                  <span />
                </div>
                {exItem.sets.map((set, index) => (
                  <div
                    key={set.id}
                    className={`set-row ${set.completed ? 'set-row-done' : ''}`}
                  >
                    <button
                      type="button"
                      className={`set-index ${set.isWarmup ? 'set-warmup' : ''}`}
                      title="Toggle warmup set"
                      onClick={() =>
                        updateSet(exItem, set.id, { isWarmup: !set.isWarmup })
                      }
                    >
                      {set.isWarmup ? 'W' : index + 1}
                    </button>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.5"
                      aria-label={`Set ${index + 1} weight`}
                      value={set.weight}
                      onChange={(e) =>
                        updateSet(exItem, set.id, {
                          weight: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      aria-label={`Set ${index + 1} reps`}
                      value={set.reps}
                      onChange={(e) =>
                        updateSet(exItem, set.id, {
                          reps: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                    <button
                      type="button"
                      aria-label={`Complete set ${index + 1}`}
                      className={`check-btn ${set.completed ? 'check-btn-done' : ''}`}
                      onClick={() =>
                        updateSet(exItem, set.id, {
                          completed: !set.completed,
                        })
                      }
                    >
                      <Check size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Delete set ${index + 1}`}
                      onClick={() => removeSet(exItem.id, set.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="workout-ex-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => addSet(exItem)}
                >
                  <Plus size={15} /> Add Set
                </button>
              </div>
            </article>
            );
          })}
        </div>
      )}

      {activeWorkout.exercises.length > 0 && (
        <div className="bottom-action-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onBrowseLibrary}
          >
            <Plus size={16} /> Add Exercise from Library
          </button>
        </div>
      )}

      {guideExerciseId && (() => {
        const matched = exercises.find((e) => e.id === guideExerciseId);
        const item = activeWorkout.exercises.find(
          (e) => e.exerciseId === guideExerciseId,
        );
        const modalExercise: Exercise | null =
          matched ??
          (item
            ? {
                id: item.exerciseId,
                name: item.exerciseName,
                category: 'Full Body',
                subCategory: 'Workout Exercise',
                primaryMuscle: item.primaryMuscle,
                secondaryMuscles: [],
                equipment: item.equipment,
                difficulty: 'Intermediate',
                instructions: [
                  'Control both the lowering and lifting phases through a full comfortable range of motion.',
                ],
                isCustom: false,
                createdAt: activeWorkout.startedAt,
              }
            : null);

        if (!modalExercise) return null;

        return (
          <Suspense fallback={null}>
            <ExerciseDetailModal
              exercise={modalExercise}
              unit={settings.unit}
              guideGender={settings.guideGender}
              onChangeGuideGender={(g) => onChangeGuideGender?.(g)}
              record={records?.[modalExercise.id]}
              historyPoints={getExerciseProgressHistory(
                workouts,
                modalExercise.id,
              )}
              onClose={() => setGuideExerciseId(null)}
              onUpdateImage={onUpdateExerciseImage}
            />
          </Suspense>
        );
      })()}
    </section>
  );
}
