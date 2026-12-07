import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  HardDriveDownload,
  LogOut,
  RotateCcw,
  Sliders,
  Upload,
  UserCheck,
} from 'lucide-react';
import type { AppSettings, AuthUser } from '../types/gym';

interface SettingsViewProps {
  user: AuthUser;
  settings: AppSettings;
  exerciseCount: number;
  customExerciseCount: number;
  workoutCount: number;
  plannedDayCount: number;
  onUpdateSettings: (next: AppSettings) => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (
    file: File,
    mode: 'merge' | 'replace',
  ) => Promise<{ exercisesImported: number; workoutsImported: number }>;
  onClearAll: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function SettingsView({
  user,
  settings,
  exerciseCount,
  customExerciseCount,
  workoutCount,
  plannedDayCount,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onClearAll,
  onLogout,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [status, setStatus] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await onImportBackup(file, importMode);
      setStatus({
        kind: 'ok',
        text: `Imported ${res.exercisesImported} custom exercises and ${res.workoutsImported} workouts (${importMode}).`,
      });
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Invalid backup file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section className="view-stack">
      <header className="view-header">
        <div>
          <h1>Settings &amp; Backup</h1>
          <p className="subtitle">
            Training preferences, JSON backups, and anatomical guide credits.
          </p>
        </div>
        <span className="db-status-badge">
          <CheckCircle2 size={14} /> Connected · MySQL (gym_log)
        </span>
      </header>

      <div className="settings-overview-strip">
        <div className="settings-mini-stat">
          <span>Catalog Exercises</span>
          <strong>{exerciseCount}</strong>
        </div>
        <div className="settings-mini-stat">
          <span>Custom Exercises</span>
          <strong>{customExerciseCount}</strong>
        </div>
        <div className="settings-mini-stat">
          <span>Logged Workouts</span>
          <strong>{workoutCount}</strong>
        </div>
        <div className="settings-mini-stat">
          <span>Scheduled Days</span>
          <strong>{plannedDayCount}</strong>
        </div>
      </div>

      <div className="settings-card account-card">
        <div className="account-card-row">
          <div className="account-identity">
            <span className="account-avatar" aria-hidden="true">
              <UserCheck size={18} />
            </span>
            <div>
              <strong>{user.name}</strong>
              <p className="muted-line">{user.email} · Private Workspace</p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void onLogout()}
          >
            <LogOut size={15} /> Sign Out / Switch Account
          </button>
        </div>
      </div>

      <div className="settings-grid">
      <div className="settings-card">
        <h2>
          <Sliders size={18} /> Training Preferences
        </h2>

        <div className="setting-row">
          <div>
            <strong>Weight Unit</strong>
            <p className="muted-line">Used across logs, PRs, and volume.</p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${settings.unit === 'kg' ? 'seg-active' : ''}`}
              onClick={() =>
                void onUpdateSettings({ ...settings, unit: 'kg' })
              }
            >
              kg
            </button>
            <button
              type="button"
              className={`seg-btn ${settings.unit === 'lb' ? 'seg-active' : ''}`}
              onClick={() =>
                void onUpdateSettings({ ...settings, unit: 'lb' })
              }
            >
              lb
            </button>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>Guide Anatomy Figure</strong>
            <p className="muted-line">Switch between Male and Female exercise guides.</p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${settings.guideGender === 'male' ? 'seg-active' : ''}`}
              onClick={() =>
                void onUpdateSettings({ ...settings, guideGender: 'male' })
              }
            >
              Male
            </button>
            <button
              type="button"
              className={`seg-btn ${settings.guideGender === 'female' ? 'seg-active' : ''}`}
              onClick={() =>
                void onUpdateSettings({ ...settings, guideGender: 'female' })
              }
            >
              Female
            </button>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>Default Rest Timer</strong>
            <p className="muted-line">Starts automatically when you check off a set.</p>
          </div>
          <select
            aria-label="Default rest seconds"
            value={settings.defaultRestSeconds}
            onChange={(e) =>
              void onUpdateSettings({
                ...settings,
                defaultRestSeconds: Number(e.target.value),
              })
            }
          >
            <option value={45}>45 sec</option>
            <option value={60}>60 sec</option>
            <option value={90}>90 sec</option>
            <option value={120}>120 sec</option>
            <option value={180}>180 sec</option>
          </select>
        </div>

        <div className="setting-row">
          <div>
            <strong>Rest Complete Sound</strong>
            <p className="muted-line">Plays a gentle chime when the rest timer hits 0:00.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            className={`toggle-pill toggle-switch-pill ${settings.soundEnabled ? 'toggle-pill-active' : ''}`}
            onClick={() =>
              void onUpdateSettings({
                ...settings,
                soundEnabled: !settings.soundEnabled,
              })
            }
          >
            <span className="switch-track" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
            <span>{settings.soundEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>
      </div>

      <div className="settings-card">
        <h2>
          <HardDriveDownload size={18} /> Database Backup (JSON)
        </h2>
        <p className="muted-line">
          Export a portable snapshot of your exercises, schedules, and workout
          history, or restore from a JSON backup.
        </p>

        {status && (
          <div
            className={status.kind === 'ok' ? 'alert-success' : 'alert-error'}
          >
            {status.text}
          </div>
        )}

        <div className="backup-section-stack">
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              await onExportBackup();
              setStatus({
                kind: 'ok',
                text: 'Exported JSON backup file.',
              });
            }}
          >
            <Download size={16} /> Export Backup (.json)
          </button>

          <div className="import-box">
            <div className="import-mode-row">
              <span className="import-mode-label">Import mode</span>
              <div className="segmented segmented-sm">
                <button
                  type="button"
                  className={`seg-btn ${importMode === 'merge' ? 'seg-active' : ''}`}
                  onClick={() => setImportMode('merge')}
                >
                  Merge
                </button>
                <button
                  type="button"
                  className={`seg-btn ${importMode === 'replace' ? 'seg-active-danger' : ''}`}
                  onClick={() => setImportMode('replace')}
                >
                  Replace
                </button>
              </div>
            </div>
            {importMode === 'replace' && (
              <p className="import-warn-line">
                <AlertTriangle size={13} /> Replace overwrites existing workouts,
                schedules, and custom exercises.
              </p>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} /> Choose Backup File (.json)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden-input"
              onChange={(e) => void handleFileChange(e)}
            />
          </div>
        </div>
      </div>
      </div>

      <div className="settings-card">
        <h2>
          <Database size={18} /> Database &amp; Credits
        </h2>
        <p className="muted-line">
          Powered by Laravel + MySQL. All exercises, weekly calendar schedules,
          active sessions, workout history, and custom guide uploads persist in
          your <code>gym_log</code> database.
        </p>
        <p className="muted-line">
          Exercise data &amp; flat illustrations:{' '}
          <a
            href="https://repdb.co"
            target="_blank"
            rel="noopener noreferrer"
            className="credit-link"
          >
            Exercise data by RepDB (repdb.co)
          </a>
          . Anatomical muscle SVG paths:{' '}
          <a
            href="https://github.com/Rippy1911/anatome"
            target="_blank"
            rel="noopener noreferrer"
            className="credit-link"
          >
            Anatome (Apache-2.0)
          </a>
          .
        </p>

        <div className="danger-zone">
          {!confirmClear ? (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => setConfirmClear(true)}
            >
              <RotateCcw size={16} /> Clear User Data &amp; Logs
            </button>
          ) : (
            <div className="confirm-row">
              <span>Delete all logged workouts, schedule plans, and custom exercises?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={async () => {
                  await onClearAll();
                  setConfirmClear(false);
                  setStatus({
                    kind: 'ok',
                    text: 'Cleared workouts, calendar schedules, and custom exercises.',
                  });
                }}
              >
                Confirm Delete
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
