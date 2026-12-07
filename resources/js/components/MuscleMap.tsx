import { ANATOMY_DATA, type BodySideData } from '../data/anatomyData';
import type { GuideGender, MuscleGroup } from '../types/gym';

interface MuscleMapProps {
  primaryMuscle?: MuscleGroup | 'All';
  secondaryMuscles?: MuscleGroup[];
  gender?: GuideGender;
  interactive?: boolean;
  compact?: boolean;
  animated?: boolean;
  studio?: boolean;
  onSelectMuscle?: (muscle: MuscleGroup) => void;
}

const MUSCLE_TO_SLUGS: Record<MuscleGroup, string[]> = {
  Chest: ['chest'],
  Back: ['upper-back', 'trapezius', 'lower-back'],
  Shoulders: ['deltoids'],
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Quads: ['quadriceps', 'adductors'],
  Hamstrings: ['hamstring'],
  Glutes: ['gluteal'],
  Calves: ['calves', 'tibialis'],
  Core: ['abs', 'obliques'],
  'Forearms & Grip': ['forearm', 'hands'],
  'Full Body': [
    'chest',
    'upper-back',
    'trapezius',
    'deltoids',
    'biceps',
    'triceps',
    'abs',
    'obliques',
    'quadriceps',
    'hamstring',
    'gluteal',
    'calves',
  ],
};

const SLUG_TO_MUSCLE: Record<string, MuscleGroup> = {
  chest: 'Chest',
  'upper-back': 'Back',
  trapezius: 'Back',
  'lower-back': 'Back',
  deltoids: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quadriceps: 'Quads',
  adductors: 'Quads',
  hamstring: 'Hamstrings',
  gluteal: 'Glutes',
  calves: 'Calves',
  tibialis: 'Calves',
  abs: 'Core',
  obliques: 'Core',
  forearm: 'Forearms & Grip',
  hands: 'Forearms & Grip',
};

const NON_MUSCLE_SLUGS = new Set([
  'head',
  'hair',
  'neck',
  'knees',
  'ankles',
  'feet',
  'hands',
]);

type RegionRole = 'primary' | 'secondary' | 'idle' | 'structural';

function getSlugRole(
  slug: string,
  primary?: MuscleGroup | 'All',
  secondary: MuscleGroup[] = [],
): RegionRole {
  const primarySlugs =
    primary && primary !== 'All' ? MUSCLE_TO_SLUGS[primary] : [];
  if (primarySlugs.includes(slug)) return 'primary';

  for (const sec of secondary) {
    if (MUSCLE_TO_SLUGS[sec].includes(slug)) return 'secondary';
  }

  if (NON_MUSCLE_SLUGS.has(slug)) return 'structural';
  return 'idle';
}

export function MuscleMap({
  primaryMuscle,
  secondaryMuscles = [],
  gender = 'male',
  interactive = false,
  compact = false,
  animated = true,
  studio = false,
  onSelectMuscle,
}: MuscleMapProps) {
  const sideData = ANATOMY_DATA[gender];

  const renderSide = (side: 'front' | 'back', data: BodySideData) => (
    <svg
      viewBox={data.viewBox}
      className="anatome-svg"
      aria-label={`${side === 'front' ? 'Front' : 'Back'} ${gender} anatomy muscle map`}
    >
      <path d={data.outline} className="anatome-outline" />
      {data.parts.map((part) => {
        const role = getSlugRole(part.slug, primaryMuscle, secondaryMuscles);
        const mappedMuscle = SLUG_TO_MUSCLE[part.slug];
        const clickable = interactive && Boolean(mappedMuscle);
        const allPaths = [
          ...(part.path.common ?? []),
          ...(part.path.left ?? []),
          ...(part.path.right ?? []),
        ];
        const cls = [
          'anatome-part',
          `anatome-${role}`,
          animated && role === 'primary' ? 'anatome-pulse' : '',
          clickable ? 'anatome-clickable' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <g
            key={`${side}-${part.slug}`}
            className={cls}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            aria-label={clickable ? `Filter by ${mappedMuscle}` : undefined}
            onClick={
              clickable && onSelectMuscle
                ? () => onSelectMuscle(mappedMuscle)
                : undefined
            }
            onKeyDown={
              clickable && onSelectMuscle
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMuscle(mappedMuscle);
                    }
                  }
                : undefined
            }
          >
            {mappedMuscle && <title>{mappedMuscle}</title>}
            {allPaths.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>
        );
      })}
    </svg>
  );

  return (
    <div
      className={`muscle-map-wrap ${compact ? 'muscle-map-compact' : ''} ${
        studio ? 'muscle-map-studio' : ''
      }`}
    >
      <div className="anatome-dual">
        <div className="anatome-side">
          {!compact && <span className="anatome-label">FRONT</span>}
          {renderSide('front', sideData.front)}
        </div>
        <div className="anatome-side">
          {!compact && <span className="anatome-label">BACK</span>}
          {renderSide('back', sideData.back)}
        </div>
      </div>

      {!compact && (
        <div className="muscle-legend">
          <span className="legend-item">
            <span className="legend-dot legend-primary" /> Primary
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-secondary" /> Secondary
          </span>
        </div>
      )}
    </div>
  );
}
