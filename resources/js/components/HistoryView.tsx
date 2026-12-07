import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Flame,
  Play,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { WeightUnit, WorkoutSession } from '../types/gym';
import {
  calculateWorkoutVolume,
  countCompletedSets,
  estimateOneRepMax,
  formatDuration,
} from '../utils/workoutMath';

interface HistoryViewProps {
  workouts: WorkoutSession[];
  unit: WeightUnit;
  onDeleteWorkout: (id: string) => Promise<void>;
  onRepeatWorkout?: (session: WorkoutSession) => void;
  onStartWorkout?: () => void;
}

export function HistoryView({
  workouts,
  unit,
  onDeleteWorkout,
  onRepeatWorkout,
  onStartWorkout,
}: HistoryViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    workouts[0]?.id ?? null,
  );
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const summary = useMemo(() => {
    let totalSets = 0;
    let totalVolume = 0;
    for (const w of workouts) {
      totalSets += countCompletedSets(w);
      totalVolume += calculateWorkoutVolume(w);
    }
    return {
      sessions: workouts.length,
      totalSets,
      totalVolume,
    };
  }, [workouts]);

  const filteredWorkouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return workouts;
    return workouts.filter((w) => {
      if (w.title.toLowerCase().includes(q)) return true;
      return w.exercises.some(
        (ex) =>
          ex.exerciseName.toLowerCase().includes(q) ||
          ex.primaryMuscle.toLowerCase().includes(q),
      );
    });
  }, [workouts, search]);

  return (
    <section className="view-stack">
      <header className="view-header">
        <div>
          <h1>Workout History</h1>
          <p className="subtitle">
            All completed training sessions saved in your MySQL workout log.
          </p>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card stat-card-orange">
          <div className="stat-card-top">
            <span className="stat-label">Workouts</span>
            <span className="stat-icon stat-icon-orange">
              <Dumbbell size={15} />
            </span>
          </div>
          <strong className="stat-value">{summary.sessions}</strong>
        </div>
        <div className="stat-card stat-card-sky">
          <div className="stat-card-top">
            <span className="stat-label">Working Sets</span>
            <span className="stat-icon stat-icon-sky">
              <Flame size={15} />
            </span>
          </div>
          <strong className="stat-value">{summary.totalSets}</strong>
        </div>
        <div className="stat-card stat-card-emerald">
          <div className="stat-card-top">
            <span className="stat-label">Total Volume</span>
            <span className="stat-icon stat-icon-emerald">
              <Trophy size={15} />
            </span>
          </div>
          <strong className="stat-value">
            {summary.totalVolume.toLocaleString()} {unit}
          </strong>
        </div>
      </div>

      {workouts.length === 0 ? (
        <div className="empty-card calendar-empty-card">
          <div className="empty-icon-ring">
            <Calendar size={26} />
          </div>
          <div>
            <strong>No completed workouts yet</strong>
            <p className="muted-line">
              Start a session or pick a quick split to track sets, volume, and PRs.
            </p>
          </div>
          {onStartWorkout && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onStartWorkout}
            >
              <Play size={15} /> Start Your First Workout
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="search"
              aria-label="Search workout history"
              placeholder="Search sessions by title, exercise, or muscle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="icon-btn"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {filteredWorkouts.length === 0 ? (
            <div className="empty-card">
              <p>No sessions match &ldquo;{search.trim()}&rdquo;.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            </div>
          ) : (
        <div className="history-list">
          {filteredWorkouts.map((w) => {
            const expanded = expandedId === w.id;
            const vol = calculateWorkoutVolume(w);
            const setsCount = countCompletedSets(w);
            const muscles = Array.from(
              new Set(w.exercises.map((e) => e.primaryMuscle)),
            ).slice(0, 4);
            const dateLabel = new Date(w.startedAt).toLocaleDateString(
              undefined,
              {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              },
            );

            return (
              <article key={w.id} className="history-card">
                <div className="history-card-header">
                  <button
                    type="button"
                    className="history-toggle"
                    onClick={() => setExpandedId(expanded ? null : w.id)}
                  >
                    <div>
                      <h3>{w.title}</h3>
                      <p className="subtitle">
                        {dateLabel} · {formatDuration(w.startedAt, w.finishedAt)}{' '}
                        · {setsCount} sets · {vol.toLocaleString()} {unit}
                      </p>
                      {muscles.length > 0 && (
                        <div className="badge-row history-muscle-row">
                          {muscles.map((m) => (
                            <span key={m} className="badge badge-accent">
                              {m}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {expanded ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>
                  <div className="history-card-actions">
                    {onRepeatWorkout && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        title={`Repeat ${w.title}`}
                        onClick={() => onRepeatWorkout(w)}
                      >
                        <RotateCcw size={13} /> Repeat
                      </button>
                    )}
                    {confirmDeleteId === w.id ? (
                      <div className="discard-confirm-group">
                        <button
                          type="button"
                          className="btn btn-danger btn-xs"
                          onClick={async () => {
                            setConfirmDeleteId(null);
                            await onDeleteWorkout(w.id);
                          }}
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-xs"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Delete ${w.title}`}
                        onClick={() => setConfirmDeleteId(w.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className="history-body">
                    {w.exercises.map((ex) => {
                      const working = ex.sets.filter(
                        (s) => s.completed && !s.isWarmup,
                      );
                      const bestE1RM = working.reduce(
                        (best, s) =>
                          Math.max(best, estimateOneRepMax(s.weight, s.reps)),
                        0,
                      );
                      return (
                        <div key={ex.id} className="history-ex-block">
                          <div className="history-ex-title">
                            <strong>{ex.exerciseName}</strong>
                            {bestE1RM > 0 && (
                              <span className="card-pr">
                                <Trophy size={13} /> Best e1RM: {bestE1RM}{' '}
                                {unit}
                              </span>
                            )}
                          </div>
                          <div className="history-sets-list">
                            {ex.sets.map((s, idx) => (
                              <span
                                key={s.id}
                                className={`history-set-pill ${
                                  s.completed ? '' : 'history-set-skipped'
                                }`}
                              >
                                {s.isWarmup ? 'W' : idx + 1}: {s.weight}
                                {unit} × {s.reps}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
          )}
        </>
      )}
    </section>
  );
}
