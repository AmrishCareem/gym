import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Images,
  Pause,
  Play,
  Wind,
} from 'lucide-react';
import { getRepFrame } from '../data/repdbImages';
import type { Exercise, GuideGender } from '../types/gym';
import { BiomechanicalVideoCanvas, type PhaseKind } from './BiomechanicalVideoCanvas';

export type PlaybackSpeed = 0.5 | 1 | 1.5;
export type RepStepIndex = 0 | 1 | 2 | 3 | 4;
type VideoViewMode = 'motion' | 'reference';

interface ExerciseAnimationProps {
  exercise: Exercise;
  gender?: GuideGender;
  paused?: boolean;
  speed?: PlaybackSpeed;
  onTogglePause?: () => void;
  onChangeSpeed?: (speed: PlaybackSpeed) => void;
  onSelectPhase?: () => void;
}

interface PhaseDefinition {
  index: RepStepIndex;
  shortLabel: string;
  title: string;
  cue: string;
  breath: string;
  durationMs: number;
  kind: PhaseKind;
  midpointProgress: number;
}

interface MovementPattern {
  label: string;
  tempoTag: string;
  phases: readonly [
    PhaseDefinition,
    PhaseDefinition,
    PhaseDefinition,
    PhaseDefinition,
    PhaseDefinition,
  ];
  totalMs: number;
  /** SVG path (viewBox 0 0 200 34) representing the realistic asymmetric rep curve */
  wavePath: string;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function finalizePattern(
  label: string,
  tempoTag: string,
  rawPhases: MovementPattern['phases'],
  wavePath: string,
): MovementPattern {
  const totalMs = rawPhases.reduce((sum, p) => sum + p.durationMs, 0);
  let elapsed = 0;
  const normalized = rawPhases.map((p) => {
    const mid = (elapsed + p.durationMs * 0.5) / totalMs;
    elapsed += p.durationMs;
    return { ...p, midpointProgress: mid };
  }) as unknown as MovementPattern['phases'];

  return { label, tempoTag, phases: normalized, totalMs, wavePath };
}

function getMovementPattern(exercise: Exercise): MovementPattern {
  const name = exercise.name.toLowerCase();
  const isCalf =
    exercise.primaryMuscle === 'Calves' || name.includes('calf');

  const isCoreOrHold =
    !isCalf &&
    (exercise.category === 'Abs & Core' ||
      name.includes('plank') ||
      name.includes('hold'));

  const isIsolationDrive =
    !isCalf &&
    !isCoreOrHold &&
    (name.includes('pushdown') ||
      name.includes('extension') ||
      name.includes('kickback') ||
      name.includes('lateral raise') ||
      name.includes('front raise') ||
      name.includes('y-raise') ||
      name.includes('scaption') ||
      name.includes('fly') ||
      name.includes('crossover') ||
      name.includes('abduction') ||
      name.includes('adduction') ||
      name.includes('thrust') ||
      name.includes('bridge'));

  const isPullOrCurl =
    !isCalf &&
    !isCoreOrHold &&
    !isIsolationDrive &&
    (exercise.category === 'Back' ||
      exercise.category === 'Biceps' ||
      name.includes('curl') ||
      name.includes('row') ||
      name.includes('pulldown') ||
      name.includes('pull-up') ||
      name.includes('chin-up') ||
      name.includes('shrug') ||
      name.includes('face pull'));

  if (isCalf) {
    const phases: MovementPattern['phases'] = [
      {
        index: 0,
        shortLabel: 'Stretch',
        title: '1. Bottom Ankle Stretch',
        cue: 'Heels lowered into deep calf stretch',
        breath: 'Inhale',
        durationMs: 550,
        kind: 'hold-start',
        midpointProgress: 0.05,
      },
      {
        index: 1,
        shortLabel: 'Press Up',
        title: '2. Concentric Calf Raise',
        cue: 'Drive smoothly onto balls of feet',
        breath: 'Exhale',
        durationMs: 950,
        kind: 'to-peak',
        midpointProgress: 0.21,
      },
      {
        index: 2,
        shortLabel: 'Hold Peak',
        title: '3. Top Peak Contraction',
        cue: 'Pause at full plantar flexion',
        breath: 'Hold',
        durationMs: 700,
        kind: 'hold-peak',
        midpointProgress: 0.4,
      },
      {
        index: 3,
        shortLabel: 'Lower',
        title: '4. Controlled Eccentric',
        cue: 'Slow 2s heel descent under tension',
        breath: 'Inhale',
        durationMs: 2050,
        kind: 'to-start',
        midpointProgress: 0.72,
      },
      {
        index: 4,
        shortLabel: 'Reset',
        title: '5. Stretch Pause & Reset',
        cue: 'No bouncing at the bottom',
        breath: 'Inhale',
        durationMs: 450,
        kind: 'reset-start',
        midpointProgress: 0.95,
      },
    ];
    return finalizePattern(
      'Ankle Stretch · Press Up · 2s Negative',
      '2-1-1-1',
      phases,
      'M 4 29 L 22 29 C 34 29, 42 7, 62 7 L 92 7 C 120 7, 150 29, 180 29 L 196 29',
    );
  }

  if (isIsolationDrive) {
    const phases: MovementPattern['phases'] = [
      {
        index: 0,
        shortLabel: 'Setup',
        title: '1. Braced Start Position',
        cue: 'Lock posture, eliminate swing',
        breath: 'Inhale',
        durationMs: 450,
        kind: 'hold-start',
        midpointProgress: 0.05,
      },
      {
        index: 1,
        shortLabel: 'Drive',
        title: '2. Smooth Concentric Drive',
        cue: 'Press / extend smoothly to peak',
        breath: 'Exhale',
        durationMs: 950,
        kind: 'to-peak',
        midpointProgress: 0.2,
      },
      {
        index: 2,
        shortLabel: 'Squeeze',
        title: '3. Peak Contraction Hold',
        cue: 'Brief squeeze at full tension',
        breath: 'Exhale',
        durationMs: 700,
        kind: 'hold-peak',
        midpointProgress: 0.39,
      },
      {
        index: 3,
        shortLabel: 'Control',
        title: '4. Controlled Eccentric',
        cue: 'Slow 2s return under resistance',
        breath: 'Inhale',
        durationMs: 2050,
        kind: 'to-start',
        midpointProgress: 0.71,
      },
      {
        index: 4,
        shortLabel: 'Reset',
        title: '5. Controlled Reset',
        cue: 'Keep tension for next rep',
        breath: 'Inhale',
        durationMs: 450,
        kind: 'reset-start',
        midpointProgress: 0.95,
      },
    ];
    return finalizePattern(
      'Smooth Drive · Peak Squeeze · 2s Return',
      '2-1-1-0',
      phases,
      'M 4 29 L 20 29 C 32 29, 40 7, 60 7 L 90 7 C 118 7, 148 29, 180 29 L 196 29',
    );
  }

  if (isCoreOrHold) {
    const phases: MovementPattern['phases'] = [
      {
        index: 0,
        shortLabel: 'Brace',
        title: '1. Brace & Align',
        cue: 'Ribs stacked over pelvis',
        breath: 'Inhale',
        durationMs: 500,
        kind: 'hold-start',
        midpointProgress: 0.05,
      },
      {
        index: 1,
        shortLabel: 'Contract',
        title: '2. Smooth Contraction',
        cue: 'Flex spine / engage trunk',
        breath: 'Exhale',
        durationMs: 1100,
        kind: 'to-peak',
        midpointProgress: 0.24,
      },
      {
        index: 2,
        shortLabel: 'Squeeze',
        title: '3. Isometric Peak Hold',
        cue: '1s hard core squeeze',
        breath: 'Hold',
        durationMs: 900,
        kind: 'hold-peak',
        midpointProgress: 0.48,
      },
      {
        index: 3,
        shortLabel: 'Uncurl',
        title: '4. Controlled Return',
        cue: '2s slow lengthen under load',
        breath: 'Inhale',
        durationMs: 1850,
        kind: 'to-start',
        midpointProgress: 0.74,
      },
      {
        index: 4,
        shortLabel: 'Reset',
        title: '5. Tension Reset',
        cue: 'Maintain light brace',
        breath: 'Inhale',
        durationMs: 450,
        kind: 'reset-start',
        midpointProgress: 0.95,
      },
    ];
    return finalizePattern(
      'Controlled Core Tempo',
      '2-1-1-1',
      phases,
      'M 4 29 L 22 29 C 34 29, 44 7, 66 7 L 106 7 C 132 7, 152 29, 180 29 L 196 29',
    );
  }

  if (isPullOrCurl) {
    const phases: MovementPattern['phases'] = [
      {
        index: 0,
        shortLabel: 'Stretch',
        title: '1. Full-Length Setup',
        cue: 'Stable joints, loaded stretch',
        breath: 'Inhale',
        durationMs: 450,
        kind: 'hold-start',
        midpointProgress: 0.05,
      },
      {
        index: 1,
        shortLabel: 'Pull',
        title: '2. Concentric Drive',
        cue: 'Smooth 1s pull to peak',
        breath: 'Exhale',
        durationMs: 950,
        kind: 'to-peak',
        midpointProgress: 0.2,
      },
      {
        index: 2,
        shortLabel: 'Squeeze',
        title: '3. Peak Contraction',
        cue: 'Hold & squeeze target muscle',
        breath: 'Exhale',
        durationMs: 700,
        kind: 'hold-peak',
        midpointProgress: 0.39,
      },
      {
        index: 3,
        shortLabel: 'Lower',
        title: '4. Controlled Eccentric',
        cue: 'Slow 2s negative resist',
        breath: 'Inhale',
        durationMs: 2050,
        kind: 'to-start',
        midpointProgress: 0.71,
      },
      {
        index: 4,
        shortLabel: 'Reset',
        title: '5. Bottom Extension',
        cue: 'Control stretch, next rep',
        breath: 'Inhale',
        durationMs: 450,
        kind: 'reset-start',
        midpointProgress: 0.95,
      },
    ];
    return finalizePattern(
      'Explosive Pull · 2s Negative',
      '2-1-1-0',
      phases,
      'M 4 29 L 20 29 C 32 29, 40 7, 60 7 L 90 7 C 118 7, 148 29, 180 29 L 196 29',
    );
  }

  // Push / Squat / Hinge — Eccentric lowering -> Pause -> Explosive concentric -> Lockout
  const phases: MovementPattern['phases'] = [
    {
      index: 0,
      shortLabel: 'Brace',
      title: '1. Setup & Brace',
      cue: 'Lock shoulders, brace core',
      breath: 'Inhale',
      durationMs: 450,
      kind: 'hold-start',
      midpointProgress: 0.05,
    },
    {
      index: 1,
      shortLabel: 'Lower',
      title: '2. Controlled Eccentric',
      cue: 'Slow 2s descent under load',
      breath: 'Inhale',
      durationMs: 2050,
      kind: 'to-peak',
      midpointProgress: 0.32,
    },
    {
      index: 2,
      shortLabel: 'Pause',
      title: '3. Bottom Stretch Hold',
      cue: 'Brief pause — no bounce',
      breath: 'Hold',
      durationMs: 550,
      kind: 'hold-peak',
      midpointProgress: 0.6,
    },
    {
      index: 3,
      shortLabel: 'Drive',
      title: '4. Concentric Drive',
      cue: 'Strong 1s push to lockout',
      breath: 'Exhale',
      durationMs: 1000,
      kind: 'to-start',
      midpointProgress: 0.79,
    },
    {
      index: 4,
      shortLabel: 'Lockout',
      title: '5. Top Lockout & Reset',
      cue: 'Reset breath for next rep',
      breath: 'Exhale',
      durationMs: 500,
      kind: 'reset-start',
      midpointProgress: 0.95,
    },
  ];
  return finalizePattern(
    '2s Eccentric · Pause · Drive',
    '2-1-1-0',
    phases,
    'M 4 29 L 20 29 C 52 29, 82 7, 108 7 L 132 7 C 150 7, 160 29, 178 29 L 196 29',
  );
}

function evaluateCycle(
  pattern: MovementPattern,
  cycleProgress: number,
): {
  phase: PhaseDefinition;
  phaseLocalT: number;
  poseWeight: number;
} {
  const targetMs = Math.max(0, Math.min(0.9999, cycleProgress)) * pattern.totalMs;
  let elapsed = 0;

  for (const phase of pattern.phases) {
    const end = elapsed + phase.durationMs;
    if (targetMs <= end || phase.index === 4) {
      const localT = clamp01((targetMs - elapsed) / phase.durationMs);
      let poseWeight = 0;

      if (phase.kind === 'hold-start' || phase.kind === 'reset-start') {
        poseWeight = 0;
      } else if (phase.kind === 'hold-peak') {
        poseWeight = 1;
      } else if (phase.kind === 'to-peak') {
        poseWeight = easeInOutSine(localT);
      } else {
        poseWeight = 1 - easeInOutSine(localT);
      }

      return { phase, phaseLocalT: localT, poseWeight };
    }
    elapsed = end;
  }

  return {
    phase: pattern.phases[0],
    phaseLocalT: 0,
    poseWeight: 0,
  };
}

const SPEED_OPTIONS: readonly PlaybackSpeed[] = [0.5, 1, 1.5];

export function ExerciseAnimation({
  exercise,
  gender = 'male',
  paused = false,
  speed = 1,
  onTogglePause,
  onChangeSpeed,
  onSelectPhase,
}: ExerciseAnimationProps) {
  const pair = getRepFrame(exercise.id);
  const hasTwoFrames = Boolean(pair?.start && pair?.peak);
  const pattern = useMemo(() => getMovementPattern(exercise), [exercise]);

  const [cycleProgress, setCycleProgress] = useState(0);
  const [repCount, setRepCount] = useState(1);
  const [videoMode, setVideoMode] = useState<VideoViewMode>('motion');

  const progressRef = useRef(0);

  useEffect(() => {
    setCycleProgress(0);
    progressRef.current = 0;
    setRepCount(1);
    setVideoMode('motion');
  }, [exercise.id]);

  useEffect(() => {
    if (paused) return;

    let rafId = 0;
    let lastTime: number | null = null;

    const tick = (now: number) => {
      if (lastTime === null) {
        lastTime = now;
      }
      const dt = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      const delta = (dt * speed) / pattern.totalMs;
      let next = progressRef.current + delta;
      if (next >= 1) {
        next -= 1;
        setRepCount((r) => (r >= 99 ? 1 : r + 1));
      }
      progressRef.current = next;
      setCycleProgress(next);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused, speed, pattern.totalMs]);

  const { phase, poseWeight } = evaluateCycle(pattern, cycleProgress);
  const activeStepIndex = phase.index;
  const waveX = 4 + cycleProgress * 192;
  const waveY = 29 - poseWeight * 22;

  const handleJumpToStep = (step: PhaseDefinition) => {
    progressRef.current = step.midpointProgress;
    setCycleProgress(step.midpointProgress);
    onSelectPhase?.();
  };

  const handleNudgeStep = (delta: -1 | 1) => {
    const nextIdx = ((activeStepIndex + delta + 5) % 5) as RepStepIndex;
    handleJumpToStep(pattern.phases[nextIdx]);
  };

  return (
    <div className="rep-animator">
      <div className="rep-live-strip">
        <span className="rep-phase-banner">
          <span
            className={`rep-live-dot ${paused ? 'rep-live-paused' : ''}`}
            aria-hidden="true"
          />
          {phase.title}
        </span>

        <div className="rep-hud-right">
          <span className="rep-breath-pill" title="Breathing cue">
            <Wind size={11} /> {phase.breath}
          </span>
          <span className="rep-step-counter" aria-hidden="true">
            Rep {repCount}
          </span>
        </div>
      </div>

      {hasTwoFrames && pair && (
        <div className="rep-mode-row" role="tablist" aria-label="Video display mode">
          <button
            type="button"
            role="tab"
            aria-selected={videoMode === 'motion'}
            className={`rep-mode-tab ${videoMode === 'motion' ? 'rep-mode-active' : ''}`}
            onClick={() => setVideoMode('motion')}
          >
            <Activity size={12} /> 3D Motion Video
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={videoMode === 'reference'}
            className={`rep-mode-tab ${
              videoMode === 'reference' ? 'rep-mode-active' : ''
            }`}
            onClick={() => setVideoMode('reference')}
          >
            <Images size={12} /> Start / Peak Guide
          </button>
        </div>
      )}

      {videoMode === 'reference' && pair ? (
        <div className="rep-ref-grid">
          <figure
            className={`rep-ref-card ${poseWeight < 0.5 ? 'rep-ref-card-active' : ''}`}
          >
            <span className="rep-ref-badge">Start Position</span>
            <img
              src={pair.start}
              alt={`${exercise.name} start position`}
              className="rep-ref-img"
            />
          </figure>
          {pair.peak && (
            <figure
              className={`rep-ref-card ${poseWeight >= 0.5 ? 'rep-ref-card-active' : ''}`}
            >
              <span className="rep-ref-badge rep-ref-badge-peak">
                Peak Contraction
              </span>
              <img
                src={pair.peak}
                alt={`${exercise.name} peak position`}
                className="rep-ref-img"
              />
            </figure>
          )}
        </div>
      ) : (
        <div
          className={`rep-frame-box rep-frame-studio ${
            onTogglePause ? 'rep-frame-interactive' : ''
          } ${paused ? 'rep-paused' : ''}`}
          role={onTogglePause ? 'button' : undefined}
          tabIndex={onTogglePause ? 0 : undefined}
          aria-label={
            onTogglePause
              ? paused
                ? 'Resume motion video'
                : 'Pause motion video'
              : undefined
          }
          onClick={onTogglePause}
          onKeyDown={
            onTogglePause
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onTogglePause();
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    handleNudgeStep(-1);
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    handleNudgeStep(1);
                  }
                }
              : undefined
          }
        >
          <BiomechanicalVideoCanvas
            exercise={exercise}
            gender={gender}
            poseWeight={poseWeight}
            cycleProgress={cycleProgress}
            phaseKind={phase.kind}
            phaseTitle={phase.title}
            paused={paused}
          />

          <div className="rep-tempo-bar" aria-hidden="true">
            <div
              className="rep-tempo-fill"
              style={{ width: `${Math.round(cycleProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="rep-waveform-card">
        <div className="rep-waveform-head">
          <span className="rep-waveform-title">{phase.cue}</span>
          <span className="rep-tempo-chip">TEMPO {pattern.tempoTag}</span>
        </div>
        <svg viewBox="0 0 200 34" className="rep-waveform-svg" aria-hidden="true">
          <defs>
            <linearGradient id="repWaveGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
          <line
            x1="4"
            y1="29"
            x2="196"
            y2="29"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <path
            d={pattern.wavePath}
            fill="none"
            stroke="url(#repWaveGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            cx={waveX}
            cy={waveY}
            r="4.2"
            fill="#fb923c"
            stroke="#fff7ed"
            strokeWidth="1.6"
          />
        </svg>
      </div>

      <div className="rep-step-rail" role="group" aria-label="Movement phases">
        <div
          className="rep-step-rail-fill"
          style={{ width: `${Math.round(activeStepIndex * 20)}%` }}
          aria-hidden="true"
        />
        {pattern.phases.map((step) => (
          <button
            key={step.index}
            type="button"
            aria-label={step.title}
            aria-pressed={activeStepIndex === step.index}
            className={`rep-step-node ${
              activeStepIndex === step.index
                ? 'rep-step-node-active'
                : activeStepIndex > step.index
                  ? 'rep-step-node-passed'
                  : ''
            }`}
            onClick={() => handleJumpToStep(step)}
          >
            <span className="rep-step-dot" aria-hidden="true" />
            <span>{step.shortLabel}</span>
          </button>
        ))}
      </div>

      <div className="rep-transport-bar">
        <div className="rep-transport-left">
          <button
            type="button"
            className="rep-transport-btn"
            aria-label="Previous movement phase"
            onClick={() => handleNudgeStep(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          {onTogglePause && (
            <button
              type="button"
              className={`rep-transport-play ${
                paused ? 'rep-transport-play-paused' : ''
              }`}
              aria-label={paused ? 'Play animation' : 'Pause animation'}
              onClick={onTogglePause}
            >
              {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} />}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
          )}
          <button
            type="button"
            className="rep-transport-btn"
            aria-label="Next movement phase"
            onClick={() => handleNudgeStep(1)}
          >
            <ChevronRight size={15} />
          </button>
        </div>

        {onChangeSpeed && (
          <div className="rep-speed-group" role="group" aria-label="Playback speed">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`rep-speed-btn ${speed === opt ? 'rep-speed-active' : ''}`}
                onClick={() => onChangeSpeed(opt)}
              >
                {opt}×
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="chalk-caption-row">
        <span className="chalk-caption">
          {paused
            ? `Paused · ${phase.title}`
            : `${speed}× Tempo · Rep ${repCount}`}
        </span>
        <span className="chalk-working-text">
          Working: <strong>{exercise.primaryMuscle}</strong>
        </span>
      </div>
    </div>
  );
}
