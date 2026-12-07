import type { WeightUnit } from '../types/gym';
import type { ExerciseHistoryPoint } from '../utils/workoutMath';

interface ProgressSparklineProps {
  points: ExerciseHistoryPoint[];
  unit: WeightUnit;
}

export function ProgressSparkline({ points, unit }: ProgressSparklineProps) {
  if (points.length === 0) return null;

  const width = 320;
  const height = 84;
  const padX = 12;
  const padY = 12;

  const values = points.map((p) => p.bestEstimated1RM);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);

  const coords = points.map((pt, i) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (i / (points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((pt.bestEstimated1RM - minVal) / span) * (height - padY * 2);
    return { x, y, pt };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const latest = points[points.length - 1];
  const first = points[0];
  const delta = Math.round((latest.bestEstimated1RM - first.bestEstimated1RM) * 10) / 10;

  return (
    <div className="sparkline-card">
      <div className="sparkline-head">
        <strong>Estimated 1RM Trend</strong>
        <span className="sparkline-delta">
          {latest.bestEstimated1RM} {unit}
          {points.length > 1 && (
            <span className={delta >= 0 ? 'delta-up' : 'delta-down'}>
              {' '}
              ({delta >= 0 ? '+' : ''}
              {delta} {unit})
            </span>
          )}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="sparkline-svg">
        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="#f97316"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}
        {coords.map((c, idx) => (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r="3.8"
            fill="#f97316"
            stroke="#0f131c"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
}
