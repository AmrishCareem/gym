import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Dumbbell,
  History,
  LogOut,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CalendarView } from './components/CalendarView';
import { HistoryView } from './components/HistoryView';
import { ScheduleDayModal } from './components/ScheduleDayModal';
import { SettingsView } from './components/SettingsView';
import { WorkoutView } from './components/WorkoutView';

const ExerciseLibraryView = lazy(() =>
  import('./components/ExerciseLibraryView').then((m) => ({
    default: m.ExerciseLibraryView,
  })),
);
import {
  bootstrapAppData,
  clearAllData,
  DEFAULT_SETTINGS,
  deleteCustomExercise,
  deletePlannedDay,
  deletePrescriptionPdf,
  deleteWorkout,
  exportBackup,
  fetchCurrentUser,
  finishWorkout,
  importBackup,
  logoutAccount,
  saveCustomExercise,
  savePlannedDay,
  saveSettings,
  setActiveWorkout,
  setExerciseImage,
  setUnauthorizedHandler,
  uploadPrescriptionPdf,
} from './db/storage';
import type {
  AppSettings,
  AuthUser,
  Exercise,
  GuideGender,
  PlannedExerciseItem,
  PlannedWorkoutDay,
  StarterPlan,
  UploadedPrescription,
  WorkoutCategory,
  WorkoutExercise,
  WorkoutSession,
} from './types/gym';
import {
  getExerciseRecords,
  parseLocalDateKey,
  toLocalDateKey,
} from './utils/workoutMath';

type NavTab = 'library' | 'calendar' | 'workout' | 'history' | 'settings';

function makeWorkoutExercise(
  exercise: Exercise,
  defaultRestSeconds: number,
  targetSets = 1,
  defaultReps = 10,
): WorkoutExercise {
  return {
    id: crypto.randomUUID(),
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    primaryMuscle: exercise.primaryMuscle,
    equipment: exercise.equipment,
    restSeconds: defaultRestSeconds,
    sets: Array.from({ length: Math.max(1, targetSets) }, () => ({
      id: crypto.randomUUID(),
      weight: 0,
      reps: defaultReps,
      completed: false,
    })),
  };
}

function applyBootstrap(
  data: Awaited<ReturnType<typeof bootstrapAppData>>,
  setExercises: (v: Exercise[]) => void,
  setWorkouts: (v: WorkoutSession[]) => void,
  setPlannedDays: (v: Record<string, PlannedWorkoutDay>) => void,
  setPrescriptions: (v: Record<string, UploadedPrescription>) => void,
  setActiveWorkoutState: (v: WorkoutSession | null) => void,
  setSettings: (v: AppSettings) => void,
) {
  setExercises(data.exercises);
  setWorkouts(data.workouts);
  setPlannedDays(data.plannedDays ?? {});
  setPrescriptions(data.prescriptions ?? {});
  setActiveWorkoutState(data.activeWorkout);
  setSettings(data.settings);
}

function readInitialUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = (window as { __IRONLOG_USER__?: AuthUser | null }).__IRONLOG_USER__;
  return raw && typeof raw.id === 'number' ? raw : null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => readInitialUser());
  const [tab, setTab] = useState<NavTab>('library');
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const [loading, setLoading] = useState(() => readInitialUser() !== null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [plannedDays, setPlannedDays] = useState<
    Record<string, PlannedWorkoutDay>
  >({});
  const [prescriptions, setPrescriptions] = useState<
    Record<string, UploadedPrescription>
  >({});
  const [activeWorkout, setActiveWorkoutState] =
    useState<WorkoutSession | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingSchedule, setPendingSchedule] = useState<
    | { kind: 'exercise'; exercise: Exercise }
    | { kind: 'plan'; plan: StarterPlan }
    | null
  >(null);

  const resetLocalState = useCallback(() => {
    setUser(null);
    setTab('library');
    setExercises([]);
    setWorkouts([]);
    setPlannedDays({});
    setPrescriptions({});
    setActiveWorkoutState(null);
    setSettings(DEFAULT_SETTINGS);
    setPendingSchedule(null);
    setLoadError(null);
    setToast(null);
  }, []);

  const loadAll = useCallback(async () => {
    setLoadError(null);
    const data = await bootstrapAppData();
    setUser(data.user);
    applyBootstrap(
      data,
      setExercises,
      setWorkouts,
      setPlannedDays,
      setPrescriptions,
      setActiveWorkoutState,
      setSettings,
    );
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => resetLocalState());
    return () => setUnauthorizedHandler(null);
  }, [resetLocalState]);

  useEffect(() => {
    let active = true;
    if (!user) {
      // Refresh session / XSRF cookie quietly on login screen
      void fetchCurrentUser().then((serverUser) => {
        if (!active || !serverUser) return;
        setUser(serverUser);
      });
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    bootstrapAppData()
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        applyBootstrap(
          data,
          setExercises,
          setWorkouts,
          setPlannedDays,
          setPrescriptions,
          setActiveWorkoutState,
          setSettings,
        );
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'Failed to connect to database.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const records = useMemo(() => getExerciseRecords(workouts), [workouts]);

  const activeExerciseIds = useMemo(
    () => new Set(activeWorkout?.exercises.map((e) => e.exerciseId) ?? []),
    [activeWorkout],
  );

  const customExerciseCount = useMemo(
    () => exercises.filter((e) => e.isCustom).length,
    [exercises],
  );

  const updateActiveWorkout = (next: WorkoutSession | null) => {
    setActiveWorkoutState(next);
    void setActiveWorkout(next);
  };

  const handleAddToWorkout = (exercise: Exercise) => {
    const item = makeWorkoutExercise(exercise, settings.defaultRestSeconds);
    if (!activeWorkout) {
      const fresh: WorkoutSession = {
        id: crypto.randomUUID(),
        title: 'Workout Session',
        startedAt: new Date().toISOString(),
        exercises: [item],
      };
      updateActiveWorkout(fresh);
      setToast(`Started workout with ${exercise.name}`);
      return;
    }

    updateActiveWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, item],
    });
    setToast(`Added ${exercise.name} to workout`);
  };

  const handleStartEmpty = (title = 'Quick Workout') => {
    updateActiveWorkout({
      id: crypto.randomUUID(),
      title,
      startedAt: new Date().toISOString(),
      exercises: [],
    });
    setTab('workout');
  };

  const handleStartQuickSplit = (title: string, exerciseIds: string[]) => {
    const mapped = exerciseIds
      .map((id) => exercises.find((e) => e.id === id))
      .filter((e): e is Exercise => Boolean(e))
      .map((ex) => makeWorkoutExercise(ex, settings.defaultRestSeconds));

    updateActiveWorkout({
      id: crypto.randomUUID(),
      title,
      startedAt: new Date().toISOString(),
      exercises: mapped,
    });
    setTab('workout');
  };

  const handleFinishWorkout = async () => {
    if (!activeWorkout) return;
    const completed: WorkoutSession = {
      ...activeWorkout,
      finishedAt: new Date().toISOString(),
    };
    const saved = await finishWorkout(completed);
    setActiveWorkoutState(null);
    setWorkouts((prev) => [saved, ...prev.filter((w) => w.id !== saved.id)]);
    setTab('history');
    setToast('Workout saved to MySQL database');
  };

  const handleDiscardWorkout = async () => {
    await setActiveWorkout(null);
    setActiveWorkoutState(null);
  };

  const handleSaveCustomExercise = async (exercise: Exercise) => {
    const saved = await saveCustomExercise(exercise);
    setExercises((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      return exists
        ? prev.map((e) => (e.id === saved.id ? saved : e))
        : [saved, ...prev];
    });
    setToast(`Saved ${exercise.name}`);
  };

  const handleDeleteCustomExercise = async (id: string) => {
    await deleteCustomExercise(id);
    setExercises((prev) => prev.filter((e) => e.id !== id));
    setToast('Deleted custom exercise');
  };

  const handleUpdateExerciseImage = async (
    exerciseId: string,
    imageUrl: string | null,
    gender?: GuideGender,
  ) => {
    const updated = await setExerciseImage(exerciseId, imageUrl, gender);
    setExercises((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e)),
    );
    setToast(imageUrl ? 'Updated exercise guide' : 'Removed custom guide');
  };

  const handleDeleteWorkout = async (id: string) => {
    await deleteWorkout(id);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  };

  const handleRepeatWorkout = (session: WorkoutSession) => {
    const clonedExercises: WorkoutExercise[] = session.exercises.map((ex) => ({
      ...ex,
      id: crypto.randomUUID(),
      sets: ex.sets.map((s) => ({
        ...s,
        id: crypto.randomUUID(),
        completed: false,
      })),
    }));
    updateActiveWorkout({
      id: crypto.randomUUID(),
      title: session.title,
      startedAt: new Date().toISOString(),
      exercises: clonedExercises,
    });
    setTab('workout');
    setToast(`Loaded "${session.title}" into active workout`);
  };

  const handleUpdateSettings = async (next: AppSettings) => {
    setSettings(next);
    await saveSettings(next);
  };

  const handleExportBackup = async () => {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ironlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (
    file: File,
    mode: 'merge' | 'replace',
  ) => {
    const text = await file.text();
    const parsed: unknown = JSON.parse(text);
    const result = await importBackup(parsed, mode);
    applyBootstrap(
      result.state,
      setExercises,
      setWorkouts,
      setPlannedDays,
      setPrescriptions,
      setActiveWorkoutState,
      setSettings,
    );
    return {
      workoutsImported: result.workoutsImported,
      exercisesImported: result.exercisesImported,
      plannedDaysImported: result.plannedDaysImported,
    };
  };

  const handleClearAll = async () => {
    const fresh = await clearAllData();
    applyBootstrap(
      fresh,
      setExercises,
      setWorkouts,
      setPlannedDays,
      setPrescriptions,
      setActiveWorkoutState,
      setSettings,
    );
  };

  const handleUploadPrescriptionPdf = async (
    category: WorkoutCategory,
    file: File,
  ) => {
    const saved = await uploadPrescriptionPdf(category, file);
    setPrescriptions((prev) => ({ ...prev, [category]: saved }));
    setToast(`Uploaded ${category} prescription PDF`);
  };

  const handleDeletePrescriptionPdf = async (category: WorkoutCategory) => {
    await deletePrescriptionPdf(category);
    setPrescriptions((prev) => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
    setToast(`Removed ${category} prescription PDF`);
  };

  const handleSavePlannedDay = async (day: PlannedWorkoutDay) => {
    await savePlannedDay(day);
    setPlannedDays((prev) => ({ ...prev, [day.date]: day }));
  };

  const handleDeletePlannedDay = async (date: string) => {
    await deletePlannedDay(date);
    setPlannedDays((prev) => {
      const next = { ...prev };
      delete next[date];
      return next;
    });
    setToast('Cleared day schedule');
  };

  const handleStartPlannedDay = (day: PlannedWorkoutDay) => {
    const mapped = day.exercises
      .map((item) => {
        const ex = exercises.find((e) => e.id === item.exerciseId);
        if (!ex) return null;
        const firstNum = Number(item.targetReps.match(/\d+/)?.[0] ?? 10);
        return makeWorkoutExercise(
          ex,
          settings.defaultRestSeconds,
          item.targetSets,
          firstNum,
        );
      })
      .filter((x): x is WorkoutExercise => Boolean(x));

    updateActiveWorkout({
      id: crypto.randomUUID(),
      title: day.title,
      startedAt: new Date().toISOString(),
      plannedDate: day.date,
      exercises: mapped,
    });
    setTab('workout');
  };

  const handleStartStarterPlan = (plan: StarterPlan) => {
    const mapped = plan.items
      .map((item) => {
        const ex = exercises.find((e) => e.id === item.exerciseId);
        if (!ex) return null;
        const firstNum = Number(item.targetReps.match(/\d+/)?.[0] ?? 10);
        return makeWorkoutExercise(
          ex,
          settings.defaultRestSeconds,
          item.targetSets,
          firstNum,
        );
      })
      .filter((x): x is WorkoutExercise => Boolean(x));

    updateActiveWorkout({
      id: crypto.randomUUID(),
      title: plan.title,
      startedAt: new Date().toISOString(),
      exercises: mapped,
    });
    setTab('workout');
  };

  const handleConfirmScheduleDate = async (dateKey: string) => {
    if (!pendingSchedule) return;
    const existing = plannedDays[dateKey];
    const dateObj = parseLocalDateKey(dateKey);
    const weekday = dateObj.toLocaleDateString(undefined, { weekday: 'long' });

    if (pendingSchedule.kind === 'exercise') {
      const ex = pendingSchedule.exercise;
      const match = ex.recommendedScheme?.match(/(\d+(?:–\d+)?)\s*×\s*(.+)/);
      const item: PlannedExerciseItem = {
        id: crypto.randomUUID(),
        exerciseId: ex.id,
        exerciseName: ex.name,
        category: ex.category,
        primaryMuscle: ex.primaryMuscle,
        equipment: ex.equipment,
        targetSets: match ? Number(match[1].split('–').pop()) || 3 : 3,
        targetReps: match ? match[2].trim() : '8–12',
      };
      const nextDay: PlannedWorkoutDay = {
        date: dateKey,
        title:
          existing && !existing.isRestDay
            ? existing.title
            : `${weekday} · ${ex.category}`,
        category:
          existing?.category && existing.category !== 'Rest'
            ? existing.category
            : ex.category,
        isRestDay: false,
        exercises: [...(existing?.exercises ?? []), item],
      };
      await handleSavePlannedDay(nextDay);
      setToast(`Added ${ex.name} to ${weekday}`);
    } else {
      const plan = pendingSchedule.plan;
      const items = plan.items
        .map((entry) => {
          const ex = exercises.find((e) => e.id === entry.exerciseId);
          if (!ex) return null;
          const item: PlannedExerciseItem = {
            id: crypto.randomUUID(),
            exerciseId: ex.id,
            exerciseName: ex.name,
            category: ex.category,
            primaryMuscle: ex.primaryMuscle,
            equipment: ex.equipment,
            targetSets: entry.targetSets,
            targetReps: entry.targetReps,
          };
          return item;
        })
        .filter((x): x is PlannedExerciseItem => Boolean(x));

      const nextDay: PlannedWorkoutDay = {
        date: dateKey,
        title: plan.title,
        category: plan.category,
        isRestDay: false,
        exercises: [...(existing?.exercises ?? []), ...items],
      };
      await handleSavePlannedDay(nextDay);
      setToast(`Scheduled ${plan.title} on ${weekday}`);
    }
  };

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: typeof BookOpen;
    badge?: boolean;
  }> = [
    { id: 'library', label: 'Library', icon: BookOpen },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    {
      id: 'workout',
      label: 'Workout',
      icon: Dumbbell,
      badge: Boolean(activeWorkout),
    },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await logoutAccount();
    } catch {
      // Clear local state cleanly even if session already expired
    }
    if (typeof window !== 'undefined') {
      (window as { __IRONLOG_USER__?: AuthUser | null }).__IRONLOG_USER__ = null;
    }
    resetLocalState();
  };

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(authenticatedUser) => {
          if (typeof window !== 'undefined') {
            (window as { __IRONLOG_USER__?: AuthUser | null }).__IRONLOG_USER__ =
              authenticatedUser;
          }
          setLoading(true);
          setUser(authenticatedUser);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Dumbbell size={20} />
          </div>
          <div>
            <div className="brand-name">IronLog</div>
            <div className="brand-tag">Laravel + MySQL</div>
          </div>
        </div>

        <nav className="side-nav" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${tab === item.id ? 'nav-btn-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge && <span className="live-dot" title="Active workout" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-stats">
          <div className="sidebar-stat">
            <span className="sidebar-stat-label">Sessions</span>
            <strong className="sidebar-stat-val">{workouts.length}</strong>
          </div>
          <div className="sidebar-stat">
            <span className="sidebar-stat-label">Exercises</span>
            <strong className="sidebar-stat-val">{exercises.length}</strong>
          </div>
          <div className="sidebar-stat">
            <span className="sidebar-stat-label">Unit</span>
            <strong className="sidebar-stat-val">{settings.unit.toUpperCase()}</strong>
          </div>
        </div>

        <div className="sidebar-user-card">
          <div className="sidebar-user-info">
            <span className="sidebar-user-avatar" aria-hidden="true">
              {getInitials(user.name)}
            </span>
            <div className="sidebar-user-meta">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-logout-btn"
            title="Sign out"
            aria-label="Sign out"
            onClick={() => void handleLogout()}
          >
            <LogOut size={15} />
          </button>
        </div>

        <div className="sidebar-foot">
          <ShieldCheck size={15} />
          <span>MySQL · gym_log</span>
        </div>
      </aside>

      <div className="mobile-shell-column">
        <header className="mobile-header">
          <div className="mobile-brand">
            <div className="brand-mark brand-mark-sm">
              <Dumbbell size={16} />
            </div>
            <span className="brand-name">IronLog</span>
          </div>

          <div className="mobile-header-right">
            {activeWorkout && tab !== 'workout' ? (
              <button
                type="button"
                className="mobile-live-pill"
                onClick={() => setTab('workout')}
              >
                <span className="live-dot-inline" />
                <span>Resume ({activeWorkout.exercises.length})</span>
              </button>
            ) : (
              <span className="unit-pill">{settings.unit.toUpperCase()}</span>
            )}
            <button
              type="button"
              className="mobile-user-btn"
              title={`${user.name} — Settings & Sign out`}
              aria-label={`Account ${user.name}`}
              onClick={() => setTab('settings')}
            >
              {getInitials(user.name)}
            </button>
          </div>
        </header>

        <main className="main-content">
        {loading ? (
          <div className="loading-state">Connecting to gym_log database…</div>
        ) : loadError ? (
          <div className="empty-card">
            <div className="alert-error">{loadError}</div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setLoading(true);
                void loadAll().finally(() => setLoading(false));
              }}
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <Suspense fallback={<div className="loading-state">Loading workspace…</div>}>
            {tab === 'library' && (
              <ExerciseLibraryView
                exercises={exercises}
                workouts={workouts}
                records={records}
                unit={settings.unit}
                guideGender={settings.guideGender}
                onChangeGuideGender={(g) =>
                  void handleUpdateSettings({ ...settings, guideGender: g })
                }
                activeWorkoutExerciseIds={activeExerciseIds}
                todayPlan={plannedDays[todayKey] ?? null}
                prescriptions={prescriptions}
                onOpenCalendar={() => setTab('calendar')}
                onOpenWorkout={() => setTab('workout')}
                onStartTodayPlan={handleStartPlannedDay}
                onAddToWorkout={handleAddToWorkout}
                onScheduleExercise={(ex) =>
                  setPendingSchedule({ kind: 'exercise', exercise: ex })
                }
                onStartStarterPlan={handleStartStarterPlan}
                onScheduleStarterPlan={(plan) =>
                  setPendingSchedule({ kind: 'plan', plan })
                }
                onSaveCustomExercise={handleSaveCustomExercise}
                onDeleteCustomExercise={handleDeleteCustomExercise}
                onUpdateExerciseImage={handleUpdateExerciseImage}
                onUploadPrescriptionPdf={handleUploadPrescriptionPdf}
                onDeletePrescriptionPdf={handleDeletePrescriptionPdf}
              />
            )}
            {tab === 'calendar' && (
              <CalendarView
                exercises={exercises}
                workouts={workouts}
                plannedDays={plannedDays}
                onSavePlannedDay={handleSavePlannedDay}
                onDeletePlannedDay={handleDeletePlannedDay}
                onStartPlannedDay={handleStartPlannedDay}
              />
            )}
            {tab === 'workout' && (
              <WorkoutView
                activeWorkout={activeWorkout}
                exercises={exercises}
                workouts={workouts}
                records={records}
                settings={settings}
                todayPlan={plannedDays[todayKey] ?? null}
                onStartPlannedDay={handleStartPlannedDay}
                onRepeatWorkout={handleRepeatWorkout}
                onChangeGuideGender={(g) =>
                  void handleUpdateSettings({ ...settings, guideGender: g })
                }
                onUpdateExerciseImage={handleUpdateExerciseImage}
                onStartEmpty={handleStartEmpty}
                onStartQuickSplit={handleStartQuickSplit}
                onUpdateWorkout={updateActiveWorkout}
                onFinishWorkout={handleFinishWorkout}
                onDiscardWorkout={handleDiscardWorkout}
                onBrowseLibrary={() => setTab('library')}
              />
            )}
            {tab === 'history' && (
              <HistoryView
                workouts={workouts}
                unit={settings.unit}
                onDeleteWorkout={handleDeleteWorkout}
                onRepeatWorkout={handleRepeatWorkout}
                onStartWorkout={() => setTab('workout')}
              />
            )}
            {tab === 'settings' && (
              <SettingsView
                user={user}
                settings={settings}
                exerciseCount={exercises.length}
                customExerciseCount={customExerciseCount}
                workoutCount={workouts.length}
                plannedDayCount={Object.keys(plannedDays).length}
                onUpdateSettings={handleUpdateSettings}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onClearAll={handleClearAll}
                onLogout={handleLogout}
              />
            )}
          </Suspense>
        )}
        </main>
      </div>

      {pendingSchedule && (
        <Suspense fallback={null}>
          <ScheduleDayModal
            title={
              pendingSchedule.kind === 'exercise'
                ? `Schedule ${pendingSchedule.exercise.name}`
                : `Schedule ${pendingSchedule.plan.title}`
            }
            subtitle="Pick any day of the week to add this to your plan."
            plannedDays={plannedDays}
            onClose={() => setPendingSchedule(null)}
            onSelectDate={handleConfirmScheduleDate}
          />
        </Suspense>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast}</span>
          {activeWorkout && tab !== 'workout' && (
            <button
              type="button"
              className="toast-link"
              onClick={() => {
                setTab('workout');
                setToast(null);
              }}
            >
              Open Workout
            </button>
          )}
        </div>
      )}

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${
                tab === item.id ? 'bottom-nav-active' : ''
              }`}
              onClick={() => setTab(item.id)}
            >
              <div className="bottom-icon-wrap">
                <Icon size={20} />
                {item.badge && <span className="live-dot" />}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
