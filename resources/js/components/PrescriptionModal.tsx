import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarPlus,
  ExternalLink,
  FileText,
  Flame,
  Play,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORY_PRESCRIPTIONS } from '../data/prescriptions';
import type {
  Exercise,
  StarterPlan,
  UploadedPrescription,
  WorkoutCategory,
} from '../types/gym';
import { apiUrl } from '../utils/urls';
import { useModalEscape } from '../utils/useModalEscape';

interface PrescriptionModalProps {
  category: WorkoutCategory;
  plans: StarterPlan[];
  exercises: Exercise[];
  uploadedPdf?: UploadedPrescription | null;
  onClose: () => void;
  onStartPlan?: (plan: StarterPlan) => void;
  onSchedulePlan?: (plan: StarterPlan) => void;
  onUploadPdf: (category: WorkoutCategory, file: File) => Promise<void>;
  onDeletePdf: (category: WorkoutCategory) => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PrescriptionModal({
  category,
  plans,
  exercises,
  uploadedPdf,
  onClose,
  onStartPlan,
  onSchedulePlan,
  onUploadPdf,
  onDeletePdf,
}: PrescriptionModalProps) {
  const guide = CATEGORY_PRESCRIPTIONS[category] ?? null;
  const [activeTab, setActiveTab] = useState<'guide' | 'pdf'>(
    guide || plans.length > 0 ? 'guide' : 'pdf',
  );
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useModalEscape(onClose);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Please select a valid .pdf file.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      await onUploadPdf(category, file);
      setActiveTab('pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload PDF.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prescription-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />

        <div className="modal-header">
          <div>
            <div className="badge-row">
              <span className="badge badge-accent">{category}</span>
              <span className="badge badge-scheme">Workout Prescription</span>
              {uploadedPdf && (
                <span className="badge badge-custom">PDF Attached</span>
              )}
            </div>
            <h2 id="prescription-modal-title" className="modal-title">
              {guide ? guide.title : `${category} Workout Prescription`}
            </h2>
            <p className="subtitle">
              {guide
                ? guide.subtitle
                : 'Prescribed starter workouts and uploaded PDF guide.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close workout prescription"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="prescription-tabs-bar">
          <div className="segmented segmented-sm" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'guide'}
              className={`seg-btn ${activeTab === 'guide' ? 'seg-active' : ''}`}
              onClick={() => setActiveTab('guide')}
            >
              <BookOpen size={13} /> Prescription Plan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pdf'}
              className={`seg-btn ${activeTab === 'pdf' ? 'seg-active' : ''}`}
              onClick={() => setActiveTab('pdf')}
            >
              <FileText size={13} />{' '}
              {uploadedPdf ? 'Uploaded PDF' : 'Upload PDF'}
            </button>
          </div>

          {uploadedPdf && (
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} />{' '}
              {uploading ? 'Uploading…' : 'Replace PDF'}
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden-input"
            onChange={(e) => void handleFileChange(e)}
          />
        </div>

        <div className="modal-body">
          {error && <div className="alert-error">{error}</div>}

          {activeTab === 'guide' ? (
            <div className="prescription-stack">
              {guide && (
                <>
                  {guide.tamilSummary && (
                    <div className="prescription-tamil-banner">
                      <p>{guide.tamilSummary}</p>
                    </div>
                  )}

                  <div className="prescription-meta-grid">
                    <div className="prescription-meta-pill">
                      <span>Warm-up</span>
                      <strong>{guide.warmUp}</strong>
                    </div>
                    <div className="prescription-meta-pill">
                      <span>Volume</span>
                      <strong>{guide.volumePerExercise}</strong>
                    </div>
                    <div className="prescription-meta-pill">
                      <span>Execution</span>
                      <strong>{guide.repQuality}</strong>
                    </div>
                    <div className="prescription-meta-pill">
                      <span>Frequency</span>
                      <strong>{guide.weeklyFrequency}</strong>
                    </div>
                  </div>

                  <div className="tip-box">
                    <strong>Session Rule:</strong> {guide.selectionRule}
                  </div>
                </>
              )}

              {plans.length > 0 && (
                <div className="prescription-plans-grid">
                  {plans.map((plan) => (
                    <div key={plan.id} className="prescription-plan-box">
                      <div className="prescription-plan-head">
                        <div>
                          <div className="badge-row">
                            <span className="badge badge-accent">
                              {plan.level}
                            </span>
                            <span className="badge">
                              {plan.items.length} exercises
                            </span>
                          </div>
                          <h3>{plan.title}</h3>
                          <p className="muted-line">{plan.restNote}</p>
                        </div>
                      </div>

                      <div className="prescription-table">
                        <div className="prescription-table-head">
                          <span>Exercise</span>
                          <span>Sets × Reps</span>
                        </div>
                        {plan.items.map((item) => {
                          const ex = exercises.find(
                            (e) => e.id === item.exerciseId,
                          );
                          return (
                            <div
                              key={item.exerciseId}
                              className="prescription-table-row"
                            >
                              <span>{ex?.name ?? item.exerciseId}</span>
                              <strong>
                                {item.targetSets} × {item.targetReps}
                              </strong>
                            </div>
                          );
                        })}
                      </div>

                      <div className="starter-plan-actions">
                        {onSchedulePlan && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-xs"
                            onClick={() => {
                              onSchedulePlan(plan);
                              onClose();
                            }}
                          >
                            <CalendarPlus size={14} /> Add to Day
                          </button>
                        )}
                        {onStartPlan && (
                          <button
                            type="button"
                            className="btn btn-primary btn-xs"
                            onClick={() => {
                              onStartPlan(plan);
                              onClose();
                            }}
                          >
                            <Play size={14} /> Start Plan
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {guide && (
                <>
                  <div className="prescription-trainer-card">
                    <div className="prescription-card-title">
                      <Flame size={15} /> Trainer Note &amp; Knee Alignment
                    </div>
                    <p>{guide.trainerNote}</p>
                    {guide.trainerNoteTamil && (
                      <p className="prescription-tamil-sub">
                        {guide.trainerNoteTamil}
                      </p>
                    )}
                  </div>

                  <div className="prescription-rules-grid">
                    {guide.safetyRules.map((rule) => (
                      <div key={rule.title} className="prescription-rule-card">
                        <strong>{rule.title}</strong>
                        <p className="muted-line">{rule.detail}</p>
                        {rule.tamil && (
                          <p className="prescription-tamil-sub">{rule.tamil}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="prescription-trainer-card">
                    <div className="prescription-card-title">
                      <ShieldAlert size={15} /> Important Reminders
                    </div>
                    <ul className="prescription-reminder-list">
                      {guide.reminders.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    {guide.references && guide.references.length > 0 && (
                      <div className="prescription-refs">
                        {guide.references.map((ref) => (
                          <a
                            key={ref.url}
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="credit-link"
                          >
                            {ref.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : uploadedPdf ? (
            <div className="pdf-viewer-wrap">
              <div className="pdf-meta-bar">
                <div className="pdf-file-info">
                  <FileText size={18} />
                  <div>
                    <strong>{uploadedPdf.fileName}</strong>
                    <p className="muted-line">
                      {formatBytes(uploadedPdf.fileSize)} · Saved in MySQL
                      (gym_log)
                    </p>
                  </div>
                </div>
                <div className="pdf-meta-actions">
                  <a
                    href={apiUrl(uploadedPdf.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-xs"
                  >
                    <ExternalLink size={13} /> Open Tab
                  </a>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-xs"
                    disabled={deleting}
                    onClick={async () => {
                      setDeleting(true);
                      try {
                        await onDeletePdf(category);
                      } finally {
                        setDeleting(false);
                      }
                    }}
                  >
                    <Trash2 size={13} /> {deleting ? 'Removing…' : 'Remove'}
                  </button>
                </div>
              </div>

              <iframe
                title={`${category} workout prescription PDF`}
                src={apiUrl(uploadedPdf.fileUrl)}
                className="pdf-preview-frame"
              />
            </div>
          ) : (
            <div className="empty-card calendar-empty-card">
              <div className="empty-icon-ring">
                <FileText size={24} />
              </div>
              <div>
                <strong>No PDF uploaded for {category} yet</strong>
                <p className="muted-line">
                  Upload your {category} Workout PDF (.pdf, up to 20 MB) to
                  store and preview it directly inside IronLog.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} />{' '}
                {uploading ? 'Uploading PDF…' : `Upload ${category} PDF`}
              </button>
              <p className="pdf-hint-note">
                <AlertCircle size={13} /> The structured {category}{' '}
                prescription &amp; starter plans are already available on the
                Prescription Plan tab.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
