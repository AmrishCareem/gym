import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Check,
  ChevronRight,
  FileText,
  Layers,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import { CATEGORY_META, STARTER_PLANS } from '../data/exercises';
import { CATEGORY_PRESCRIPTIONS } from '../data/prescriptions';
import { getRepFrame } from '../data/repdbImages';
import { assetUrl } from '../utils/urls';
import {
  EQUIPMENT_TYPES,
  MUSCLE_GROUPS,
  type Equipment,
  type Exercise,
  type GuideGender,
  type MuscleGroup,
  type PlannedWorkoutDay,
  type StarterPlan,
  type UploadedPrescription,
  type WeightUnit,
  type WorkoutCategory,
  type WorkoutSession,
} from '../types/gym';
import {
  filterExercises,
  getExerciseProgressHistory,
  type ExerciseRecordSummary,
} from '../utils/workoutMath';
import { CustomExerciseModal } from './CustomExerciseModal';
import { ExerciseDetailModal } from './ExerciseDetailModal';
import { MuscleMap } from './MuscleMap';
import { PrescriptionModal } from './PrescriptionModal';

interface ExerciseLibraryViewProps {
  exercises: Exercise[];
  workouts: WorkoutSession[];
  records: Record<string, ExerciseRecordSummary>;
  unit: WeightUnit;
  guideGender?: GuideGender;
  onChangeGuideGender?: (gender: GuideGender) => void;
  activeWorkoutExerciseIds: Set<string>;
  todayPlan?: PlannedWorkoutDay | null;
  prescriptions?: Record<string, UploadedPrescription>;
  onOpenCalendar?: () => void;
  onOpenWorkout?: () => void;
  onStartTodayPlan?: (day: PlannedWorkoutDay) => void;
  onAddToWorkout: (exercise: Exercise) => void;
  onScheduleExercise: (exercise: Exercise) => void;
  onStartStarterPlan?: (plan: StarterPlan) => void;
  onScheduleStarterPlan?: (plan: StarterPlan) => void;
  onSaveCustomExercise: (exercise: Exercise) => Promise<void>;
  onDeleteCustomExercise: (id: string) => Promise<void>;
  onUpdateExerciseImage: (
    exerciseId: string,
    imageUrl: string | null,
    gender?: GuideGender,
  ) => Promise<void>;
  onUploadPrescriptionPdf?: (
    category: WorkoutCategory,
    file: File,
  ) => Promise<void>;
  onDeletePrescriptionPdf?: (category: WorkoutCategory) => Promise<void>;
}

const CATEGORY_PRIMARY_MUSCLE: Record<WorkoutCategory, MuscleGroup> = {
  Chest: 'Chest',
  Back: 'Back',
  Legs: 'Quads',
  Shoulders: 'Shoulders',
  Biceps: 'Biceps',
  Triceps: 'Triceps',
  'Abs & Core': 'Core',
  'Forearms & Grip': 'Forearms & Grip',
  'Full Body': 'Full Body',
};

const CATEGORY_SECONDARY_MUSCLES: Record<WorkoutCategory, MuscleGroup[]> = {
  Chest: ['Triceps', 'Shoulders'],
  Back: ['Biceps'],
  Legs: ['Hamstrings', 'Glutes', 'Calves'],
  Shoulders: ['Triceps'],
  Biceps: ['Forearms & Grip'],
  Triceps: [],
  'Abs & Core': [],
  'Forearms & Grip': [],
  'Full Body': [],
};

export function ExerciseLibraryView({
  exercises,
  workouts,
  records,
  unit,
  guideGender = 'male',
  onChangeGuideGender,
  activeWorkoutExerciseIds,
  todayPlan,
  prescriptions = {},
  onOpenCalendar,
  onOpenWorkout,
  onStartTodayPlan,
  onAddToWorkout,
  onScheduleExercise,
  onStartStarterPlan,
  onScheduleStarterPlan,
  onSaveCustomExercise,
  onDeleteCustomExercise,
  onUpdateExerciseImage,
  onUploadPrescriptionPdf,
  onDeletePrescriptionPdf,
}: ExerciseLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<WorkoutCategory | 'All'>('All');
  const [subCategory, setSubCategory] = useState<string>('All');
  const [muscle, setMuscle] = useState<MuscleGroup | 'All'>('All');
  const [equipment, setEquipment] = useState<Equipment | 'All'>('All');
  const [onlyCustom, setOnlyCustom] = useState(false);
  const [showBodyMap, setShowBodyMap] = useState(false);
  const [showAllFlat, setShowAllFlat] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(
    null,
  );
  const [editingExercise, setEditingExercise] = useState<
    Exercise | null | undefined
  >(undefined);
  const [prescriptionCategory, setPrescriptionCategory] =
    useState<WorkoutCategory | null>(null);

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === selectedExerciseId) ?? null,
    [exercises, selectedExerciseId],
  );

  const selectedHistory = useMemo(
    () =>
      selectedExercise
        ? getExerciseProgressHistory(workouts, selectedExercise.id)
        : [],
    [workouts, selectedExercise],
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<WorkoutCategory, number>();
    for (const ex of exercises) {
      map.set(ex.category, (map.get(ex.category) ?? 0) + 1);
    }
    return map;
  }, [exercises]);

  const activeCategoryMeta = useMemo(
    () => CATEGORY_META.find((c) => c.category === category) ?? null,
    [category],
  );

  const activeSubCategories = useMemo(() => {
    if (category === 'All') return [];
    const fromData = new Set<string>(activeCategoryMeta?.subCategories ?? []);
    for (const ex of exercises) {
      if (ex.category === category && ex.subCategory) {
        fromData.add(ex.subCategory);
      }
    }
    return Array.from(fromData);
  }, [category, activeCategoryMeta, exercises]);

  const categoryPlans = useMemo(
    () =>
      category === 'All'
        ? []
        : STARTER_PLANS.filter((p) => p.category === category),
    [category],
  );

  const hasActiveSearchOrFilter =
    query.trim() !== '' ||
    muscle !== 'All' ||
    equipment !== 'All' ||
    onlyCustom ||
    category !== 'All' ||
    showAllFlat;

  const filtered = useMemo(
    () =>
      filterExercises(exercises, {
        query,
        category,
        subCategory,
        muscle,
        equipment,
        onlyCustom,
      }),
    [exercises, query, category, subCategory, muscle, equipment, onlyCustom],
  );

  const groupedBySubCategory = useMemo(() => {
    const groups = new Map<string, Exercise[]>();
    for (const ex of filtered) {
      const key = ex.subCategory || 'General';
      const list = groups.get(key) ?? [];
      list.push(ex);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  const customCount = useMemo(
    () => exercises.filter((e) => e.isCustom).length,
    [exercises],
  );

  const handleSelectCategory = (next: WorkoutCategory | 'All') => {
    setCategory(next);
    setSubCategory('All');
    if (next !== 'All') {
      setMuscle('All');
    }
  };

  const handleBodyMapPick = (picked: MuscleGroup) => {
    setMuscle((prev) => (prev === picked ? 'All' : picked));
  };

  const resetAllFilters = () => {
    setQuery('');
    setCategory('All');
    setSubCategory('All');
    setMuscle('All');
    setEquipment('All');
    setOnlyCustom(false);
    setShowAllFlat(false);
  };

  const renderExerciseCard = (ex: Exercise) => {
    const rec = records[ex.id];
    const inWorkout = activeWorkoutExerciseIds.has(ex.id);
    const genderImg =
      guideGender === 'female'
        ? (ex.femaleImageUrl ?? ex.imageUrl)
        : (ex.maleImageUrl ?? ex.imageUrl);
    const repPair = getRepFrame(ex.id);
    const thumbImg = genderImg ? assetUrl(genderImg) : repPair?.start;
    const hasAnimatedMotion = !genderImg && Boolean(repPair?.peak);
    return (
      <article key={ex.id} className="exercise-card">
        <button
          type="button"
          className="exercise-card-main"
          onClick={() => setSelectedExerciseId(ex.id)}
        >
          <div className="exercise-card-top">
            <div
              className={`exercise-thumb ${
                thumbImg ? 'exercise-thumb-studio' : ''
              }`}
            >
              {thumbImg ? (
                <>
                  <img src={thumbImg} alt={ex.name} />
                  {hasAnimatedMotion && (
                    <span className="thumb-motion-badge" aria-hidden="true">
                      <Play size={9} fill="currentColor" />
                    </span>
                  )}
                </>
              ) : (
                <MuscleMap
                  primaryMuscle={ex.primaryMuscle}
                  secondaryMuscles={ex.secondaryMuscles}
                  gender={guideGender}
                  compact
                  animated={false}
                />
              )}
            </div>

            <div className="exercise-card-info">
              <div className="badge-row">
                <span className="badge badge-accent">{ex.primaryMuscle}</span>
                <span className="badge">{ex.equipment}</span>
                {ex.recommendedScheme && (
                  <span className="badge badge-scheme">
                    {ex.recommendedScheme}
                  </span>
                )}
                {ex.isCustom && (
                  <span className="badge badge-custom">Custom</span>
                )}
              </div>
              <h3>{ex.name}</h3>
              <p className="exercise-meta">
                {ex.difficulty} · {ex.subCategory}
              </p>
              {rec && rec.bestWeight > 0 && (
                <div className="card-pr">
                  <Trophy size={13} /> Best: {rec.bestWeight} {unit} (e1RM{' '}
                  {rec.bestEstimated1RM} {unit})
                </div>
              )}
            </div>
          </div>
        </button>
        <div className="exercise-card-actions">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            title="Add to weekly calendar day"
            onClick={() => onScheduleExercise(ex)}
          >
            <CalendarPlus size={15} /> Schedule
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              inWorkout ? 'btn-added' : 'btn-primary'
            }`}
            onClick={() => onAddToWorkout(ex)}
          >
            {inWorkout ? (
              <>
                <Check size={15} /> In Workout
              </>
            ) : (
              <>
                <Plus size={15} /> Add
              </>
            )}
          </button>
        </div>
      </article>
    );
  };

  return (
    <section className="view-stack">
      <header className="view-header">
        <div>
          {category !== 'All' ? (
            <button
              type="button"
              className="back-crumb"
              onClick={() => handleSelectCategory('All')}
            >
              <ArrowLeft size={15} /> All Workout Categories
            </button>
          ) : null}
          <h1>
            {category === 'All' ? 'Exercise Library' : `${category} Workout`}
          </h1>
          <p className="subtitle">
            {category === 'All' && !hasActiveSearchOrFilter
              ? `${exercises.length} variations across ${CATEGORY_META.length} workout categories`
              : `${filtered.length} of ${exercises.length} exercises`}
            {customCount > 0 ? ` · ${customCount} custom` : ''}
          </p>
        </div>
        <div className="view-header-actions">
          {category !== 'All' && (
            <button
              type="button"
              className="btn btn-secondary view-header-cta"
              onClick={() => setPrescriptionCategory(category)}
            >
              <FileText size={16} /> Prescription &amp; PDF
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary view-header-cta"
            onClick={() => setEditingExercise(null)}
          >
            <Plus size={16} /> New Exercise
          </button>
        </div>
      </header>

      <div className="filter-panel">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            ref={searchInputRef}
            type="search"
            aria-label="Search exercises"
            placeholder={`Search ${exercises.length} exercises...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            <button
              type="button"
              className="icon-btn"
              aria-label="Clear search"
              onClick={() => setQuery('')}
            >
              <X size={16} />
            </button>
          ) : (
            <kbd className="kbd-hint" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        {/* Category or Subcategory Pills */}
        {category === 'All' ? (
          <div
            className="muscle-strip"
            role="tablist"
            aria-label="Workout category filter"
          >
            <button
              type="button"
              className={`chip ${!showAllFlat ? 'chip-active' : ''}`}
              onClick={() => setShowAllFlat(false)}
            >
              Categories ({CATEGORY_META.length})
            </button>
            <button
              type="button"
              className={`chip ${showAllFlat ? 'chip-active' : ''}`}
              onClick={() => setShowAllFlat(true)}
            >
              All Exercises ({exercises.length})
            </button>
            {CATEGORY_META.map((c) => (
              <button
                key={c.category}
                type="button"
                className="chip"
                onClick={() => handleSelectCategory(c.category)}
              >
                {c.category} ({categoryCounts.get(c.category) ?? 0})
              </button>
            ))}
          </div>
        ) : (
          <div
            className="muscle-strip"
            role="tablist"
            aria-label="Subcategory filter"
          >
            <button
              type="button"
              className={`chip ${subCategory === 'All' ? 'chip-active' : ''}`}
              onClick={() => setSubCategory('All')}
            >
              All Groups
            </button>
            {activeSubCategories.map((sub) => (
              <button
                key={sub}
                type="button"
                className={`chip ${subCategory === sub ? 'chip-active' : ''}`}
                onClick={() => setSubCategory(sub)}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        <div className="filter-subrow">
          <div className="filter-left-controls">
            <label className="inline-select">
              <SlidersHorizontal size={15} />
              <select
                aria-label="Filter by equipment"
                value={equipment}
                onChange={(e) =>
                  setEquipment(e.target.value as Equipment | 'All')
                }
              >
                <option value="All">All Equipment</option>
                {EQUIPMENT_TYPES.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>
            </label>

            <select
              aria-label="Filter by muscle"
              className="compact-select"
              value={muscle}
              onChange={(e) =>
                setMuscle(e.target.value as MuscleGroup | 'All')
              }
            >
              <option value="All">All Muscles</option>
              {MUSCLE_GROUPS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-right-controls">
            {onChangeGuideGender && (
              <div className="segmented segmented-sm" role="group" aria-label="Guide figure">
                <button
                  type="button"
                  className={`seg-btn ${guideGender === 'male' ? 'seg-active' : ''}`}
                  onClick={() => onChangeGuideGender('male')}
                >
                  Male
                </button>
                <button
                  type="button"
                  className={`seg-btn ${guideGender === 'female' ? 'seg-active' : ''}`}
                  onClick={() => onChangeGuideGender('female')}
                >
                  Female
                </button>
              </div>
            )}

            <button
              type="button"
              className={`btn btn-xs ${
                showBodyMap ? 'btn-primary' : 'btn-secondary'
              }`}
              aria-expanded={showBodyMap}
              onClick={() => setShowBodyMap((v) => !v)}
            >
              <Activity size={14} /> Body Map
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={onlyCustom}
              className={`toggle-pill toggle-switch-pill ${onlyCustom ? 'toggle-pill-active' : ''}`}
              onClick={() => setOnlyCustom((v) => !v)}
            >
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              <span>Custom only</span>
            </button>
          </div>
        </div>

        {(query.trim() !== '' ||
          equipment !== 'All' ||
          muscle !== 'All' ||
          subCategory !== 'All' ||
          onlyCustom) && (
          <div className="active-filters-bar">
            <span className="active-filters-label">Active:</span>
            {query.trim() !== '' && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={() => setQuery('')}
              >
                &ldquo;{query.trim()}&rdquo; <X size={12} />
              </button>
            )}
            {subCategory !== 'All' && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={() => setSubCategory('All')}
              >
                {subCategory} <X size={12} />
              </button>
            )}
            {equipment !== 'All' && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={() => setEquipment('All')}
              >
                {equipment} <X size={12} />
              </button>
            )}
            {muscle !== 'All' && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={() => setMuscle('All')}
              >
                {muscle} <X size={12} />
              </button>
            )}
            {onlyCustom && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={() => setOnlyCustom(false)}
              >
                Custom only <X size={12} />
              </button>
            )}
            <button
              type="button"
              className="active-filters-reset"
              onClick={resetAllFilters}
            >
              Clear all
            </button>
          </div>
        )}

        {showBodyMap && (
          <div className="bodymap-drawer">
            <div className="bodymap-drawer-head">
              <div>
                <strong>Tap a muscle to filter</strong>
                <p className="muted-line">
                  {muscle === 'All'
                    ? 'Showing all muscles'
                    : `Filtering by ${muscle}`}
                </p>
              </div>
              {muscle !== 'All' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => setMuscle('All')}
                >
                  Clear ({muscle})
                </button>
              )}
            </div>
            <MuscleMap
              primaryMuscle={muscle}
              gender={guideGender}
              interactive
              animated={false}
              onSelectMuscle={handleBodyMapPick}
            />
          </div>
        )}
      </div>

      {/* Category Hub View (when no search/filter is active) */}
      {!hasActiveSearchOrFilter ? (
        <div className="hub-stack">
          <div className="command-hero">
            <div className="command-hero-main">
              <span className="command-eyebrow">
                {todayPlan
                  ? todayPlan.isRestDay
                    ? "Today's Schedule · Rest Day"
                    : `Today's Plan · ${todayPlan.title}`
                  : 'Weekly Training Hub'}
              </span>
              <h2>
                {todayPlan && !todayPlan.isRestDay && todayPlan.exercises.length > 0
                  ? `${todayPlan.exercises.length} exercises pre-arranged for today`
                  : 'Browse 8 muscle atlases or plan your week'}
              </h2>
              <div className="command-metrics">
                <span className="command-metric-pill">
                  <span className="metric-dot metric-dot-orange" />
                  <strong>{exercises.length}</strong> exercises
                </span>
                <span className="command-metric-pill">
                  <span className="metric-dot metric-dot-emerald" />
                  <strong>{workouts.length}</strong> workouts logged
                </span>
                <span className="command-metric-pill">
                  <span className="metric-dot metric-dot-sky" />
                  <strong>{CATEGORY_META.length}</strong> muscle atlases
                </span>
              </div>
            </div>

            <div className="command-hero-actions">
              {todayPlan &&
              !todayPlan.isRestDay &&
              todayPlan.exercises.length > 0 &&
              onStartTodayPlan ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onStartTodayPlan(todayPlan)}
                >
                  <Play size={15} /> Start Today
                </button>
              ) : onOpenWorkout ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onOpenWorkout}
                >
                  <Play size={15} /> Start Workout
                </button>
              ) : null}
              {onOpenCalendar && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={onOpenCalendar}
                >
                  <Calendar size={15} /> Weekly Calendar
                </button>
              )}
            </div>
          </div>

          <div className="category-grid">
            {CATEGORY_META.map((cat) => {
              const count = categoryCounts.get(cat.category) ?? 0;
              return (
                <button
                  key={cat.category}
                  type="button"
                  data-cat={cat.category}
                  className="category-card"
                  onClick={() => handleSelectCategory(cat.category)}
                >
                  <div className="category-card-top">
                    <div className="category-thumb">
                      <MuscleMap
                        primaryMuscle={CATEGORY_PRIMARY_MUSCLE[cat.category]}
                        secondaryMuscles={
                          CATEGORY_SECONDARY_MUSCLES[cat.category]
                        }
                        gender={guideGender}
                        compact
                        animated={false}
                      />
                    </div>
                    <div className="category-card-head">
                      <div>
                        <div className="badge-row">
                          <span className="badge badge-accent">
                            {count} variations
                          </span>
                          {(CATEGORY_PRESCRIPTIONS[cat.category] ||
                            prescriptions[cat.category]) && (
                            <span className="badge badge-scheme">
                              {prescriptions[cat.category]
                                ? 'PDF Guide'
                                : 'Prescription'}
                            </span>
                          )}
                        </div>
                        <h2>{cat.category}</h2>
                      </div>
                      <ChevronRight size={20} className="cat-arrow" />
                    </div>
                  </div>
                  <p className="muted-line">{cat.tagline}</p>
                  <div className="category-subchips">
                    {cat.subCategories.slice(0, 4).map((sub) => (
                      <span key={sub} className="subchip">
                        {sub}
                      </span>
                    ))}
                    {cat.subCategories.length > 4 && (
                      <span className="subchip">
                        +{cat.subCategories.length - 4} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Category Prescription & PDF Banner */}
          {category !== 'All' && (
            <div className="prescription-banner-card">
              <div>
                <span className="command-eyebrow">
                  {CATEGORY_PRESCRIPTIONS[category]
                    ? 'Full Workout Prescription + Tamil/English Guide'
                    : 'Category Prescription & PDF'}
                </span>
                <h3>
                  {CATEGORY_PRESCRIPTIONS[category]?.title ??
                    `${category} Workout Prescription`}
                </h3>
                <p className="muted-line">
                  {prescriptions[category]
                    ? `Uploaded PDF: ${prescriptions[category].fileName}`
                    : CATEGORY_PRESCRIPTIONS[category]
                      ? `${CATEGORY_PRESCRIPTIONS[category].warmUp} · ${CATEGORY_PRESCRIPTIONS[category].volumePerExercise} · Plan A & Plan B included`
                      : `View starter plans or upload a ${category} workout prescription PDF.`}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setPrescriptionCategory(category)}
              >
                <FileText size={15} />{' '}
                {prescriptions[category]
                  ? 'Open Prescription & PDF'
                  : 'View Prescription / Upload PDF'}
              </button>
            </div>
          )}

          {/* Ready-made Starter Plans when inside a specific category */}
          {category !== 'All' && categoryPlans.length > 0 && (
            <div className="starter-plans-strip">
              {categoryPlans.map((plan) => (
                <div key={plan.id} className="starter-plan-card">
                  <div>
                    <div className="badge-row">
                      <span className="badge badge-accent">{plan.level}</span>
                      <span className="badge">
                        {plan.items.length} exercises
                      </span>
                    </div>
                    <h3>{plan.title}</h3>
                    <p className="muted-line">{plan.restNote}</p>
                  </div>
                  <div className="starter-plan-actions">
                    {onScheduleStarterPlan && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => onScheduleStarterPlan(plan)}
                      >
                        <CalendarPlus size={14} /> Add to Day
                      </button>
                    )}
                    {onStartStarterPlan && (
                      <button
                        type="button"
                        className="btn btn-primary btn-xs"
                        onClick={() => onStartStarterPlan(plan)}
                      >
                        Start Plan
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="empty-card">
              <p>No exercises match these filters.</p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetAllFilters}
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setEditingExercise(null)}
                >
                  <Plus size={16} /> Create Custom Exercise
                </button>
              </div>
            </div>
          ) : category !== 'All' || showAllFlat ? (
            <div className="subgroup-stack">
              {groupedBySubCategory.map(([groupName, groupItems]) => (
                <div key={groupName} className="subgroup-section">
                  <div className="subgroup-header">
                    <h2>
                      <Layers size={16} /> {groupName}
                    </h2>
                    <span className="badge">{groupItems.length}</span>
                  </div>
                  <div className="exercise-grid">
                    {groupItems.map(renderExerciseCard)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="exercise-grid">
              {filtered.map(renderExerciseCard)}
            </div>
          )}
        </>
      )}

      {selectedExercise && (
        <ExerciseDetailModal
          exercise={selectedExercise}
          unit={unit}
          guideGender={guideGender}
          onChangeGuideGender={(g) => onChangeGuideGender?.(g)}
          record={records[selectedExercise.id]}
          historyPoints={selectedHistory}
          onClose={() => setSelectedExerciseId(null)}
          onAddToWorkout={onAddToWorkout}
          onScheduleExercise={onScheduleExercise}
          onUpdateImage={onUpdateExerciseImage}
          onEditCustom={(ex) => {
            setSelectedExerciseId(null);
            setEditingExercise(ex);
          }}
          onDeleteCustom={async (ex) => {
            await onDeleteCustomExercise(ex.id);
            setSelectedExerciseId(null);
          }}
        />
      )}

      {editingExercise !== undefined && (
        <CustomExerciseModal
          initial={editingExercise}
          defaultCategory={category !== 'All' ? category : 'Chest'}
          onClose={() => setEditingExercise(undefined)}
          onSave={onSaveCustomExercise}
        />
      )}

      {prescriptionCategory && (
        <PrescriptionModal
          category={prescriptionCategory}
          plans={STARTER_PLANS.filter(
            (p) => p.category === prescriptionCategory,
          )}
          exercises={exercises}
          uploadedPdf={prescriptions[prescriptionCategory] ?? null}
          onClose={() => setPrescriptionCategory(null)}
          onStartPlan={onStartStarterPlan}
          onSchedulePlan={onScheduleStarterPlan}
          onUploadPdf={async (cat, file) => {
            await onUploadPrescriptionPdf?.(cat, file);
          }}
          onDeletePdf={async (cat) => {
            await onDeletePrescriptionPdf?.(cat);
          }}
        />
      )}
    </section>
  );
}
