import type { StarterPlan, WorkoutCategory } from '../types/gym';

export interface CategoryMeta {
  category: WorkoutCategory;
  tagline: string;
  subCategories: string[];
}

export const CATEGORY_META: CategoryMeta[] = [
  {
    category: 'Chest',
    tagline: 'Machines, Barbells, Dumbbells, Cables, Bodyweight & Bands',
    subCategories: [
      'Machines + Smith',
      'Barbells + Landmine',
      'Dumbbells',
      'Cables',
      'Bodyweight + Dips',
      'Resistance Bands',
    ],
  },
  {
    category: 'Back',
    tagline: 'Pulldowns, Pull-Ups, Rows, Isolation & Hinge / Traps',
    subCategories: [
      'Lat Pulldowns / Pull-Ups',
      'Cable / Machine Rows',
      'Free-Weight Rows',
      'Straight-Arm / Back Isolation',
      'Lower Back / Hinge / Traps',
    ],
  },
  {
    category: 'Legs',
    tagline: 'Squats, Quads, Hamstrings, Lunges, Glutes & Calves',
    subCategories: [
      'Squat Variations',
      'Leg Machines / Quads',
      'Hamstrings / Hip Hinge',
      'Lunges / Single-Leg Work',
      'Glutes + Calves',
    ],
  },
  {
    category: 'Shoulders',
    tagline: 'Presses, Lateral Raises, Front Delts, Rear Delts & Stability',
    subCategories: [
      'Shoulder Press Variations',
      'Side Delt / Lateral Raises',
      'Front Delts / Front Raises',
      'Rear Delts / Posterior Shoulders',
      'Shoulder Control / Stability',
    ],
  },
  {
    category: 'Biceps',
    tagline: 'Dumbbells, Barbells / EZ-Bar, Cables, Machines & Bands',
    subCategories: [
      'Dumbbell Curl Variations',
      'Barbell / EZ-Bar Curls',
      'Cable Curl Variations',
      'Machines + Bands + Bodyweight',
    ],
  },
  {
    category: 'Triceps',
    tagline: 'Pushdowns, Overhead, Dumbbells, EZ-Bar, Machines & Bodyweight',
    subCategories: [
      'Cable Pushdowns',
      'Cable Overhead & Kickback',
      'Dumbbells',
      'Barbell + EZ Bar',
      'Machines + Smith',
      'Bodyweight Triceps',
      'Resistance Bands',
    ],
  },
  {
    category: 'Abs & Core',
    tagline: 'Crunches, Raises, Hanging, Planks, Obliques & Stability',
    subCategories: [
      'Crunches & Torso Flexion',
      'Floor Raises & Reverse Crunch',
      "Hanging & Captain's Chair",
      'Planks & Anti-Extension',
      'Obliques & Anti-Rotation',
      'Cable, Machines & Equipment',
      'Stability & Dynamic Core',
    ],
  },
  {
    category: 'Forearms & Grip',
    tagline: 'Finger Mobility, Resistance, Grip Holds & Forearm Support',
    subCategories: [
      'Mobility & Control',
      'Finger Resistance',
      'Grip & Hold Strength',
      'Forearm Support',
    ],
  },
];

export const STARTER_PLANS: StarterPlan[] = [
  {
    id: 'chest-beginner',
    category: 'Chest',
    title: 'Chest — Plan A (Beginner)',
    level: 'Beginner',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'seated-chest-press-machine', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'incline-dumbbell-press', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'pec-deck-butterfly-fly', targetSets: 2, targetReps: '12–15' },
      { exerciseId: 'incline-push-up', targetSets: 2, targetReps: '8–15' },
    ],
  },
  {
    id: 'chest-experienced',
    category: 'Chest',
    title: 'Chest — Plan B (Later Option)',
    level: 'Intermediate',
    restNote: '60–120 sec rest · spotter/safety bars for barbell',
    items: [
      { exerciseId: 'barbell-bench-press', targetSets: 3, targetReps: '6–10' },
      { exerciseId: 'incline-chest-press-machine', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'high-to-low-cable-crossover', targetSets: 2, targetReps: '12–15' },
      { exerciseId: 'standard-push-up', targetSets: 2, targetReps: '6–15' },
    ],
  },
  {
    id: 'back-beginner',
    category: 'Back',
    title: 'Back — Plan A (Beginner)',
    level: 'Beginner',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'lat-pulldown', targetSets: 2, targetReps: '10–12' },
      { exerciseId: 'chest-supported-row-machine', targetSets: 2, targetReps: '10–12' },
      { exerciseId: 'straight-arm-cable-pulldown', targetSets: 2, targetReps: '12–15' },
    ],
  },
  {
    id: 'back-experienced',
    category: 'Back',
    title: 'Back — Plan B (Experienced)',
    level: 'Intermediate',
    restNote: '90–180 sec rest between heavy sets',
    items: [
      { exerciseId: 'pull-up', targetSets: 3, targetReps: '6–10' },
      { exerciseId: 'barbell-bent-over-row', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'seated-cable-row', targetSets: 2, targetReps: '10–15' },
      { exerciseId: '45-degree-back-extension', targetSets: 2, targetReps: '10–15' },
    ],
  },
  {
    id: 'legs-beginner',
    category: 'Legs',
    title: 'Legs — Plan A (Beginner)',
    level: 'Beginner',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'leg-press', targetSets: 2, targetReps: '10–12' },
      { exerciseId: 'seated-leg-curl', targetSets: 2, targetReps: '10–15' },
      { exerciseId: 'goblet-squat', targetSets: 2, targetReps: '8–12' },
      { exerciseId: 'standing-calf-raise', targetSets: 2, targetReps: '12–20' },
    ],
  },
  {
    id: 'legs-experienced',
    category: 'Legs',
    title: 'Legs — Plan B (Experienced)',
    level: 'Intermediate',
    restNote: '90–180 sec rest between sets',
    items: [
      { exerciseId: 'barbell-back-squat', targetSets: 3, targetReps: '6–10' },
      { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'bulgarian-split-squat', targetSets: 2, targetReps: '8–12 / leg' },
      { exerciseId: 'standing-calf-raise', targetSets: 3, targetReps: '12–20' },
    ],
  },
  {
    id: 'shoulders-beginner',
    category: 'Shoulders',
    title: 'Shoulders — Plan A (Beginner)',
    level: 'Beginner',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'shoulder-press-machine', targetSets: 2, targetReps: '8–12' },
      { exerciseId: 'dumbbell-lateral-raise', targetSets: 2, targetReps: '12–15' },
      { exerciseId: 'reverse-pec-deck', targetSets: 2, targetReps: '12–15' },
    ],
  },
  {
    id: 'shoulders-experienced',
    category: 'Shoulders',
    title: 'Shoulders — Plan B (Experienced)',
    level: 'Intermediate',
    restNote: '90–180 sec rest between sets',
    items: [
      { exerciseId: 'overhead-barbell-press', targetSets: 3, targetReps: '6–10' },
      { exerciseId: 'single-arm-cable-lateral-raise', targetSets: 3, targetReps: '10–15' },
      { exerciseId: 'bent-over-dumbbell-rear-fly', targetSets: 3, targetReps: '12–20' },
    ],
  },
  {
    id: 'biceps-beginner',
    category: 'Biceps',
    title: 'Biceps — Plan A (Beginner)',
    level: 'Beginner',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'standing-dumbbell-curl', targetSets: 2, targetReps: '10–12' },
      { exerciseId: 'dumbbell-hammer-curl', targetSets: 2, targetReps: '10–12' },
      { exerciseId: 'preacher-curl-machine', targetSets: 2, targetReps: '12–15' },
    ],
  },
  {
    id: 'biceps-experienced',
    category: 'Biceps',
    title: 'Biceps — Plan B (Experienced)',
    level: 'Intermediate',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'barbell-bicep-curl', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'incline-dumbbell-curl', targetSets: 3, targetReps: '10–12' },
      { exerciseId: 'cable-rope-curl', targetSets: 2, targetReps: '12–15' },
    ],
  },
  {
    id: 'triceps-beginner',
    category: 'Triceps',
    title: 'Triceps — Plan A (Beginner)',
    level: 'Beginner',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'cable-tricep-pushdown', targetSets: 2, targetReps: '10–15' },
      { exerciseId: 'two-hand-overhead-db-extension', targetSets: 2, targetReps: '10–12' },
      { exerciseId: 'incline-close-grip-push-up', targetSets: 2, targetReps: '6–12' },
    ],
  },
  {
    id: 'triceps-experienced',
    category: 'Triceps',
    title: 'Triceps — Plan B (Experienced)',
    level: 'Intermediate',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'close-grip-bench-press', targetSets: 3, targetReps: '6–10' },
      { exerciseId: 'overhead-cable-tricep-extension', targetSets: 3, targetReps: '10–15' },
      { exerciseId: 'single-arm-pushdown', targetSets: 2, targetReps: '10–12 / arm' },
    ],
  },
  {
    id: 'abs-beginner',
    category: 'Abs & Core',
    title: 'Abs — Plan A (Beginner · 10–15 min)',
    level: 'Beginner',
    restNote: '45–90 sec rest between sets',
    items: [
      { exerciseId: 'basic-floor-crunch', targetSets: 2, targetReps: '10–15' },
      { exerciseId: 'reverse-crunch', targetSets: 2, targetReps: '8–12' },
      { exerciseId: 'forearm-plank', targetSets: 2, targetReps: '15–30s' },
    ],
  },
  {
    id: 'abs-intermediate',
    category: 'Abs & Core',
    title: 'Abs — Plan B (Intermediate · 15–25 min)',
    level: 'Intermediate',
    restNote: '60–120 sec rest between sets',
    items: [
      { exerciseId: 'cable-crunch', targetSets: 3, targetReps: '10–15' },
      { exerciseId: 'hanging-leg-raise', targetSets: 3, targetReps: '8–12' },
      { exerciseId: 'side-plank', targetSets: 2, targetReps: '20–40s / side' },
      { exerciseId: 'pallof-press', targetSets: 2, targetReps: '10–12 / side' },
    ],
  },
  {
    id: 'grip-beginner',
    category: 'Forearms & Grip',
    title: 'Finger & Grip — Beginner (10–15 min)',
    level: 'Beginner',
    restNote: 'Light controlled resistance · 2 days/week',
    items: [
      { exerciseId: 'open-close-hand', targetSets: 1, targetReps: '12' },
      { exerciseId: 'rubber-band-extensions', targetSets: 2, targetReps: '12' },
      { exerciseId: 'soft-ball-squeeze', targetSets: 2, targetReps: '10' },
      { exerciseId: 'hand-gripper', targetSets: 2, targetReps: '8' },
      { exerciseId: 'seated-wrist-curl', targetSets: 2, targetReps: '12' },
    ],
  },
  {
    id: 'grip-intermediate',
    category: 'Forearms & Grip',
    title: 'Finger & Grip — Intermediate (15–20 min)',
    level: 'Intermediate',
    restNote: 'Progress load/hold slowly · 2 days/week',
    items: [
      { exerciseId: 'thumb-opposition', targetSets: 1, targetReps: '8 / finger' },
      { exerciseId: 'plate-pinch-hold', targetSets: 2, targetReps: '20s' },
      { exerciseId: 'farmers-walk', targetSets: 3, targetReps: '25m' },
      { exerciseId: 'reverse-wrist-curl', targetSets: 2, targetReps: '12' },
    ],
  },
];
