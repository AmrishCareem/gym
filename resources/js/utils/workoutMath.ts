import type {
  AppSettings,
  BackupPayload,
  Equipment,
  Exercise,
  MuscleGroup,
  PlannedWorkoutDay,
  WorkoutCategory,
  WorkoutSession,
  WorkoutSet,
} from '../types/gym';

export interface ExerciseFilterOptions {
  query: string;
  category?: WorkoutCategory | 'All';
  subCategory?: string | 'All';
  muscle: MuscleGroup | 'All';
  equipment: Equipment | 'All';
  onlyCustom: boolean;
}

export function filterExercises(
  exercises: Exercise[],
  options: ExerciseFilterOptions,
): Exercise[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  return exercises.filter((exercise) => {
    if (options.onlyCustom && !exercise.isCustom) return false;

    if (
      options.category &&
      options.category !== 'All' &&
      exercise.category !== options.category
    ) {
      return false;
    }

    if (
      options.subCategory &&
      options.subCategory !== 'All' &&
      exercise.subCategory !== options.subCategory
    ) {
      return false;
    }

    if (
      options.muscle !== 'All' &&
      exercise.primaryMuscle !== options.muscle &&
      !exercise.secondaryMuscles.includes(options.muscle)
    ) {
      return false;
    }

    if (options.equipment !== 'All' && exercise.equipment !== options.equipment) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = [
        exercise.name,
        exercise.category,
        exercise.subCategory,
        exercise.primaryMuscle,
        exercise.equipment,
        ...exercise.secondaryMuscles,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });
}

/** Epley estimated 1RM formula for working sets. */
export function estimateOneRepMax(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

export function calculateSetVolume(set: WorkoutSet): number {
  if (!set.completed || set.isWarmup) return 0;
  return Math.max(0, set.weight) * Math.max(0, set.reps);
}

export function calculateWorkoutVolume(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((s, set) => s + calculateSetVolume(set), 0),
    0,
  );
}

export function countCompletedSets(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((set) => set.completed && !set.isWarmup).length,
    0,
  );
}

export function formatDuration(startedAt: string, finishedAt?: string): string {
  const startMs = Date.parse(startedAt);
  const endMs = finishedAt ? Date.parse(finishedAt) : Date.now();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return '0m';
  }
  const totalMinutes = Math.round((endMs - startMs) / 60000);
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function formatTimerSeconds(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface ExerciseRecordSummary {
  bestWeight: number;
  bestEstimated1RM: number;
  totalCompletedSets: number;
}

export function getExerciseRecords(
  workouts: WorkoutSession[],
): Record<string, ExerciseRecordSummary> {
  const records: Record<string, ExerciseRecordSummary> = {};

  for (const session of workouts) {
    for (const ex of session.exercises) {
      const current = records[ex.exerciseId] ?? {
        bestWeight: 0,
        bestEstimated1RM: 0,
        totalCompletedSets: 0,
      };

      for (const set of ex.sets) {
        if (!set.completed || set.isWarmup) continue;
        current.totalCompletedSets += 1;
        if (set.weight > current.bestWeight) {
          current.bestWeight = set.weight;
        }
        const e1rm = estimateOneRepMax(set.weight, set.reps);
        if (e1rm > current.bestEstimated1RM) {
          current.bestEstimated1RM = e1rm;
        }
      }

      records[ex.exerciseId] = current;
    }
  }

  return records;
}

export interface ExerciseHistoryPoint {
  date: string;
  bestWeight: number;
  bestEstimated1RM: number;
  volume: number;
}

export function getExerciseProgressHistory(
  workouts: WorkoutSession[],
  exerciseId: string,
): ExerciseHistoryPoint[] {
  const chronological = [...workouts].sort((a, b) =>
    a.startedAt.localeCompare(b.startedAt),
  );
  const points: ExerciseHistoryPoint[] = [];

  for (const session of chronological) {
    const matching = session.exercises.filter(
      (ex) => ex.exerciseId === exerciseId,
    );
    if (matching.length === 0) continue;

    let bestWeight = 0;
    let bestEstimated1RM = 0;
    let volume = 0;

    for (const ex of matching) {
      for (const set of ex.sets) {
        if (!set.completed || set.isWarmup) continue;
        volume += calculateSetVolume(set);
        if (set.weight > bestWeight) bestWeight = set.weight;
        const e1rm = estimateOneRepMax(set.weight, set.reps);
        if (e1rm > bestEstimated1RM) bestEstimated1RM = e1rm;
      }
    }

    if (volume > 0 || bestWeight > 0) {
      points.push({
        date: session.startedAt,
        bestWeight,
        bestEstimated1RM,
        volume,
      });
    }
  }

  return points;
}

export function getLastExerciseSets(
  workouts: WorkoutSession[],
  exerciseId: string,
): WorkoutSet[] {
  const newestFirst = [...workouts].sort((a, b) =>
    b.startedAt.localeCompare(a.startedAt),
  );
  for (const session of newestFirst) {
    const match = session.exercises.find((ex) => ex.exerciseId === exerciseId);
    if (match) {
      const completed = match.sets.filter((s) => s.completed && !s.isWarmup);
      if (completed.length > 0) return completed;
    }
  }
  return [];
}

export function validateBackupPayload(raw: unknown): BackupPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Backup file is not a valid JSON object.');
  }
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) {
    throw new Error('Unsupported backup version. Expected version 1.');
  }
  if (!Array.isArray(obj.customExercises) || !Array.isArray(obj.workouts)) {
    throw new Error('Backup file is missing exercises or workouts arrays.');
  }
  if (!obj.settings || typeof obj.settings !== 'object') {
    throw new Error('Backup file is missing settings.');
  }

  const rawSettings = obj.settings as Record<string, unknown>;
  const settings: AppSettings = {
    unit: rawSettings.unit === 'lb' ? 'lb' : 'kg',
    defaultRestSeconds:
      typeof rawSettings.defaultRestSeconds === 'number' &&
      rawSettings.defaultRestSeconds >= 15 &&
      rawSettings.defaultRestSeconds <= 600
        ? Math.round(rawSettings.defaultRestSeconds)
        : 90,
    soundEnabled:
      typeof rawSettings.soundEnabled === 'boolean'
        ? rawSettings.soundEnabled
        : true,
    guideGender: rawSettings.guideGender === 'female' ? 'female' : 'male',
  };

  const exerciseImages: Record<string, string> = {};
  if (obj.exerciseImages && typeof obj.exerciseImages === 'object') {
    for (const [k, v] of Object.entries(
      obj.exerciseImages as Record<string, unknown>,
    )) {
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        exerciseImages[k] = v;
      }
    }
  }

  const plannedDays = Array.isArray(obj.plannedDays)
    ? (obj.plannedDays as PlannedWorkoutDay[])
    : [];

  return {
    version: 1,
    exportedAt:
      typeof obj.exportedAt === 'string'
        ? obj.exportedAt
        : new Date().toISOString(),
    settings,
    customExercises: obj.customExercises as Exercise[],
    workouts: obj.workouts as WorkoutSession[],
    exerciseImages,
    plannedDays,
  };
}

/** Local calendar helpers (YYYY-MM-DD in local timezone). */
export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Return Monday..Sunday Date objects for the week containing `anchor`. */
export function getWeekDates(anchor: Date): Date[] {
  const copy = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const day = copy.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(copy);
    d.setDate(copy.getDate() + i);
    return d;
  });
}

export function shiftDateByDays(date: Date, deltaDays: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + deltaDays);
  return next;
}
