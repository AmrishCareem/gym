import { useCallback, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Dumbbell,
  Layers,
  Moon,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_META, STARTER_PLANS } from '../data/exercises';
import {
  WORKOUT_CATEGORIES,
  type Exercise,
  type PlannedExerciseItem,
  type PlannedWorkoutDay,
  type StarterPlan,
  type WorkoutCategory,
  type WorkoutSession,
} from '../types/gym';
import { useModalEscape } from '../utils/useModalEscape';
import {
  getWeekDates,
  parseLocalDateKey,
  shiftDateByDays,
  toLocalDateKey,
} from '../utils/workoutMath';
import { MuscleMap } from './MuscleMap';

interface CalendarViewProps {
  exercises: Exercise[];
  workouts: WorkoutSession[];
  plannedDays: Record<string, PlannedWorkoutDay>;
  onSavePlannedDay: (day: PlannedWorkoutDay) => Promise<void>;
  onDeletePlannedDay: (date: string) => Promise<void>;
  onStartPlannedDay: (day: PlannedWorkoutDay) => void;
}

function makePlannedItem(ex: Exercise): PlannedExerciseItem {
  const match = ex.recommendedScheme?.match(/(\d+(?:–\d+)?)\s*×\s*(.+)/);
  const parsedSets = match ? Number(match[1].split('–').pop()) || 3 : 3;
  const parsedReps = match ? match[2].trim() : '8–12';
  return {
    id: crypto.randomUUID(),
    exerciseId: ex.id,
    exerciseName: ex.name,
    category: ex.category,
    primaryMuscle: ex.primaryMuscle,
    equipment: ex.equipment,
    targetSets: parsedSets,
    targetReps: parsedReps,
  };
}

export function CalendarView({
  exercises,
  workouts,
  plannedDays,
  onSavePlannedDay,
  onDeletePlannedDay,
  onStartPlannedDay,
}: CalendarViewProps) {
  const [today] = useState(() => new Date());
  const todayKey = useMemo(() => toLocalDateKey(today), [today]);
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => today);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    toLocalDateKey(today),
  );

  // Category -> Exercise Picker modal inside Calendar
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerCategory, setPickerCategory] = useState<WorkoutCategory | null>(
    null,
  );
  const [pickerSubCategory, setPickerSubCategory] = useState<string>('All');
  const [pickerQuery, setPickerQuery] = useState('');

  const closePicker = useCallback(() => setPickerOpen(false), []);
  useModalEscape(closePicker, pickerOpen);

  const weekDates = useMemo(() => getWeekDates(weekAnchor), [weekAnchor]);

  const completedByDate = useMemo(() => {
    const map = new Map<string, WorkoutSession[]>();
    for (const w of workouts) {
      const key =
        w.plannedDate ?? toLocalDateKey(new Date(w.startedAt));
      const list = map.get(key) ?? [];
      list.push(w);
      map.set(key, list);
    }
    return map;
  }, [workouts]);

  const selectedDateObj = useMemo(
    () => parseLocalDateKey(selectedDateKey),
    [selectedDateKey],
  );

  const selectedDay: PlannedWorkoutDay = plannedDays[selectedDateKey] ?? {
    date: selectedDateKey,
    title: `${selectedDateObj.toLocaleDateString(undefined, { weekday: 'long' })} Workout`,
    exercises: [],
  };

  const selectedDayCompleted = completedByDate.get(selectedDateKey) ?? [];

  const weekRangeLabel = useMemo(() => {
    const start = weekDates[0];
    const end = weekDates[6];
    const s = start.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    const e = end.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${s} – ${e}`;
  }, [weekDates]);

  const weekSummary = useMemo(() => {
    let plannedCount = 0;
    let restCount = 0;
    let completedCount = 0;
    let isCurrentWeek = false;
    for (const d of weekDates) {
      const k = toLocalDateKey(d);
      if (k === todayKey) isCurrentWeek = true;
      const p = plannedDays[k];
      if (p?.isRestDay) restCount += 1;
      else if (p && (p.exercises.length > 0 || p.category)) plannedCount += 1;
      if ((completedByDate.get(k)?.length ?? 0) > 0) completedCount += 1;
    }
    return { plannedCount, restCount, completedCount, isCurrentWeek };
  }, [weekDates, plannedDays, completedByDate, todayKey]);

  const saveDayPatch = (patch: Partial<PlannedWorkoutDay>) => {
    const next: PlannedWorkoutDay = {
      ...selectedDay,
      ...patch,
      date: selectedDateKey,
    };
    void onSavePlannedDay(next);
  };

  const handleSetCategory = (cat: WorkoutCategory | 'Rest') => {
    if (cat === 'Rest') {
      saveDayPatch({
        category: 'Rest',
        isRestDay: true,
        title: 'Rest & Recovery Day',
      });
      return;
    }
    const weekday = selectedDateObj.toLocaleDateString(undefined, {
      weekday: 'long',
    });
    const isDefaultTitle =
      !plannedDays[selectedDateKey] ||
      selectedDay.title.endsWith('Workout') ||
      selectedDay.title.endsWith('Day');

    saveDayPatch({
      category: cat,
      isRestDay: false,
      title: isDefaultTitle ? `${weekday} · ${cat}` : selectedDay.title,
    });
  };

  const handleAddExerciseToDay = (ex: Exercise) => {
    const item = makePlannedItem(ex);
    const weekday = selectedDateObj.toLocaleDateString(undefined, {
      weekday: 'long',
    });
    const nextCategory = selectedDay.category && selectedDay.category !== 'Rest'
      ? selectedDay.category
      : ex.category;
    const nextTitle =
      !plannedDays[selectedDateKey] || selectedDay.isRestDay
        ? `${weekday} · ${ex.category}`
        : selectedDay.title;

    saveDayPatch({
      category: nextCategory,
      isRestDay: false,
      title: nextTitle,
      exercises: [...selectedDay.exercises, item],
    });
  };

  const handleApplyStarterPlan = (plan: StarterPlan) => {
    const items = plan.items
      .map((entry) => {
        const ex = exercises.find((e) => e.id === entry.exerciseId);
        if (!ex) return null;
        return {
          ...makePlannedItem(ex),
          targetSets: entry.targetSets,
          targetReps: entry.targetReps,
        };
      })
      .filter((x): x is PlannedExerciseItem => Boolean(x));

    saveDayPatch({
      category: plan.category,
      isRestDay: false,
      title: plan.title,
      exercises: [...selectedDay.exercises, ...items],
    });
  };

  const handleMoveExercise = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= selectedDay.exercises.length) return;
    const copy = [...selectedDay.exercises];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    saveDayPatch({ exercises: copy });
  };

  const handleCopyNextWeek = async () => {
    const nextWeekDate = toLocalDateKey(shiftDateByDays(selectedDateObj, 7));
    await onSavePlannedDay({
      ...selectedDay,
      date: nextWeekDate,
      exercises: selectedDay.exercises.map((e) => ({
        ...e,
        id: crypto.randomUUID(),
      })),
    });
    setWeekAnchor(shiftDateByDays(weekAnchor, 7));
    setSelectedDateKey(nextWeekDate);
  };

  // Picker filtering
  const pickerSubCategories = useMemo(() => {
    if (!pickerCategory) return [];
    const meta = CATEGORY_META.find((c) => c.category === pickerCategory);
    return meta?.subCategories ?? [];
  }, [pickerCategory]);

  const pickerGroupedExercises = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    const matching = exercises.filter((ex) => {
      if (pickerCategory && ex.category !== pickerCategory) return false;
      if (
        pickerCategory &&
        pickerSubCategory !== 'All' &&
        ex.subCategory !== pickerSubCategory
      ) {
        return false;
      }
      if (q) {
        const hay = `${ex.name} ${ex.category} ${ex.subCategory} ${ex.equipment}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const groups = new Map<string, Exercise[]>();
    for (const ex of matching) {
      const key = ex.subCategory || ex.category;
      const arr = groups.get(key) ?? [];
      arr.push(ex);
      groups.set(key, arr);
    }
    return Array.from(groups.entries());
  }, [exercises, pickerCategory, pickerSubCategory, pickerQuery]);

  const plannedExerciseIdsOnSelectedDay = useMemo(
    () => new Set(selectedDay.exercises.map((e) => e.exerciseId)),
    [selectedDay.exercises],
  );

  const visibleStarterPlans = useMemo(() => {
    if (selectedDay.category && selectedDay.category !== 'Rest') {
      return STARTER_PLANS.filter((p) => p.category === selectedDay.category);
    }
    return STARTER_PLANS.slice(0, 6);
  }, [selectedDay.category]);

  return (
    <section className="view-stack">
      <header className="view-header">
        <div>
          <h1>Weekly Workout Calendar</h1>
          <p className="subtitle">
            Pre-arrange each day of your week with workout categories and exercises.
          </p>
        </div>

        <div className="week-controls">
          {!weekSummary.isCurrentWeek || selectedDateKey !== todayKey ? (
            <button
              type="button"
              className="btn btn-xs btn-secondary"
              onClick={() => {
                const now = new Date();
                setWeekAnchor(now);
                setSelectedDateKey(toLocalDateKey(now));
              }}
            >
              Today
            </button>
          ) : null}
          <button
            type="button"
            className="icon-btn week-arrow"
            aria-label="Previous week"
            onClick={() => setWeekAnchor((d) => shiftDateByDays(d, -7))}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const now = new Date();
              setWeekAnchor(now);
              setSelectedDateKey(toLocalDateKey(now));
            }}
          >
            <CalendarIcon size={14} /> {weekRangeLabel}
          </button>
          <button
            type="button"
            className="icon-btn week-arrow"
            aria-label="Next week"
            onClick={() => setWeekAnchor((d) => shiftDateByDays(d, 7))}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </header>

      <div className="calendar-summary-strip">
        <span className="command-metric-pill">
          <span className="metric-dot metric-dot-orange" />
          <strong>{weekSummary.plannedCount}</strong> planned{' '}
          {weekSummary.plannedCount === 1 ? 'day' : 'days'}
        </span>
        <span className="command-metric-pill">
          <span className="metric-dot metric-dot-sky" />
          <strong>{weekSummary.restCount}</strong> rest{' '}
          {weekSummary.restCount === 1 ? 'day' : 'days'}
        </span>
        <span className="command-metric-pill">
          <span className="metric-dot metric-dot-emerald" />
          <strong>{weekSummary.completedCount}</strong> completed this week
        </span>
      </div>

      {/* 7-day Calendar Strip */}
      <div className="week-strip" role="tablist" aria-label="Week days">
        {weekDates.map((d) => {
          const key = toLocalDateKey(d);
          const plan = plannedDays[key];
          const doneList = completedByDate.get(key) ?? [];
          const isSelected = key === selectedDateKey;
          const isToday = key === todayKey;

          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`day-tile ${isSelected ? 'day-tile-active' : ''} ${
                isToday ? 'day-tile-today' : ''
              }`}
              onClick={() => setSelectedDateKey(key)}
            >
              <span className="day-name">
                {d.toLocaleDateString(undefined, { weekday: 'short' })}
              </span>
              <span className="day-num">{d.getDate()}</span>
              <span className="day-month">
                {d.toLocaleDateString(undefined, { month: 'short' })}
              </span>

              <div className="day-pill-slot">
                {plan?.isRestDay ? (
                  <span className="day-tag day-tag-rest">Rest</span>
                ) : plan && plan.exercises.length > 0 ? (
                  <span className="day-tag day-tag-plan">
                    {plan.category && plan.category !== 'Rest'
                      ? plan.category
                      : `${plan.exercises.length} ex`}
                  </span>
                ) : plan?.category ? (
                  <span className="day-tag day-tag-plan">{plan.category}</span>
                ) : (
                  <span className="day-tag day-tag-empty">—</span>
                )}
              </div>

              {doneList.length > 0 && (
                <span className="day-done-badge" title="Completed workout">
                  <Check size={11} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Planner Card */}
      <div className="day-planner-card">
        <div className="day-planner-top">
          <div className="day-planner-title-wrap">
            <span className="day-date-eyebrow">
              {selectedDateObj.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              {selectedDateKey === todayKey ? ' · Today' : ''}
            </span>
            <input
              type="text"
              aria-label="Planned workout title"
              className="workout-title-input"
              value={selectedDay.title}
              onChange={(e) => saveDayPatch({ title: e.target.value })}
            />
          </div>

          <div className="day-planner-actions">
            {plannedDays[selectedDateKey] && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  title="Copy this day's plan to next week"
                  onClick={() => void handleCopyNextWeek()}
                >
                  <Copy size={13} /> Copy to Next Week
                </button>
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-xs"
                  onClick={() => void onDeletePlannedDay(selectedDateKey)}
                >
                  Clear Day
                </button>
              </>
            )}
            {selectedDay.exercises.length > 0 && !selectedDay.isRestDay && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onStartPlannedDay(selectedDay)}
              >
                <Play size={15} /> Start Workout
              </button>
            )}
          </div>
        </div>

        {/* Category Focus Selector */}
        <div className="day-category-bar">
          <span className="day-category-label">Focus:</span>
          <div className="chip-wrap">
            {WORKOUT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${
                  !selectedDay.isRestDay && selectedDay.category === cat
                    ? 'chip-active'
                    : ''
                }`}
                onClick={() => handleSetCategory(cat)}
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              className={`chip ${selectedDay.isRestDay ? 'chip-active' : ''}`}
              onClick={() => handleSetCategory('Rest')}
            >
              <Moon size={12} /> Rest Day
            </button>
          </div>
        </div>

        {selectedDayCompleted.length > 0 && (
          <div className="alert-success">
            Logged on this day:{' '}
            {selectedDayCompleted.map((w) => w.title).join(', ')}
          </div>
        )}

        {/* Day Exercises or Rest State */}
        {selectedDay.isRestDay ? (
          <div className="rest-day-card">
            <Moon size={28} />
            <div>
              <strong>Scheduled Rest &amp; Recovery Day</strong>
              <p className="muted-line">
                Give muscles ~48 hours to recover, sleep well, and hit protein
                targets. Pick a workout category above if you want to train
                instead.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="day-plan-toolbar">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setPickerCategory(
                    selectedDay.category && selectedDay.category !== 'Rest'
                      ? selectedDay.category
                      : null,
                  );
                  setPickerSubCategory('All');
                  setPickerQuery('');
                  setPickerOpen(true);
                }}
              >
                <Plus size={16} /> Add Exercises
                {selectedDay.category && selectedDay.category !== 'Rest'
                  ? ` (${selectedDay.category})`
                  : ' by Category'}
              </button>

              <span className="muted-line">
                {selectedDay.exercises.length} planned{' '}
                {selectedDay.exercises.length === 1 ? 'exercise' : 'exercises'}
              </span>
            </div>

            {selectedDay.exercises.length === 0 ? (
              <div className="empty-card calendar-empty-card">
                <div className="empty-icon-ring">
                  <Dumbbell size={24} />
                </div>
                <p>
                  No exercises scheduled for this day yet. Click{' '}
                  <strong>
                    Add Exercises
                    {selectedDay.category && selectedDay.category !== 'Rest'
                      ? ` (${selectedDay.category})`
                      : ' by Category'}
                  </strong>{' '}
                  or load a starter plan below.
                </p>
                <div className="starter-mini-cards">
                  {visibleStarterPlans.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      className="starter-mini-card"
                      onClick={() => handleApplyStarterPlan(plan)}
                    >
                      <div className="starter-mini-top">
                        <Sparkles size={13} />
                        <span className="badge badge-accent">{plan.level}</span>
                        <span className="badge">{plan.items.length} ex</span>
                      </div>
                      <strong>{plan.title}</strong>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="planned-list">
                {selectedDay.exercises.map((item, idx) => {
                  const catalogEx = exercises.find(
                    (e) => e.id === item.exerciseId,
                  );
                  return (
                    <div key={item.id} className="planned-item-card">
                      <div className="planned-item-left">
                        <div className="workout-ex-thumb">
                          {catalogEx?.imageUrl ? (
                            <img
                              src={catalogEx.imageUrl}
                              alt={item.exerciseName}
                            />
                          ) : (
                            <MuscleMap
                              primaryMuscle={item.primaryMuscle}
                              secondaryMuscles={catalogEx?.secondaryMuscles}
                              compact
                              animated={false}
                            />
                          )}
                        </div>
                        <div className="planned-item-info">
                          <div className="badge-row">
                            <span className="badge badge-accent">
                              {item.category}
                            </span>
                            <span className="badge">{item.equipment}</span>
                          </div>
                          <strong>{item.exerciseName}</strong>
                        </div>
                      </div>

                      <div className="planned-item-controls">
                        <label className="mini-field">
                          <span>Sets</span>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={12}
                            value={item.targetSets}
                            onChange={(e) => {
                              const val = Math.max(
                                1,
                                Number(e.target.value) || 1,
                              );
                              saveDayPatch({
                                exercises: selectedDay.exercises.map((it) =>
                                  it.id === item.id
                                    ? { ...it, targetSets: val }
                                    : it,
                                ),
                              });
                            }}
                          />
                        </label>
                        <label className="mini-field mini-field-reps">
                          <span>Reps</span>
                          <input
                            type="text"
                            value={item.targetReps}
                            onChange={(e) => {
                              const val = e.target.value;
                              saveDayPatch({
                                exercises: selectedDay.exercises.map((it) =>
                                  it.id === item.id
                                    ? { ...it, targetReps: val }
                                    : it,
                                ),
                              });
                            }}
                          />
                        </label>

                        <div className="planned-order-btns">
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Move ${item.exerciseName} up`}
                            disabled={idx === 0}
                            onClick={() => handleMoveExercise(idx, -1)}
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Move ${item.exerciseName} down`}
                            disabled={idx === selectedDay.exercises.length - 1}
                            onClick={() => handleMoveExercise(idx, 1)}
                          >
                            <ArrowDown size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Remove ${item.exerciseName}`}
                            onClick={() =>
                              saveDayPatch({
                                exercises: selectedDay.exercises.filter(
                                  (it) => it.id !== item.id,
                                ),
                              })
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Category -> Subgroup -> Exercise Picker Modal */}
      {pickerOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="day-picker-title"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="modal-card modal-wide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-handle" aria-hidden="true" />
            <div className="modal-header">
              <div>
                {pickerCategory && (
                  <button
                    type="button"
                    className="back-crumb"
                    onClick={() => {
                      setPickerCategory(null);
                      setPickerSubCategory('All');
                    }}
                  >
                    <ArrowLeft size={14} /> All Categories
                  </button>
                )}
                <h2 id="day-picker-title" className="modal-title">
                  {pickerCategory
                    ? `Add ${pickerCategory} Exercises`
                    : 'Choose Workout Category'}
                </h2>
                <p className="subtitle">
                  Adding to{' '}
                  {selectedDateObj.toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close exercise picker"
                onClick={() => setPickerOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="search-box">
                <Search size={17} className="search-icon" />
                <input
                  type="search"
                  aria-label="Search exercises to add"
                  placeholder="Search exercises..."
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                />
              </div>

              {!pickerCategory && !pickerQuery.trim() ? (
                <div className="picker-category-grid">
                  {CATEGORY_META.map((cat) => {
                    const count = exercises.filter(
                      (e) => e.category === cat.category,
                    ).length;
                    return (
                      <button
                        key={cat.category}
                        type="button"
                        className="picker-cat-btn"
                        onClick={() => {
                          setPickerCategory(cat.category);
                          setPickerSubCategory('All');
                        }}
                      >
                        <div>
                          <strong>{cat.category}</strong>
                          <p className="muted-line">{count} exercises</p>
                        </div>
                        <ChevronRight size={18} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  {pickerCategory && pickerSubCategories.length > 0 && (
                    <div className="muscle-strip">
                      <button
                        type="button"
                        className={`chip ${
                          pickerSubCategory === 'All' ? 'chip-active' : ''
                        }`}
                        onClick={() => setPickerSubCategory('All')}
                      >
                        All
                      </button>
                      {pickerSubCategories.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          className={`chip ${
                            pickerSubCategory === sub ? 'chip-active' : ''
                          }`}
                          onClick={() => setPickerSubCategory(sub)}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="picker-scroll-list">
                    {pickerGroupedExercises.map(([group, items]) => (
                      <div key={group} className="picker-group">
                        <div className="picker-group-label">
                          <Layers size={13} /> {group}
                        </div>
                        {items.map((ex) => {
                          const alreadyAdded =
                            plannedExerciseIdsOnSelectedDay.has(ex.id);
                          return (
                            <div key={ex.id} className="picker-item-row">
                              <div>
                                <strong>{ex.name}</strong>
                                <p className="muted-line">
                                  {ex.equipment} · {ex.difficulty}
                                  {ex.recommendedScheme
                                    ? ` · ${ex.recommendedScheme}`
                                    : ''}
                                </p>
                              </div>
                              <button
                                type="button"
                                className={`btn btn-xs ${
                                  alreadyAdded ? 'btn-added' : 'btn-primary'
                                }`}
                                onClick={() => handleAddExerciseToDay(ex)}
                              >
                                {alreadyAdded ? (
                                  <>
                                    <Check size={13} /> Added
                                  </>
                                ) : (
                                  <>
                                    <Plus size={13} /> Add
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPickerOpen(false)}
              >
                Done ({selectedDay.exercises.length} planned)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
