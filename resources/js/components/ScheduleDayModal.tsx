import { Calendar, Check, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PlannedWorkoutDay } from '../types/gym';
import { useModalEscape } from '../utils/useModalEscape';
import {
  getWeekDates,
  shiftDateByDays,
  toLocalDateKey,
} from '../utils/workoutMath';

interface ScheduleDayModalProps {
  title: string;
  subtitle?: string;
  plannedDays: Record<string, PlannedWorkoutDay>;
  onClose: () => void;
  onSelectDate: (dateKey: string) => Promise<void>;
}

export function ScheduleDayModal({
  title,
  subtitle,
  plannedDays,
  onClose,
  onSelectDate,
}: ScheduleDayModalProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [today] = useState(() => new Date());
  const weekDates = useMemo(() => {
    const anchor = shiftDateByDays(today, weekOffset * 7);
    return getWeekDates(anchor);
  }, [today, weekOffset]);

  const todayKey = useMemo(() => toLocalDateKey(today), [today]);

  useModalEscape(onClose);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-day-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="modal-header">
          <div>
            <h2 id="schedule-day-title" className="modal-title">
              {title}
            </h2>
            {subtitle && <p className="subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close schedule picker"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="week-nav-row">
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={() => setWeekOffset((w) => w - 1)}
            >
              Prev Week
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={() => setWeekOffset(0)}
            >
              This Week
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={() => setWeekOffset((w) => w + 1)}
            >
              Next Week
            </button>
          </div>

          <div className="schedule-day-list">
            {weekDates.map((d) => {
              const key = toLocalDateKey(d);
              const existing = plannedDays[key];
              const isToday = key === todayKey;
              return (
                <button
                  key={key}
                  type="button"
                  className={`schedule-day-row ${isToday ? 'schedule-day-today' : ''}`}
                  onClick={async () => {
                    await onSelectDate(key);
                    onClose();
                  }}
                >
                  <div className="schedule-day-left">
                    <Calendar size={16} />
                    <div>
                      <strong>
                        {d.toLocaleDateString(undefined, {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                        })}
                        {isToday ? ' (Today)' : ''}
                      </strong>
                      <p className="muted-line">
                        {existing
                          ? existing.isRestDay
                            ? 'Rest Day'
                            : `${existing.title} · ${existing.exercises.length} exercises`
                          : 'No workout planned'}
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-accent">
                    <Check size={12} /> Add
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
