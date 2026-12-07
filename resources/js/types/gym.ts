export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Forearms & Grip',
  'Full Body',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const WORKOUT_CATEGORIES = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Abs & Core',
  'Forearms & Grip',
  'Full Body',
] as const;

export type WorkoutCategory = (typeof WORKOUT_CATEGORIES)[number];

export const EQUIPMENT_TYPES = [
  'Barbell',
  'Dumbbell',
  'Machine',
  'Cable',
  'Bodyweight',
  'Kettlebell',
  'Bands',
  'Other',
] as const;

export type Equipment = (typeof EQUIPMENT_TYPES)[number];

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export type WeightUnit = 'kg' | 'lb';

export type GuideGender = 'male' | 'female';

export interface Exercise {
  id: string;
  name: string;
  category: WorkoutCategory;
  subCategory: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment;
  difficulty: Difficulty;
  recommendedScheme?: string;
  instructions: string[];
  tips?: string;
  imageUrl?: string;
  maleImageUrl?: string;
  femaleImageUrl?: string;
  isCustom: boolean;
  createdAt: string;
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe?: number;
  isWarmup?: boolean;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  primaryMuscle: MuscleGroup;
  equipment: Equipment;
  restSeconds: number;
  notes?: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  startedAt: string;
  finishedAt?: string;
  notes?: string;
  plannedDate?: string;
  exercises: WorkoutExercise[];
}

export interface PlannedExerciseItem {
  id: string;
  exerciseId: string;
  exerciseName: string;
  category: WorkoutCategory;
  primaryMuscle: MuscleGroup;
  equipment: Equipment;
  targetSets: number;
  targetReps: string;
}

export interface PlannedWorkoutDay {
  date: string; // YYYY-MM-DD local date
  title: string;
  category?: WorkoutCategory | 'Rest';
  isRestDay?: boolean;
  notes?: string;
  exercises: PlannedExerciseItem[];
}

export interface StarterPlan {
  id: string;
  category: WorkoutCategory;
  title: string;
  level: string;
  restNote: string;
  items: Array<{
    exerciseId: string;
    targetSets: number;
    targetReps: string;
  }>;
}

export interface AppSettings {
  unit: WeightUnit;
  defaultRestSeconds: number;
  soundEnabled: boolean;
  guideGender: GuideGender;
}

export interface UploadedPrescription {
  category: WorkoutCategory;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  updatedAt: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  customExercises: Exercise[];
  workouts: WorkoutSession[];
  exerciseImages?: Record<string, string>;
  plannedDays?: PlannedWorkoutDay[];
}
