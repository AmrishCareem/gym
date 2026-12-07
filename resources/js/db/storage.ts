import type {
  AppSettings,
  AuthUser,
  BackupPayload,
  Exercise,
  GuideGender,
  PlannedWorkoutDay,
  UploadedPrescription,
  WeightUnit,
  WorkoutCategory,
  WorkoutSession,
} from '../types/gym';
import { apiUrl } from '../utils/urls';
import { validateBackupPayload } from '../utils/workoutMath';

export const DEFAULT_SETTINGS: AppSettings = {
  unit: 'kg',
  defaultRestSeconds: 90,
  soundEnabled: true,
  guideGender: 'male',
};

export interface BootstrapResponse {
  user: AuthUser;
  exercises: Exercise[];
  workouts: WorkoutSession[];
  activeWorkout: WorkoutSession | null;
  plannedDays: Record<string, PlannedWorkoutDay>;
  prescriptions?: Record<string, UploadedPrescription>;
  settings: AppSettings;
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function readCsrfHeaders(): Record<string, string> {
  if (typeof document === 'undefined') return {};
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  if (match?.[1]) {
    try {
      return { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) };
    } catch {
      return { 'X-XSRF-TOKEN': match[1] };
    }
  }
  const metaToken = document
    .querySelector('meta[name="csrf-token"]')
    ?.getAttribute('content');
  return metaToken ? { 'X-CSRF-TOKEN': metaToken } : {};
}

function extractErrorMessage(errBody: unknown, fallback: string): string {
  if (!errBody || typeof errBody !== 'object') return fallback;
  const obj = errBody as { message?: string; errors?: Record<string, string[]> };
  if (obj.errors && typeof obj.errors === 'object') {
    const firstList = Object.values(obj.errors)[0];
    if (Array.isArray(firstList) && typeof firstList[0] === 'string') {
      return firstList[0];
    }
  }
  return typeof obj.message === 'string' && obj.message ? obj.message : fallback;
}

async function requestJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const method = (init?.method ?? 'GET').toUpperCase();
  const res = await fetch(apiUrl(path), {
    credentials: 'same-origin',
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(method !== 'GET' && method !== 'HEAD' ? readCsrfHeaders() : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    unauthorizedHandler?.();
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      message = extractErrorMessage(errBody, message);
    } catch {
      // Ignore parse errors on non-JSON responses
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const data = await requestJson<{ authenticated: boolean; user: AuthUser | null }>(
    '/api/auth/me',
  );
  return data.authenticated ? data.user : null;
}

export async function loginAccount(
  email: string,
  password: string,
  remember = true,
): Promise<AuthUser> {
  const data = await requestJson<{ user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, remember }),
  });
  return data.user;
}

export async function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  unit: WeightUnit;
  guideGender: GuideGender;
}): Promise<AuthUser> {
  const data = await requestJson<{ user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      password_confirmation: payload.passwordConfirmation,
      unit: payload.unit,
      guideGender: payload.guideGender,
    }),
  });
  return data.user;
}

export async function logoutAccount(): Promise<void> {
  await requestJson<{ loggedOut: boolean }>('/api/auth/logout', {
    method: 'POST',
  });
}

export async function bootstrapAppData(): Promise<BootstrapResponse> {
  return requestJson<BootstrapResponse>('/api/bootstrap');
}

export async function saveCustomExercise(exercise: Exercise): Promise<Exercise> {
  return requestJson<Exercise>('/api/exercises', {
    method: 'POST',
    body: JSON.stringify(exercise),
  });
}

export async function deleteCustomExercise(id: string): Promise<void> {
  await requestJson<{ deleted: boolean }>(
    `/api/exercises/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export async function setExerciseImage(
  exerciseId: string,
  imageUrl: string | null,
  gender?: GuideGender,
): Promise<Exercise> {
  return requestJson<Exercise>(
    `/api/exercises/${encodeURIComponent(exerciseId)}/image`,
    {
      method: 'POST',
      body: JSON.stringify({ gender, imageUrl }),
    },
  );
}

// Serialize active workout writes so rapid set edits execute in strict order
let activeWriteQueue: Promise<unknown> = Promise.resolve();

export function setActiveWorkout(session: WorkoutSession | null): Promise<void> {
  const job = activeWriteQueue.then(async () => {
    if (!session) {
      await requestJson<{ discarded: boolean }>('/api/active-workout', {
        method: 'DELETE',
      });
      return;
    }
    await requestJson<WorkoutSession>('/api/active-workout', {
      method: 'PUT',
      body: JSON.stringify(session),
    });
  });
  activeWriteQueue = job.catch(() => undefined);
  return job;
}

export async function finishWorkout(
  session: WorkoutSession,
): Promise<WorkoutSession> {
  await activeWriteQueue;
  return requestJson<WorkoutSession>('/api/active-workout/finish', {
    method: 'POST',
    body: JSON.stringify(session),
  });
}

export async function deleteWorkout(id: string): Promise<void> {
  await requestJson<{ deleted: boolean }>(
    `/api/workouts/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export async function savePlannedDay(
  day: PlannedWorkoutDay,
): Promise<PlannedWorkoutDay> {
  return requestJson<PlannedWorkoutDay>(
    `/api/planned-days/${encodeURIComponent(day.date)}`,
    {
      method: 'PUT',
      body: JSON.stringify(day),
    },
  );
}

export async function deletePlannedDay(date: string): Promise<void> {
  await requestJson<{ deleted: boolean }>(
    `/api/planned-days/${encodeURIComponent(date)}`,
    { method: 'DELETE' },
  );
}

export async function saveSettings(
  settings: AppSettings,
): Promise<AppSettings> {
  return requestJson<AppSettings>('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
}

export async function uploadPrescriptionPdf(
  category: WorkoutCategory,
  file: File,
): Promise<UploadedPrescription> {
  const formData = new FormData();
  formData.append('pdf', file);

  const res = await fetch(
    apiUrl(`/api/prescriptions/${encodeURIComponent(category)}`),
    {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...readCsrfHeaders(),
      },
      body: formData,
    },
  );
  if (res.status === 401) {
    unauthorizedHandler?.();
  }
  if (!res.ok) {
    let message = `Failed to upload PDF (${res.status})`;
    try {
      const errBody = (await res.json()) as { message?: string };
      if (errBody?.message) message = errBody.message;
    } catch {
      // Ignore non-JSON errors
    }
    throw new Error(message);
  }
  return (await res.json()) as UploadedPrescription;
}

export async function deletePrescriptionPdf(
  category: WorkoutCategory,
): Promise<void> {
  await requestJson<{ deleted: boolean }>(
    `/api/prescriptions/${encodeURIComponent(category)}`,
    { method: 'DELETE' },
  );
}

export async function exportBackup(): Promise<BackupPayload> {
  const data = await bootstrapAppData();
  const exerciseImages: Record<string, string> = {};
  for (const ex of data.exercises) {
    if (ex.imageUrl) exerciseImages[ex.id] = ex.imageUrl;
    if (ex.maleImageUrl) exerciseImages[`${ex.id}::male`] = ex.maleImageUrl;
    if (ex.femaleImageUrl) exerciseImages[`${ex.id}::female`] = ex.femaleImageUrl;
  }
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: data.settings,
    customExercises: data.exercises.filter((e) => e.isCustom),
    workouts: data.workouts,
    exerciseImages,
    plannedDays: Object.values(data.plannedDays),
  };
}

export async function importBackup(
  raw: unknown,
  mode: 'merge' | 'replace',
): Promise<{
  state: BootstrapResponse;
  workoutsImported: number;
  exercisesImported: number;
  plannedDaysImported: number;
}> {
  const payload = validateBackupPayload(raw);
  const state = await requestJson<BootstrapResponse>('/api/backup/import', {
    method: 'POST',
    body: JSON.stringify({ mode, payload }),
  });
  return {
    state,
    workoutsImported: payload.workouts.length,
    exercisesImported: payload.customExercises.length,
    plannedDaysImported: payload.plannedDays?.length ?? 0,
  };
}

export async function clearAllData(): Promise<BootstrapResponse> {
  return requestJson<BootstrapResponse>('/api/reset', {
    method: 'POST',
  });
}
