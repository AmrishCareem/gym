import { useEffect, useRef } from 'react';
import type { Exercise, GuideGender, MuscleGroup } from '../types/gym';

export type PhaseKind =
  | 'hold-start'
  | 'to-peak'
  | 'hold-peak'
  | 'to-start'
  | 'reset-start';

interface BiomechanicalVideoCanvasProps {
  exercise: Exercise;
  gender: GuideGender;
  poseWeight: number;
  cycleProgress: number;
  phaseKind: PhaseKind;
  phaseTitle: string;
  paused: boolean;
}

type BiomechArchetype =
  | 'leg-press-calf'
  | 'calf-raise-seated'
  | 'calf-raise'
  | 'leg-press'
  | 'leg-extension'
  | 'leg-curl'
  | 'hip-thrust'
  | 'lunge'
  | 'hinge'
  | 'squat'
  | 'dip'
  | 'push-up'
  | 'chest-fly'
  | 'incline-press'
  | 'bench-press'
  | 'pulldown'
  | 'row'
  | 'lateral-raise'
  | 'overhead-press'
  | 'tricep-pushdown'
  | 'tricep-extension'
  | 'bicep-curl'
  | 'wrist-curl'
  | 'plank'
  | 'crunch';

interface Vec2 {
  x: number;
  y: number;
}

interface AthleteSkeleton {
  hip: Vec2;
  shoulder: Vec2;
  head: Vec2;
  nearKnee: Vec2;
  nearAnkle: Vec2;
  nearToe: Vec2;
  farKnee: Vec2;
  farAnkle: Vec2;
  farToe: Vec2;
  nearElbow: Vec2;
  nearWrist: Vec2;
  farElbow: Vec2;
  farWrist: Vec2;
}

interface AngleHud {
  vertex: Vec2;
  a: Vec2;
  b: Vec2;
  label: string;
  degrees: number;
}

interface ForceVector {
  from: Vec2;
  to: Vec2;
  label: string;
  color: string;
}

interface RigFrame {
  skeleton: AthleteSkeleton;
  angleHud: AngleHud;
  trajectory: Vec2[];
  activePoint: Vec2;
  forceVector?: ForceVector;
  drawEquipmentBack?: (ctx: CanvasRenderingContext2D) => void;
  drawEquipmentFront?: (ctx: CanvasRenderingContext2D) => void;
}

const VIRTUAL_W = 480;
const VIRTUAL_H = 300;
const FLOOR_Y = 258;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function polar(origin: Vec2, deg: number, len: number): Vec2 {
  const rad = (deg * Math.PI) / 180;
  return {
    x: origin.x + Math.cos(rad) * len,
    y: origin.y + Math.sin(rad) * len,
  };
}

/**
 * 2-bone inverse kinematics solver keeping upper/lower segments exact length.
 * bendSign (+1 or -1) determines which side of the chord the joint bends toward.
 */
function solveTwoBoneIK(
  root: Vec2,
  target: Vec2,
  len1: number,
  len2: number,
  bendSign: 1 | -1,
): { mid: Vec2; end: Vec2 } {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const minDist = Math.abs(len1 - len2) + 2;
  const maxDist = len1 + len2 - 1.5;
  const dist = clamp(rawDist, minDist, maxDist);

  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp(
    (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist),
    -1,
    1,
  );
  const jointAngle = baseAngle + bendSign * Math.acos(cosA);
  const mid: Vec2 = {
    x: root.x + Math.cos(jointAngle) * len1,
    y: root.y + Math.sin(jointAngle) * len1,
  };
  const scale = rawDist > 0.001 ? dist / rawDist : 1;
  const end: Vec2 = {
    x: root.x + dx * scale,
    y: root.y + dy * scale,
  };
  return { mid, end };
}

function angleDegBetween(vertex: Vec2, a: Vec2, b: Vec2): number {
  const v1x = a.x - vertex.x;
  const v1y = a.y - vertex.y;
  const v2x = b.x - vertex.x;
  const v2y = b.y - vertex.y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 < 0.001 || m2 < 0.001) return 180;
  const cos = clamp((v1x * v2x + v1y * v2y) / (m1 * m2), -1, 1);
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

export function classifyBiomechanics(exercise: Exercise): BiomechArchetype {
  const n = exercise.name.toLowerCase();
  const cat = exercise.category;

  if (n.includes('wrist') || n.includes('farmer') || cat === 'Forearms & Grip') {
    return 'wrist-curl';
  }
  if (n.includes('leg curl') || n.includes('hamstring curl') || n.includes('nordic')) {
    return 'leg-curl';
  }
  if (n.includes('leg extension')) {
    return 'leg-extension';
  }
  if (n.includes('leg press') && n.includes('calf')) {
    return 'leg-press-calf';
  }
  if (n.includes('seated calf')) {
    return 'calf-raise-seated';
  }
  if (n.includes('calf') || exercise.primaryMuscle === 'Calves') {
    return 'calf-raise';
  }
  if (n.includes('leg press') || n.includes('hack squat')) {
    return 'leg-press';
  }
  if (n.includes('hip thrust') || n.includes('glute bridge') || n.includes('pull-through')) {
    return 'hip-thrust';
  }
  if (
    n.includes('lunge') ||
    n.includes('split squat') ||
    n.includes('step-up') ||
    n.includes('step up')
  ) {
    return 'lunge';
  }
  if (
    n.includes('deadlift') ||
    n.includes('rdl') ||
    n.includes('romanian') ||
    n.includes('good morning') ||
    n.includes('back extension') ||
    n.includes('hyperextension') ||
    n.includes('swing')
  ) {
    return 'hinge';
  }
  if (n.includes('squat') || n.includes('wall sit') || n.includes('thruster')) {
    return 'squat';
  }
  if (n.includes('dip')) {
    return 'dip';
  }
  if (n.includes('push-up') || n.includes('push up') || n.includes('pushup')) {
    return 'push-up';
  }
  if (n.includes('fly') || n.includes('pec deck') || n.includes('crossover')) {
    return 'chest-fly';
  }
  if (n.includes('incline') && (cat === 'Chest' || n.includes('press') || n.includes('bench'))) {
    return 'incline-press';
  }
  if (n.includes('bench') || n.includes('chest press') || n.includes('floor press')) {
    return 'bench-press';
  }
  if (
    n.includes('pulldown') ||
    n.includes('pull-up') ||
    n.includes('pull up') ||
    n.includes('chin-up') ||
    n.includes('chin up') ||
    n.includes('pullover')
  ) {
    return 'pulldown';
  }
  if (n.includes('row') || n.includes('face pull') || n.includes('shrug')) {
    return 'row';
  }
  if (
    n.includes('lateral raise') ||
    n.includes('front raise') ||
    n.includes('y-raise') ||
    n.includes('scaption') ||
    n.includes('rear delt') ||
    n.includes('upright row')
  ) {
    return 'lateral-raise';
  }
  if (
    n.includes('shoulder press') ||
    n.includes('overhead press') ||
    n.includes('military') ||
    n.includes('arnold') ||
    n.includes('push press')
  ) {
    return 'overhead-press';
  }
  if (n.includes('pushdown') || n.includes('kickback')) {
    return 'tricep-pushdown';
  }
  if (n.includes('skull') || n.includes('tricep') || n.includes('french press')) {
    return 'tricep-extension';
  }
  if (n.includes('curl')) {
    return 'bicep-curl';
  }
  if (n.includes('plank') || n.includes('hollow') || n.includes('side bridge')) {
    return 'plank';
  }
  if (
    n.includes('crunch') ||
    n.includes('sit-up') ||
    n.includes('sit up') ||
    n.includes('leg raise') ||
    n.includes('twist') ||
    n.includes('rollout') ||
    n.includes('ab wheel') ||
    n.includes('woodchop')
  ) {
    return 'crunch';
  }

  switch (cat) {
    case 'Chest':
      return 'bench-press';
    case 'Back':
      return 'row';
    case 'Shoulders':
      return 'overhead-press';
    case 'Biceps':
      return 'bicep-curl';
    case 'Triceps':
      return 'tricep-pushdown';
    case 'Legs':
      return 'squat';
    case 'Abs & Core':
      return 'crunch';
    default:
      return 'squat';
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawEquipmentPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius = 18,
) {
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(x, y, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDumbbell(ctx: CanvasRenderingContext2D, center: Vec2, angleRad = 0) {
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(angleRad);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, -18, -8, 8, 16, 2.5);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 10, -8, 8, 16, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Computes exact anatomical skeleton + equipment callbacks for a given normalized poseWeight [0..1].
 */
function buildRigFrame(
  archetype: BiomechArchetype,
  poseWeight: number,
  breathWave: number,
  gender: GuideGender,
  phaseKind: PhaseKind,
  phaseTitle: string,
  equipmentName: string,
): RigFrame {
  const isFemale = gender === 'female';
  const torsoLen = isFemale ? 58 : 64;
  const thighLen = isFemale ? 50 : 52;
  const shinLen = isFemale ? 46 : 48;
  const upperArmLen = isFemale ? 38 : 40;
  const forearmLen = isFemale ? 34 : 36;
  const isDumbbell = equipmentName.toLowerCase().includes('dumbbell');

  const upColor = '#fb923c';
  const downColor = '#38bdf8';
  const movingToPeak = phaseKind === 'to-peak';
  const movingToStart = phaseKind === 'to-start';
  const titleLower = phaseTitle.toLowerCase();
  const isEccentricEffort =
    titleLower.includes('eccentric') || titleLower.includes('return');

  const makeDirectionVector = (
    anchor: Vec2,
    startPt: Vec2,
    peakPt: Vec2,
  ): ForceVector | undefined => {
    if (!movingToPeak && !movingToStart) return undefined;
    const dx = peakPt.x - startPt.x;
    const dy = peakPt.y - startPt.y;
    const len = Math.hypot(dx, dy);
    if (len < 4) return undefined;
    const travelSign = movingToPeak ? 1 : -1;
    const ux = (dx / len) * travelSign;
    const uy = (dy / len) * travelSign;
    return {
      from: anchor,
      to: { x: anchor.x + ux * 36, y: anchor.y + uy * 36 },
      label: isEccentricEffort ? 'CONTROL' : 'DRIVE',
      color: isEccentricEffort ? downColor : upColor,
    };
  };

  // ---------------------------------------------------------------------------
  // 1. LEG PRESS CALF RAISE (45-deg reclined sled + calf plantarflexion)
  // ---------------------------------------------------------------------------
  if (archetype === 'leg-press-calf') {
    const hip: Vec2 = { x: 148, y: 205 };
    const shoulder = polar(hip, -138, torsoLen);
    const head = polar(shoulder, -124, 21);

    // Sled glides along 34-deg rail
    const railDir = -34;
    const sledSlide = poseWeight * 22;
    const sledCenter = polar({ x: 274, y: 132 }, railDir, sledSlide);
    const footContact: Vec2 = { x: sledCenter.x - 10, y: sledCenter.y + 8 };

    // Knee stays nearly straight (~164 deg); ankle opens smoothly from ~97 deg stretch to ~156 deg peak plantarflexion
    const ankleStart: Vec2 = { x: 266, y: 152 };
    const anklePeak: Vec2 = { x: 254, y: 150 };
    const nearAnkle = lerpVec(ankleStart, anklePeak, poseWeight);

    const kneeSolver = solveTwoBoneIK(hip, nearAnkle, thighLen + 6, shinLen + 6, -1);
    const nearKnee = kneeSolver.mid;
    const nearToe: Vec2 = {
      x: sledCenter.x - 14 + poseWeight * 4,
      y: sledCenter.y - 14 + poseWeight * 8,
    };

    const handlePos: Vec2 = { x: hip.x + 10, y: hip.y + 12 };
    const arm = solveTwoBoneIK(shoulder, handlePos, upperArmLen, forearmLen, 1);

    const trajectory = Array.from({ length: 12 }, (_, i) =>
      lerpVec(ankleStart, anklePeak, i / 11),
    );

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 4, y: nearKnee.y - 3 },
        farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y - 3 },
        farToe: { x: nearToe.x + 4, y: nearToe.y - 3 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 3, y: arm.mid.y - 3 },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: nearAnkle,
        a: nearKnee,
        b: nearToe,
        label: 'ANKLE',
        degrees: angleDegBetween(nearAnkle, nearKnee, nearToe),
      },
      trajectory,
      activePoint: footContact,
      forceVector: makeDirectionVector(
        { x: sledCenter.x + 28, y: sledCenter.y - 18 },
        ankleStart,
        anklePeak,
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        // Frame rail
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(100, FLOOR_Y);
        ctx.lineTo(190, FLOOR_Y - 36);
        ctx.lineTo(356, 76);
        ctx.moveTo(295, 118);
        ctx.lineTo(320, FLOOR_Y);
        ctx.stroke();

        // Backrest & seat pad
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(shoulder.x - 14, shoulder.y + 6);
        ctx.lineTo(hip.x - 8, hip.y + 12);
        ctx.lineTo(hip.x + 26, hip.y + 14);
        ctx.stroke();

        // Angled footplate sled moving along rail
        ctx.translate(sledCenter.x, sledCenter.y);
        ctx.rotate((railDir * Math.PI) / 180);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -6, -34, 14, 68, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
      drawEquipmentFront: (ctx) => {
        drawEquipmentPlate(ctx, sledCenter.x + 26, sledCenter.y - 14, 17);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 2. STANDING CALF RAISE (elevated block + rail, distinct heel drop -> peak)
  // ---------------------------------------------------------------------------
  if (archetype === 'calf-raise' || archetype === 'calf-raise-seated') {
    const isSeated = archetype === 'calf-raise-seated';
    if (isSeated) {
      const hip: Vec2 = { x: 185, y: 182 };
      const shoulder: Vec2 = { x: 178, y: 112 + breathWave * 1.5 };
      const head: Vec2 = { x: 183, y: 88 + breathWave * 1.5 };
      const ballX = 278;
      const blockY = FLOOR_Y - 20;
      const nearToe: Vec2 = { x: ballX + 18, y: blockY };
      const heelStart: Vec2 = { x: ballX - 16, y: blockY + 14 };
      const heelPeak: Vec2 = { x: ballX - 10, y: blockY - 20 };
      const nearAnkle = lerpVec(heelStart, heelPeak, poseWeight);
      const kneeY = lerp(180, 160, poseWeight);
      const nearKnee: Vec2 = { x: 258, y: kneeY };
      const arm = solveTwoBoneIK(shoulder, { x: 256, y: kneeY - 12 }, upperArmLen, forearmLen, 1);

      return {
        skeleton: {
          hip,
          shoulder,
          head,
          nearKnee,
          nearAnkle,
          nearToe,
          farKnee: { x: nearKnee.x + 4, y: nearKnee.y + 2 },
          farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y + 2 },
          farToe: { x: nearToe.x + 4, y: nearToe.y + 2 },
          nearElbow: arm.mid,
          nearWrist: arm.end,
          farElbow: { x: arm.mid.x + 4, y: arm.mid.y },
          farWrist: arm.end,
        },
        angleHud: {
          vertex: nearAnkle,
          a: nearKnee,
          b: nearToe,
          label: 'ANKLE',
          degrees: angleDegBetween(nearAnkle, nearKnee, nearToe),
        },
        trajectory: Array.from({ length: 12 }, (_, i) =>
          lerpVec(heelStart, heelPeak, i / 11),
        ),
        activePoint: nearAnkle,
        forceVector: makeDirectionVector({ x: 300, y: kneeY }, heelStart, heelPeak),
        drawEquipmentBack: (ctx) => {
          ctx.save();
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(175, FLOOR_Y);
          ctx.lineTo(175, 194);
          ctx.moveTo(155, 194);
          ctx.lineTo(212, 194);
          ctx.stroke();
          // Step block
          ctx.fillStyle = '#334155';
          drawRoundedRect(ctx, ballX - 8, blockY, 36, 20, 4);
          ctx.fill();
          ctx.restore();
        },
        drawEquipmentFront: (ctx) => {
          drawEquipmentPlate(ctx, 256, kneeY - 14, 16);
        },
      };
    }

    // Standing calf raise on elevated block holding support bar
    const blockY = FLOOR_Y - 22;
    const ballX = 246;
    const nearToe: Vec2 = { x: ballX + 18, y: blockY };
    const heelStart: Vec2 = { x: ballX - 18, y: blockY + 15 };
    const heelPeak: Vec2 = { x: ballX - 12, y: blockY - 23 };
    const nearAnkle = lerpVec(heelStart, heelPeak, poseWeight);

    const riseY = nearAnkle.y - heelStart.y;
    const nearKnee: Vec2 = { x: 244, y: nearAnkle.y - shinLen };
    const hip: Vec2 = { x: 238, y: nearKnee.y - thighLen };
    const shoulder: Vec2 = { x: 244, y: hip.y - torsoLen + breathWave * 1.4 };
    const head: Vec2 = { x: 250, y: shoulder.y - 24 };

    // Left hand grips steady support rail
    const railTopY = 148;
    const farArm = solveTwoBoneIK(
      shoulder,
      { x: 294, y: railTopY },
      upperArmLen,
      forearmLen,
      1,
    );
    // Near arm hangs or holds dumbbell
    const nearArmTarget: Vec2 = { x: hip.x - 10, y: hip.y + 36 + riseY * 0.1 };
    const nearArm = solveTwoBoneIK(shoulder, nearArmTarget, upperArmLen, forearmLen, -1);

    const farAnkle: Vec2 = { x: nearAnkle.x - 16, y: nearAnkle.y - 12 };
    const farKnee: Vec2 = { x: nearKnee.x - 14, y: nearKnee.y + 4 };
    const farToe: Vec2 = { x: farAnkle.x - 8, y: farAnkle.y + 12 };

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee,
        farAnkle,
        farToe,
        nearElbow: nearArm.mid,
        nearWrist: nearArm.end,
        farElbow: farArm.mid,
        farWrist: farArm.end,
      },
      angleHud: {
        vertex: nearAnkle,
        a: nearKnee,
        b: nearToe,
        label: 'PLANTAR',
        degrees: angleDegBetween(nearAnkle, nearKnee, nearToe),
      },
      trajectory: Array.from({ length: 12 }, (_, i) =>
        lerpVec(heelStart, heelPeak, i / 11),
      ),
      activePoint: nearAnkle,
      forceVector: makeDirectionVector(
        { x: shoulder.x - 42, y: shoulder.y + 10 },
        heelStart,
        heelPeak,
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        // Elevated calf block
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, ballX - 8, blockY, 44, 22, 4);
        ctx.fill();
        ctx.stroke();

        // Balance support post & rail
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(318, FLOOR_Y);
        ctx.lineTo(318, railTopY);
        ctx.lineTo(286, railTopY);
        ctx.moveTo(298, FLOOR_Y);
        ctx.lineTo(334, FLOOR_Y);
        ctx.stroke();
        ctx.restore();
      },
      drawEquipmentFront: isDumbbell
        ? (ctx) => {
            drawDumbbell(ctx, nearArm.end, 0.15);
          }
        : undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // 3. SQUAT / LUNGE / HINGE (Standing Lower Body Compounds)
  // ---------------------------------------------------------------------------
  if (archetype === 'squat' || archetype === 'hinge' || archetype === 'lunge') {
    const footX = archetype === 'lunge' ? 275 : 235;
    const nearAnkle: Vec2 = { x: footX, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: footX + 26, y: FLOOR_Y - 4 };

    // Knee flexion angle from ankle (0 = up, -90 = vertical shin)
    const shinAngleStart = archetype === 'hinge' ? -92 : -92;
    const shinAnglePeak =
      archetype === 'hinge' ? -84 : archetype === 'lunge' ? -64 : -58;
    const shinAngle = lerp(shinAngleStart, shinAnglePeak, poseWeight);
    const nearKnee = polar(nearAnkle, shinAngle, shinLen);

    // Thigh angle from knee toward hip
    const thighAngleStart = -92;
    const thighAnglePeak =
      archetype === 'hinge' ? -112 : archetype === 'lunge' ? -174 : -184;
    const thighAngle = lerp(thighAngleStart, thighAnglePeak, poseWeight);
    const hip = polar(nearKnee, thighAngle, thighLen);

    // Torso lean angle from hip toward shoulder
    const torsoAngleStart = archetype === 'hinge' ? -84 : -92;
    const torsoAnglePeak =
      archetype === 'hinge' ? -14 : archetype === 'lunge' ? -82 : -46;
    const torsoAngle = lerp(torsoAngleStart, torsoAnglePeak, poseWeight);
    const shoulder = polar(hip, torsoAngle, torsoLen);
    const head = polar(shoulder, torsoAngle + 6, 22 + breathWave * 0.4);

    // Rear leg
    let farKnee: Vec2;
    let farAnkle: Vec2;
    let farToe: Vec2;
    if (archetype === 'lunge') {
      const rearAnkle: Vec2 = { x: 165, y: FLOOR_Y - 14 };
      const rearToe: Vec2 = { x: 175, y: FLOOR_Y - 3 };
      const rearIk = solveTwoBoneIK(hip, rearAnkle, thighLen, shinLen, 1);
      farKnee = rearIk.mid;
      farAnkle = rearAnkle;
      farToe = rearToe;
    } else {
      farKnee = { x: nearKnee.x + 8, y: nearKnee.y + 2 };
      farAnkle = { x: nearAnkle.x + 8, y: nearAnkle.y + 2 };
      farToe = { x: nearToe.x + 8, y: nearToe.y + 2 };
    }

    // Arms & Barbell / Dumbbells
    const barAnchor: Vec2 =
      archetype === 'hinge'
        ? {
            x: shoulder.x + lerp(14, 18, poseWeight),
            y: hip.y + lerp(48, 42, poseWeight),
          }
        : archetype === 'lunge'
          ? { x: hip.x + 4, y: hip.y + 36 }
          : { x: shoulder.x - 4, y: shoulder.y - 6 };
    const arm =
      archetype === 'squat'
        ? {
            mid: polar(shoulder, torsoAngle + 158, upperArmLen * 0.78),
            end: barAnchor,
          }
        : solveTwoBoneIK(shoulder, barAnchor, upperArmLen, forearmLen, 1);

    const startHip = polar(polar(nearAnkle, shinAngleStart, shinLen), thighAngleStart, thighLen);
    const peakHip = polar(polar(nearAnkle, shinAnglePeak, shinLen), thighAnglePeak, thighLen);
    const startBar =
      archetype === 'hinge'
        ? { x: barAnchor.x, y: startHip.y + 54 }
        : polar(startHip, torsoAngleStart, torsoLen);
    const peakBar =
      archetype === 'hinge'
        ? { x: barAnchor.x, y: peakHip.y + 48 }
        : polar(peakHip, torsoAnglePeak, torsoLen);

    const hudVertex = archetype === 'hinge' ? hip : nearKnee;
    const hudA = archetype === 'hinge' ? shoulder : hip;
    const hudB = archetype === 'hinge' ? nearKnee : nearAnkle;
    const hudLabel = archetype === 'hinge' ? 'HIP' : 'KNEE';

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee,
        farAnkle,
        farToe,
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 6, y: arm.mid.y - 2 },
        farWrist: { x: arm.end.x + 4, y: arm.end.y },
      },
      angleHud: {
        vertex: hudVertex,
        a: hudA,
        b: hudB,
        label: hudLabel,
        degrees: angleDegBetween(hudVertex, hudA, hudB),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(startBar, peakBar, i / 11)),
      activePoint: barAnchor,
      forceVector: makeDirectionVector(
        { x: barAnchor.x + 36, y: barAnchor.y },
        startBar,
        peakBar,
      ),
      drawEquipmentFront: (ctx) => {
        if (archetype === 'lunge' || isDumbbell) {
          drawDumbbell(ctx, arm.end, 0.1);
        } else {
          drawEquipmentPlate(ctx, barAnchor.x, barAnchor.y, 19);
        }
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 4. LEG PRESS (45-deg compound quad/glute drive)
  // ---------------------------------------------------------------------------
  if (archetype === 'leg-press') {
    const hip: Vec2 = { x: 146, y: 204 };
    const shoulder = polar(hip, -138, torsoLen);
    const head = polar(shoulder, -122, 22);

    const railDir = -34;
    const footStart = { x: 256, y: 148 };
    const footPeak = { x: 298, y: 118 };
    const footCenter = lerpVec(footStart, footPeak, poseWeight);
    const nearAnkle: Vec2 = { x: footCenter.x - 10, y: footCenter.y + 8 };
    const nearToe: Vec2 = { x: footCenter.x + 12, y: footCenter.y - 16 };
    const legIk = solveTwoBoneIK(hip, nearAnkle, thighLen + 4, shinLen + 4, -1);
    const arm = solveTwoBoneIK(shoulder, { x: hip.x + 10, y: hip.y + 10 }, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee: legIk.mid,
        nearAnkle,
        nearToe,
        farKnee: { x: legIk.mid.x + 5, y: legIk.mid.y - 3 },
        farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y - 3 },
        farToe: { x: nearToe.x + 4, y: nearToe.y - 3 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 3, y: arm.mid.y - 2 },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: legIk.mid,
        a: hip,
        b: nearAnkle,
        label: 'KNEE',
        degrees: angleDegBetween(legIk.mid, hip, nearAnkle),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(footStart, footPeak, i / 11)),
      activePoint: footCenter,
      forceVector: makeDirectionVector(
        { x: footCenter.x + 28, y: footCenter.y - 20 },
        footStart,
        footPeak,
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(100, FLOOR_Y);
        ctx.lineTo(190, FLOOR_Y - 36);
        ctx.lineTo(356, 76);
        ctx.stroke();

        ctx.translate(footCenter.x, footCenter.y);
        ctx.rotate((railDir * Math.PI) / 180);
        ctx.fillStyle = '#475569';
        drawRoundedRect(ctx, -6, -34, 14, 68, 4);
        ctx.fill();
        ctx.restore();
      },
      drawEquipmentFront: (ctx) => {
        drawEquipmentPlate(ctx, footCenter.x + 26, footCenter.y - 14, 17);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 5. LEG EXTENSION & LEG CURL (Seated Knee Hinge)
  // ---------------------------------------------------------------------------
  if (archetype === 'leg-extension' || archetype === 'leg-curl') {
    const isExt = archetype === 'leg-extension';
    const hip: Vec2 = { x: 196, y: 174 };
    const shoulder: Vec2 = { x: 178, y: 106 + breathWave * 1.4 };
    const head: Vec2 = { x: 184, y: 82 + breathWave * 1.4 };
    const nearKnee: Vec2 = { x: 254, y: 174 };
    const angleStart = isExt ? 92 : 12;
    const anglePeak = isExt ? 4 : 114;
    const shinDeg = lerp(angleStart, anglePeak, poseWeight);
    const nearAnkle = polar(nearKnee, shinDeg, shinLen);
    const nearToe = polar(nearAnkle, shinDeg - 70, 22);
    const arm = solveTwoBoneIK(shoulder, { x: hip.x + 24, y: hip.y + 8 }, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 4, y: nearKnee.y + 2 },
        farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y + 2 },
        farToe: { x: nearToe.x + 4, y: nearToe.y + 2 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 4, y: arm.mid.y },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: nearKnee,
        a: hip,
        b: nearAnkle,
        label: 'KNEE',
        degrees: angleDegBetween(nearKnee, hip, nearAnkle),
      },
      trajectory: Array.from({ length: 14 }, (_, i) =>
        polar(nearKnee, lerp(angleStart, anglePeak, i / 13), shinLen),
      ),
      activePoint: nearAnkle,
      forceVector: makeDirectionVector(
        { x: nearAnkle.x + 18, y: nearAnkle.y },
        polar(nearKnee, angleStart, shinLen),
        polar(nearKnee, anglePeak, shinLen),
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(164, 96);
        ctx.lineTo(188, 184);
        ctx.lineTo(260, 184);
        ctx.moveTo(222, 184);
        ctx.lineTo(222, FLOOR_Y);
        ctx.stroke();
        ctx.restore();
      },
      drawEquipmentFront: (ctx) => {
        ctx.save();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(nearKnee.x, nearKnee.y + 10);
        ctx.lineTo(nearAnkle.x, nearAnkle.y);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nearAnkle.x, nearAnkle.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 6. HIP THRUST / GLUTE BRIDGE
  // ---------------------------------------------------------------------------
  if (archetype === 'hip-thrust') {
    const benchTop: Vec2 = { x: 158, y: 178 };
    const nearAnkle: Vec2 = { x: 318, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 342, y: FLOOR_Y - 4 };
    const hipStart: Vec2 = { x: 214, y: 234 };
    const hipPeak: Vec2 = { x: 226, y: 176 };
    const hip = lerpVec(hipStart, hipPeak, poseWeight);
    const shoulder = lerpVec({ x: 162, y: 174 }, { x: 158, y: 176 }, poseWeight);
    const head = { x: shoulder.x - 18, y: shoulder.y - 16 };
    const legIk = solveTwoBoneIK(hip, nearAnkle, thighLen, shinLen, -1);
    const arm = solveTwoBoneIK(shoulder, hip, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee: legIk.mid,
        nearAnkle,
        nearToe,
        farKnee: { x: legIk.mid.x + 4, y: legIk.mid.y - 3 },
        farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y - 2 },
        farToe: { x: nearToe.x + 4, y: nearToe.y - 2 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 4, y: arm.mid.y },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: hip,
        a: shoulder,
        b: legIk.mid,
        label: 'HIP',
        degrees: angleDegBetween(hip, shoulder, legIk.mid),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(hipStart, hipPeak, i / 11)),
      activePoint: hip,
      forceVector: makeDirectionVector({ x: hip.x, y: hip.y - 24 }, hipStart, hipPeak),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        ctx.fillStyle = '#334155';
        drawRoundedRect(ctx, 118, benchTop.y, 62, 16, 5);
        ctx.fill();
        ctx.fillRect(128, benchTop.y + 16, 12, FLOOR_Y - benchTop.y - 16);
        ctx.fillRect(160, benchTop.y + 16, 12, FLOOR_Y - benchTop.y - 16);
        ctx.restore();
      },
      drawEquipmentFront: (ctx) => {
        drawEquipmentPlate(ctx, hip.x + 4, hip.y - 6, 18);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 7. BENCH PRESS / INCLINE PRESS / CHEST FLY
  // ---------------------------------------------------------------------------
  if (
    archetype === 'bench-press' ||
    archetype === 'incline-press' ||
    archetype === 'chest-fly'
  ) {
    const isIncline = archetype === 'incline-press';
    const isFly = archetype === 'chest-fly';
    const hip: Vec2 = { x: 242, y: 194 };
    const backAngle = isIncline ? -144 : -178;
    const shoulder = polar(hip, backAngle, torsoLen);
    const head = polar(shoulder, backAngle - 4, 21);
    const nearKnee: Vec2 = { x: 294, y: 196 };
    const nearAnkle: Vec2 = { x: 304, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 326, y: FLOOR_Y - 4 };

    // Pressing vertically from chest/lower pecs
    const startWrist: Vec2 = isFly
      ? { x: shoulder.x - 18, y: shoulder.y - 12 }
      : { x: shoulder.x + 8, y: shoulder.y - 18 };
    const peakWrist: Vec2 = { x: shoulder.x + 4, y: shoulder.y - 76 };
    const wrist = lerpVec(startWrist, peakWrist, poseWeight);
    const arm = solveTwoBoneIK(shoulder, wrist, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 5, y: nearKnee.y + 2 },
        farAnkle: { x: nearAnkle.x + 5, y: nearAnkle.y + 2 },
        farToe: { x: nearToe.x + 5, y: nearToe.y + 2 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x - 4, y: arm.mid.y - 3 },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: arm.mid,
        a: shoulder,
        b: arm.end,
        label: 'ELBOW',
        degrees: angleDegBetween(arm.mid, shoulder, arm.end),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(startWrist, peakWrist, i / 11)),
      activePoint: arm.end,
      forceVector: makeDirectionVector(
        { x: arm.end.x + 30, y: arm.end.y },
        startWrist,
        peakWrist,
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shoulder.x - 16, shoulder.y + 10);
        ctx.lineTo(hip.x + 4, hip.y + 10);
        ctx.lineTo(hip.x + 44, hip.y + 10);
        ctx.stroke();

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(hip.x - 56, hip.y + 14);
        ctx.lineTo(hip.x - 56, FLOOR_Y);
        ctx.moveTo(hip.x + 30, hip.y + 14);
        ctx.lineTo(hip.x + 30, FLOOR_Y);
        ctx.stroke();
        ctx.restore();
      },
      drawEquipmentFront: (ctx) => {
        if (isFly || isDumbbell) {
          drawDumbbell(ctx, arm.end, 0);
        } else {
          drawEquipmentPlate(ctx, arm.end.x, arm.end.y, 17);
        }
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 8. DIP (Parallel bars lowering shoulders -> lockout)
  // ---------------------------------------------------------------------------
  if (archetype === 'dip') {
    const handAnchor: Vec2 = { x: 256, y: 162 };
    const shoulderStart: Vec2 = { x: 252, y: 92 };
    const shoulderPeak: Vec2 = { x: 264, y: 136 };
    const shoulder = lerpVec(shoulderStart, shoulderPeak, poseWeight);
    const head = { x: shoulder.x + 12, y: shoulder.y - 21 };
    const hip = polar(shoulder, 98, torsoLen - 4);
    const nearKnee = polar(hip, 92, thighLen - 4);
    const nearAnkle = polar(nearKnee, 148, shinLen - 6);
    const nearToe = { x: nearAnkle.x - 14, y: nearAnkle.y + 8 };
    // Elbows flex backward (-X, behind torso), never hyperextending forward
    const arm = solveTwoBoneIK(shoulder, handAnchor, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 4, y: nearKnee.y + 2 },
        farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y + 2 },
        farToe: { x: nearToe.x + 4, y: nearToe.y + 2 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 4, y: arm.mid.y },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: arm.mid,
        a: shoulder,
        b: arm.end,
        label: 'ELBOW',
        degrees: angleDegBetween(arm.mid, shoulder, arm.end),
      },
      trajectory: Array.from({ length: 12 }, (_, i) =>
        lerpVec(shoulderStart, shoulderPeak, i / 11),
      ),
      activePoint: shoulder,
      forceVector: makeDirectionVector(
        { x: shoulder.x - 34, y: shoulder.y },
        shoulderStart,
        shoulderPeak,
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(212, 164);
        ctx.lineTo(294, 164);
        ctx.moveTo(222, 164);
        ctx.lineTo(222, FLOOR_Y);
        ctx.moveTo(282, 164);
        ctx.lineTo(282, FLOOR_Y);
        ctx.stroke();
        ctx.restore();
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 9. PUSH-UP & PLANK
  // ---------------------------------------------------------------------------
  if (archetype === 'push-up' || archetype === 'plank') {
    const isPlank = archetype === 'plank';
    const nearToe: Vec2 = { x: 128, y: FLOOR_Y - 3 };
    const nearAnkle: Vec2 = { x: 132, y: FLOOR_Y - 14 };
    const startDeg = isPlank ? -12 : -24;
    const peakDeg = isPlank ? -12 : -11;
    const bodyAngle = lerp(startDeg, peakDeg, poseWeight);
    const nearKnee = polar(nearAnkle, bodyAngle, shinLen);
    const hip = polar(nearKnee, bodyAngle, thighLen);
    const shoulder = polar(hip, bodyAngle + (isPlank ? 0 : breathWave * 0.4), torsoLen);
    const head = polar(shoulder, bodyAngle - 6, 20);
    const handPos: Vec2 = isPlank
      ? { x: shoulder.x + 14, y: FLOOR_Y - 4 }
      : { x: 286, y: FLOOR_Y - 5 };

    const arm = isPlank
      ? {
          mid: { x: shoulder.x + 2, y: FLOOR_Y - 5 },
          end: { x: shoulder.x + 34, y: FLOOR_Y - 5 },
        }
      : solveTwoBoneIK(shoulder, handPos, upperArmLen, forearmLen, 1);

    const startShoulder = polar(
      polar(polar(nearAnkle, startDeg, shinLen), startDeg, thighLen),
      startDeg,
      torsoLen,
    );
    const peakShoulder = polar(
      polar(polar(nearAnkle, peakDeg, shinLen), peakDeg, thighLen),
      peakDeg,
      torsoLen,
    );

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 3, y: nearKnee.y - 3 },
        farAnkle: { x: nearAnkle.x + 3, y: nearAnkle.y - 3 },
        farToe: { x: nearToe.x + 3, y: nearToe.y - 3 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 3, y: arm.mid.y - 2 },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: isPlank ? hip : arm.mid,
        a: shoulder,
        b: isPlank ? nearKnee : arm.end,
        label: isPlank ? 'PLANK' : 'ELBOW',
        degrees: angleDegBetween(
          isPlank ? hip : arm.mid,
          shoulder,
          isPlank ? nearKnee : arm.end,
        ),
      },
      trajectory: isPlank
        ? [shoulder]
        : Array.from({ length: 12 }, (_, i) => lerpVec(startShoulder, peakShoulder, i / 11)),
      activePoint: shoulder,
      forceVector: isPlank
        ? undefined
        : makeDirectionVector(
            { x: shoulder.x + 32, y: shoulder.y - 8 },
            startShoulder,
            peakShoulder,
          ),
    };
  }

  // ---------------------------------------------------------------------------
  // 10. LAT PULLDOWN / PULL-UP
  // ---------------------------------------------------------------------------
  if (archetype === 'pulldown') {
    const hip: Vec2 = { x: 222, y: 196 };
    const shoulder: Vec2 = { x: 214, y: 126 + breathWave * 1.4 };
    const head: Vec2 = { x: 220, y: 102 + breathWave * 1.4 };
    const nearKnee: Vec2 = { x: 268, y: 196 };
    const nearAnkle: Vec2 = { x: 274, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 294, y: FLOOR_Y - 4 };

    const handleStart: Vec2 = { x: 228, y: 54 };
    const handlePeak: Vec2 = { x: 234, y: 118 };
    const handle = lerpVec(handleStart, handlePeak, poseWeight);
    const arm = solveTwoBoneIK(shoulder, handle, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 4, y: nearKnee.y + 2 },
        farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y + 2 },
        farToe: { x: nearToe.x + 4, y: nearToe.y + 2 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 5, y: arm.mid.y - 2 },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: arm.mid,
        a: shoulder,
        b: arm.end,
        label: 'ELBOW',
        degrees: angleDegBetween(arm.mid, shoulder, arm.end),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(handleStart, handlePeak, i / 11)),
      activePoint: arm.end,
      forceVector: makeDirectionVector(
        { x: arm.end.x + 30, y: arm.end.y },
        handleStart,
        handlePeak,
      ),
      drawEquipmentBack: (ctx) => {
        ctx.save();
        // Overhead cable & lat frame
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(298, FLOOR_Y);
        ctx.lineTo(298, 28);
        ctx.lineTo(228, 28);
        ctx.moveTo(200, 204);
        ctx.lineTo(246, 204);
        ctx.moveTo(222, 204);
        ctx.lineTo(222, FLOOR_Y);
        ctx.stroke();

        // Cable wire
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(230, 28);
        ctx.lineTo(arm.end.x, arm.end.y);
        ctx.stroke();
        ctx.restore();
      },
      drawEquipmentFront: (ctx) => {
        ctx.save();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(arm.end.x - 16, arm.end.y - 2);
        ctx.lineTo(arm.end.x + 16, arm.end.y + 2);
        ctx.stroke();
        ctx.restore();
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 11. ROW (Bent-Over / Cable Row)
  // ---------------------------------------------------------------------------
  if (archetype === 'row') {
    const nearAnkle: Vec2 = { x: 196, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 222, y: FLOOR_Y - 4 };
    const nearKnee = polar(nearAnkle, -78, shinLen);
    const hip = polar(nearKnee, -116, thighLen);
    const shoulder = polar(hip, -28 + breathWave * 0.4, torsoLen);
    const head = polar(shoulder, -20, 21);

    const pullStart: Vec2 = { x: shoulder.x + 4, y: shoulder.y + 68 };
    const pullPeak: Vec2 = { x: hip.x + 28, y: hip.y + 18 };
    const wrist = lerpVec(pullStart, pullPeak, poseWeight);
    // Elbows pull back toward lats/hips (-X)
    const arm = solveTwoBoneIK(shoulder, wrist, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 6, y: nearKnee.y + 2 },
        farAnkle: { x: nearAnkle.x + 6, y: nearAnkle.y + 2 },
        farToe: { x: nearToe.x + 6, y: nearToe.y + 2 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x + 5, y: arm.mid.y - 2 },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: arm.mid,
        a: shoulder,
        b: arm.end,
        label: 'ELBOW',
        degrees: angleDegBetween(arm.mid, shoulder, arm.end),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(pullStart, pullPeak, i / 11)),
      activePoint: arm.end,
      forceVector: makeDirectionVector(
        { x: arm.end.x + 28, y: arm.end.y },
        pullStart,
        pullPeak,
      ),
      drawEquipmentFront: (ctx) => {
        if (isDumbbell) {
          drawDumbbell(ctx, arm.end, 0.2);
        } else {
          drawEquipmentPlate(ctx, arm.end.x, arm.end.y, 17);
        }
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 12. OVERHEAD PRESS & LATERAL RAISE
  // ---------------------------------------------------------------------------
  if (archetype === 'overhead-press' || archetype === 'lateral-raise') {
    const isLat = archetype === 'lateral-raise';
    const nearAnkle: Vec2 = { x: 232, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 256, y: FLOOR_Y - 4 };
    const nearKnee: Vec2 = { x: 234, y: nearAnkle.y - shinLen };
    const hip: Vec2 = { x: 232, y: nearKnee.y - thighLen };
    const shoulder: Vec2 = { x: 234, y: hip.y - torsoLen + breathWave * 1.4 };
    const head: Vec2 = { x: 236, y: shoulder.y - 22 };

    const startWrist: Vec2 = isLat
      ? { x: hip.x + 12, y: hip.y + 16 }
      : { x: shoulder.x + 8, y: shoulder.y - 12 };
    const peakWrist: Vec2 = isLat
      ? { x: shoulder.x + 74, y: shoulder.y - 6 }
      : { x: shoulder.x + 2, y: shoulder.y - 78 };

    const wrist = lerpVec(startWrist, peakWrist, poseWeight);
    const arm = solveTwoBoneIK(shoulder, wrist, upperArmLen, forearmLen, 1);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 6, y: nearKnee.y + 1 },
        farAnkle: { x: nearAnkle.x + 6, y: nearAnkle.y + 1 },
        farToe: { x: nearToe.x + 6, y: nearToe.y + 1 },
        nearElbow: arm.mid,
        nearWrist: arm.end,
        farElbow: { x: arm.mid.x - 4, y: arm.mid.y },
        farWrist: arm.end,
      },
      angleHud: {
        vertex: shoulder,
        a: hip,
        b: arm.end,
        label: 'SHOULDER',
        degrees: angleDegBetween(shoulder, hip, arm.end),
      },
      trajectory: Array.from({ length: 12 }, (_, i) => lerpVec(startWrist, peakWrist, i / 11)),
      activePoint: arm.end,
      forceVector: makeDirectionVector(
        { x: arm.end.x + 28, y: arm.end.y },
        startWrist,
        peakWrist,
      ),
      drawEquipmentFront: (ctx) => {
        if (isLat || isDumbbell) {
          drawDumbbell(ctx, arm.end, isLat ? 0.25 : 0);
        } else {
          drawEquipmentPlate(ctx, arm.end.x, arm.end.y, 16);
        }
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 13. TRICEP PUSHDOWN & OVERHEAD EXTENSION & BICEP CURL
  // ---------------------------------------------------------------------------
  if (
    archetype === 'bicep-curl' ||
    archetype === 'tricep-pushdown' ||
    archetype === 'tricep-extension'
  ) {
    const isPushdown = archetype === 'tricep-pushdown';
    const isTriExt = archetype === 'tricep-extension';
    const nearAnkle: Vec2 = { x: 224, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 248, y: FLOOR_Y - 4 };
    const nearKnee: Vec2 = { x: 226, y: nearAnkle.y - shinLen };
    const hip: Vec2 = { x: 224, y: nearKnee.y - thighLen };
    const shoulder: Vec2 = { x: 228, y: hip.y - torsoLen + breathWave * 1.4 };
    const head: Vec2 = { x: 232, y: shoulder.y - 22 };

    const nearElbow: Vec2 = isTriExt
      ? { x: shoulder.x + 6, y: shoulder.y - 38 }
      : { x: shoulder.x + 8, y: shoulder.y + 42 };

    const startAngle = isPushdown ? -38 : isTriExt ? 148 : 74;
    const peakAngle = isPushdown ? 78 : isTriExt ? 274 : -54;
    const forearmAngle = lerp(startAngle, peakAngle, poseWeight);
    const nearWrist = polar(nearElbow, forearmAngle, forearmLen);

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 6, y: nearKnee.y + 1 },
        farAnkle: { x: nearAnkle.x + 6, y: nearAnkle.y + 1 },
        farToe: { x: nearToe.x + 6, y: nearToe.y + 1 },
        nearElbow,
        nearWrist,
        farElbow: { x: nearElbow.x + 4, y: nearElbow.y - 2 },
        farWrist: { x: nearWrist.x + 4, y: nearWrist.y - 2 },
      },
      angleHud: {
        vertex: nearElbow,
        a: shoulder,
        b: nearWrist,
        label: 'ELBOW',
        degrees: angleDegBetween(nearElbow, shoulder, nearWrist),
      },
      trajectory: Array.from({ length: 14 }, (_, i) =>
        polar(nearElbow, lerp(startAngle, peakAngle, i / 13), forearmLen),
      ),
      activePoint: nearWrist,
      forceVector: makeDirectionVector(
        { x: nearWrist.x + 26, y: nearWrist.y },
        polar(nearElbow, startAngle, forearmLen),
        polar(nearElbow, peakAngle, forearmLen),
      ),
      drawEquipmentBack: isPushdown
        ? (ctx) => {
            ctx.save();
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(318, FLOOR_Y);
            ctx.lineTo(318, 32);
            ctx.lineTo(276, 32);
            ctx.stroke();

            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(278, 32);
            ctx.lineTo(nearWrist.x, nearWrist.y);
            ctx.stroke();
            ctx.restore();
          }
        : undefined,
      drawEquipmentFront: !isPushdown
        ? (ctx) => {
            drawDumbbell(ctx, nearWrist, (forearmAngle * Math.PI) / 180 + Math.PI / 2);
          }
        : undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // 14. WRIST CURL & AB CRUNCH
  // ---------------------------------------------------------------------------
  if (archetype === 'wrist-curl') {
    const hip: Vec2 = { x: 184, y: 184 };
    const shoulder: Vec2 = { x: 204, y: 122 };
    const head: Vec2 = { x: 212, y: 98 };
    const nearKnee: Vec2 = { x: 248, y: 186 };
    const nearAnkle: Vec2 = { x: 256, y: FLOOR_Y - 12 };
    const nearToe: Vec2 = { x: 278, y: FLOOR_Y - 4 };
    const nearElbow: Vec2 = { x: 242, y: 170 };
    const nearWrist: Vec2 = { x: 280, y: 172 - poseWeight * 16 };

    return {
      skeleton: {
        hip,
        shoulder,
        head,
        nearKnee,
        nearAnkle,
        nearToe,
        farKnee: { x: nearKnee.x + 5, y: nearKnee.y + 2 },
        farAnkle: { x: nearAnkle.x + 5, y: nearAnkle.y + 2 },
        farToe: { x: nearToe.x + 5, y: nearToe.y + 2 },
        nearElbow,
        nearWrist,
        farElbow: nearElbow,
        farWrist: nearWrist,
      },
      angleHud: {
        vertex: nearElbow,
        a: shoulder,
        b: nearWrist,
        label: 'WRIST',
        degrees: angleDegBetween(nearElbow, shoulder, nearWrist),
      },
      trajectory: Array.from({ length: 10 }, (_, i) => ({
        x: 280,
        y: 172 - (i / 9) * 16,
      })),
      activePoint: nearWrist,
      forceVector: makeDirectionVector(
        { x: nearWrist.x + 26, y: nearWrist.y },
        { x: 280, y: 172 },
        { x: 280, y: 156 },
      ),
      drawEquipmentFront: (ctx) => {
        drawDumbbell(ctx, nearWrist, -poseWeight * 0.45);
      },
    };
  }

  // Default fallback: CRUNCH
  const hip: Vec2 = { x: 230, y: FLOOR_Y - 14 };
  const nearKnee: Vec2 = { x: 282, y: FLOOR_Y - 46 };
  const nearAnkle: Vec2 = { x: 318, y: FLOOR_Y - 12 };
  const nearToe: Vec2 = { x: 340, y: FLOOR_Y - 4 };
  const crunchDeg = lerp(-174, -124, poseWeight);
  const shoulder = polar(hip, crunchDeg, torsoLen - 4);
  const head = polar(shoulder, crunchDeg + 18, 20);
  const arm = solveTwoBoneIK(shoulder, { x: head.x + 8, y: head.y + 6 }, upperArmLen * 0.85, forearmLen * 0.85, -1);

  return {
    skeleton: {
      hip,
      shoulder,
      head,
      nearKnee,
      nearAnkle,
      nearToe,
      farKnee: { x: nearKnee.x + 4, y: nearKnee.y + 2 },
      farAnkle: { x: nearAnkle.x + 4, y: nearAnkle.y + 2 },
      farToe: { x: nearToe.x + 4, y: nearToe.y + 2 },
      nearElbow: arm.mid,
      nearWrist: arm.end,
      farElbow: arm.mid,
      farWrist: arm.end,
    },
    angleHud: {
      vertex: hip,
      a: shoulder,
      b: nearKnee,
      label: 'TRUNK',
      degrees: angleDegBetween(hip, shoulder, nearKnee),
    },
    trajectory: Array.from({ length: 12 }, (_, i) =>
      polar(hip, lerp(-174, -124, i / 11), torsoLen - 4),
    ),
    activePoint: shoulder,
    forceVector: makeDirectionVector(
      { x: shoulder.x, y: shoulder.y - 24 },
      polar(hip, -174, torsoLen - 4),
      polar(hip, -124, torsoLen - 4),
    ),
  };
}

function drawCapsule(
  ctx: CanvasRenderingContext2D,
  a: Vec2,
  b: Vec2,
  widthA: number,
  widthB: number,
  fill: string | CanvasGradient,
  stroke?: string,
) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const nx = -dy / len;
  const ny = dx / len;
  const ra = widthA * 0.5;
  const rb = widthB * 0.5;
  const ang = Math.atan2(dy, dx);

  ctx.beginPath();
  ctx.moveTo(a.x + nx * ra, a.y + ny * ra);
  ctx.lineTo(b.x + nx * rb, b.y + ny * rb);
  ctx.arc(b.x, b.y, rb, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.lineTo(a.x - nx * ra, a.y - ny * ra);
  ctx.arc(a.x, a.y, ra, ang - Math.PI / 2, ang + Math.PI / 2, true);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
}

function drawMuscleHeatGlow(
  ctx: CanvasRenderingContext2D,
  skeleton: AthleteSkeleton,
  muscle: MuscleGroup,
  colorHex: string,
  intensity: number,
) {
  if (intensity <= 0.05) return;
  const points: Vec2[] = [];

  switch (muscle) {
    case 'Calves':
      points.push(lerpVec(skeleton.nearKnee, skeleton.nearAnkle, 0.36));
      break;
    case 'Quads':
      points.push(lerpVec(skeleton.hip, skeleton.nearKnee, 0.52));
      break;
    case 'Hamstrings':
      points.push(lerpVec(skeleton.hip, skeleton.nearKnee, 0.48));
      break;
    case 'Glutes':
      points.push(skeleton.hip);
      break;
    case 'Chest':
      points.push(lerpVec(skeleton.shoulder, skeleton.hip, 0.28));
      break;
    case 'Back':
      points.push(lerpVec(skeleton.shoulder, skeleton.hip, 0.35));
      break;
    case 'Shoulders':
      points.push(skeleton.shoulder);
      break;
    case 'Biceps':
    case 'Triceps':
      points.push(lerpVec(skeleton.shoulder, skeleton.nearElbow, 0.52));
      break;
    case 'Forearms & Grip':
      points.push(lerpVec(skeleton.nearElbow, skeleton.nearWrist, 0.45));
      break;
    case 'Core':
      points.push(lerpVec(skeleton.shoulder, skeleton.hip, 0.65));
      break;
    case 'Full Body':
      points.push(
        lerpVec(skeleton.shoulder, skeleton.hip, 0.45),
        lerpVec(skeleton.hip, skeleton.nearKnee, 0.5),
      );
      break;
    default:
      points.push(lerpVec(skeleton.shoulder, skeleton.hip, 0.4));
  }

  for (const pt of points) {
    const grad = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, 24);
    grad.addColorStop(0, `${colorHex}${Math.round(intensity * 210).toString(16).padStart(2, '0')}`);
    grad.addColorStop(0.55, `${colorHex}${Math.round(intensity * 90).toString(16).padStart(2, '0')}`);
    grad.addColorStop(1, `${colorHex}00`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 24, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderAthleteSkeleton(
  ctx: CanvasRenderingContext2D,
  s: AthleteSkeleton,
  gender: GuideGender,
  alpha: number,
  isGhost: boolean,
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  const isFemale = gender === 'female';
  const skin = isGhost ? 'rgba(148, 163, 184, 0.35)' : '#d99b76';
  const skinFar = isGhost ? 'rgba(100, 116, 139, 0.25)' : '#b47855';
  const jersey = isGhost
    ? 'rgba(56, 189, 248, 0.28)'
    : isFemale
      ? '#0ea5e9'
      : '#0284c7';
  const shorts = isGhost
    ? 'rgba(30, 41, 59, 0.35)'
    : '#1e293b';
  const shoe = isGhost ? 'rgba(203, 213, 225, 0.28)' : '#e2e8f0';
  const outline = isGhost ? undefined : 'rgba(15, 23, 42, 0.65)';

  // Far limbs first (subtle depth darkening)
  drawCapsule(ctx, s.hip, s.farKnee, 18, 14, skinFar, outline);
  drawCapsule(ctx, s.farKnee, s.farAnkle, 13, 8, skinFar, outline);
  drawCapsule(ctx, s.farAnkle, s.farToe, 9, 7, shoe, outline);
  drawCapsule(ctx, s.shoulder, s.farElbow, 12, 9, skinFar, outline);
  drawCapsule(ctx, s.farElbow, s.farWrist, 9, 7, skinFar, outline);

  // Pelvis / Shorts + Torso / Athletic Jersey
  drawCapsule(ctx, s.hip, lerpVec(s.hip, s.nearKnee, 0.45), 22, 18, shorts, outline);
  drawCapsule(
    ctx,
    s.shoulder,
    s.hip,
    isFemale ? 22 : 26,
    isFemale ? 18 : 20,
    jersey,
    outline,
  );

  // Head
  ctx.beginPath();
  ctx.arc(s.head.x, s.head.y, 12.5, 0, Math.PI * 2);
  ctx.fillStyle = skin;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  if (!isGhost) {
    // Hair cap for realistic silhouette
    ctx.beginPath();
    ctx.arc(s.head.x - 1, s.head.y - 2, 12.5, Math.PI * 0.9, Math.PI * 2.02);
    ctx.fillStyle = '#33241d';
    ctx.fill();
  }

  // Near leg (thigh, calf, sneaker)
  drawCapsule(ctx, s.hip, s.nearKnee, isFemale ? 20 : 21, 14.5, skin, outline);
  drawCapsule(ctx, s.nearKnee, s.nearAnkle, 14.5, 8.5, skin, outline);
  drawCapsule(ctx, s.nearAnkle, s.nearToe, 10, 7.5, shoe, outline);

  // Near arm
  drawCapsule(
    ctx,
    s.shoulder,
    s.nearElbow,
    isFemale ? 12 : 14,
    isFemale ? 9.5 : 10.5,
    skin,
    outline,
  );
  drawCapsule(ctx, s.nearElbow, s.nearWrist, 10, 7.5, skin, outline);

  if (!isGhost) {
    // Subtle joint pins for motion-capture feel
    for (const jt of [s.shoulder, s.nearElbow, s.hip, s.nearKnee, s.nearAnkle]) {
      ctx.beginPath();
      ctx.arc(jt.x, jt.y, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.65)';
      ctx.fill();
    }
  }

  ctx.restore();
}

export function BiomechanicalVideoCanvas({
  exercise,
  gender,
  poseWeight,
  cycleProgress,
  phaseKind,
  phaseTitle,
  paused,
}: BiomechanicalVideoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const archetype = classifyBiomechanics(exercise);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderFrame = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Fit 480x300 virtual studio inside element bounds with contain scaling
      const scale = Math.min(rect.width / VIRTUAL_W, rect.height / VIRTUAL_H);
      const offsetX = (rect.width - VIRTUAL_W * scale) * 0.5;
      const offsetY = (rect.height - VIRTUAL_H * scale) * 0.5;

      // Studio radial backdrop fills full canvas
      const bgGrad = ctx.createRadialGradient(
        rect.width * 0.5,
        rect.height * 0.42,
        16,
        rect.width * 0.5,
        rect.height * 0.5,
        Math.max(rect.width, rect.height) * 0.72,
      );
      bgGrad.addColorStop(0, '#162238');
      bgGrad.addColorStop(0.6, '#0c1322');
      bgGrad.addColorStop(1, '#060a12');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      // Perspective studio floor grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx <= VIRTUAL_W - 40; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 24);
        ctx.lineTo(gx, FLOOR_Y);
        ctx.stroke();
      }
      for (let gy = 48; gy < FLOOR_Y; gy += 42) {
        ctx.beginPath();
        ctx.moveTo(32, gy);
        ctx.lineTo(VIRTUAL_W - 32, gy);
        ctx.stroke();
      }

      // Floor plane + contact reflection line
      const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, VIRTUAL_H);
      floorGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      floorGrad.addColorStop(0.12, 'rgba(15, 23, 42, 0.9)');
      floorGrad.addColorStop(1, 'rgba(6, 10, 18, 0.95)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, FLOOR_Y, VIRTUAL_W, VIRTUAL_H - FLOOR_Y);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(28, FLOOR_Y);
      ctx.lineTo(VIRTUAL_W - 28, FLOOR_Y);
      ctx.stroke();

      const breathWave = Math.sin(cycleProgress * Math.PI * 2);
      const rig = buildRigFrame(
        archetype,
        poseWeight,
        breathWave,
        gender,
        phaseKind,
        phaseTitle,
        exercise.equipment,
      );

      // Motion-capture trailing ghost frames on dynamic movement phases (2 and 4)
      if (phaseKind === 'to-peak' || phaseKind === 'to-start') {
        const dir = phaseKind === 'to-peak' ? -1 : 1;
        for (const offset of [0.22, 0.11]) {
          const ghostWeight = clamp(poseWeight + dir * offset, 0, 1);
          if (Math.abs(ghostWeight - poseWeight) > 0.03) {
            const ghostRig = buildRigFrame(
              archetype,
              ghostWeight,
              breathWave,
              gender,
              phaseKind,
              phaseTitle,
              exercise.equipment,
            );
            renderAthleteSkeleton(
              ctx,
              ghostRig.skeleton,
              gender,
              offset > 0.15 ? 0.2 : 0.35,
              true,
            );
          }
        }
      }

      // Trajectory ROM path
      if (rig.trajectory.length >= 2) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        rig.trajectory.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        // Start & Peak endpoint markers
        const p0 = rig.trajectory[0];
        const p1 = rig.trajectory[rig.trajectory.length - 1];
        for (const endPt of [p0, p1]) {
          ctx.beginPath();
          ctx.arc(endPt.x, endPt.y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = endPt === p1 ? '#f97316' : '#38bdf8';
          ctx.fill();
        }
        ctx.restore();
      }

      // Equipment behind athlete
      rig.drawEquipmentBack?.(ctx);

      // Ground contact shadow under athlete
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
      ctx.beginPath();
      ctx.ellipse(
        rig.skeleton.hip.x + 12,
        FLOOR_Y + 3,
        62,
        8,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();

      // Main athlete silhouette
      renderAthleteSkeleton(ctx, rig.skeleton, gender, 1, false);

      // Dynamic active muscle tension heat-glow
      const tension =
        phaseKind === 'hold-peak'
          ? 0.96
          : phaseKind === 'hold-start' || phaseKind === 'reset-start'
            ? 0.28
            : 0.38 + poseWeight * 0.56;
      drawMuscleHeatGlow(ctx, rig.skeleton, exercise.primaryMuscle, '#f97316', tension);
      for (const sec of exercise.secondaryMuscles.slice(0, 2)) {
        drawMuscleHeatGlow(ctx, rig.skeleton, sec, '#38bdf8', tension * 0.52);
      }

      // Equipment in front of athlete (plates / dumbbells / roller pads)
      rig.drawEquipmentFront?.(ctx);

      // Joint protractor arc & degree readout
      const { vertex, a, b, label, degrees } = rig.angleHud;
      const angA = Math.atan2(a.y - vertex.y, a.x - vertex.x);
      const angB = Math.atan2(b.y - vertex.y, b.x - vertex.x);
      let diff = angB - angA;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      ctx.save();
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
      ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vertex.x, vertex.y);
      ctx.arc(vertex.x, vertex.y, 22, angA, angA + diff, diff < 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(vertex.x, vertex.y, 22, angA, angA + diff, diff < 0);
      ctx.stroke();

      // Angle badge offset safely outward
      const badgeX = clamp(vertex.x + 26, 20, VIRTUAL_W - 86);
      const badgeY = clamp(vertex.y - 22, 16, FLOOR_Y - 26);
      ctx.fillStyle = 'rgba(9, 14, 24, 0.86)';
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, badgeX, badgeY, 68, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.font = '700 10px Inter, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${label} ${degrees}°`, badgeX + 7, badgeY + 10.5);
      ctx.restore();

      // Concentric / Eccentric Force Arrow
      if (rig.forceVector) {
        const { from, to, label: fLabel, color } = rig.forceVector;
        const fx = from.x;
        const fy = from.y;
        const tx = to.x;
        const ty = to.y;
        const ang = Math.atan2(ty - fy, tx - fx);

        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - Math.cos(ang - 0.55) * 9, ty - Math.sin(ang - 0.55) * 9);
        ctx.lineTo(tx - Math.cos(ang + 0.55) * 9, ty - Math.sin(ang + 0.55) * 9);
        ctx.closePath();
        ctx.fill();

        ctx.font = '800 9.5px Inter, sans-serif';
        ctx.fillText(fLabel, clamp(tx + 6, 12, VIRTUAL_W - 56), clamp(ty, 14, FLOOR_Y - 8));
        ctx.restore();
      }

      // Isometric Peak Hold pulse ring around active point
      if (phaseKind === 'hold-peak') {
        ctx.save();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rig.activePoint.x, rig.activePoint.y, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Unobtrusive top-left & bottom-right studio telemetry badges (never blocking center)
      ctx.save();
      ctx.fillStyle = 'rgba(9, 14, 24, 0.78)';
      ctx.strokeStyle = paused
        ? 'rgba(249, 115, 22, 0.45)'
        : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, 12, 12, 152, 22, 8);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(23, 23, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = paused ? '#f97316' : '#22c55e';
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 10px Inter, sans-serif';
      ctx.textBaseline = 'middle';
      const statusText = paused ? 'PAUSED · INSPECT POSE' : 'LIVE · BIOMECHANICS';
      ctx.fillText(statusText, 32, 23.5);

      // Tension % meter pill in top-right
      const tensionPct = Math.round(tension * 100);
      drawRoundedRect(ctx, VIRTUAL_W - 108, 12, 96, 22, 8);
      ctx.fillStyle = 'rgba(9, 14, 24, 0.78)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
      ctx.stroke();
      ctx.fillStyle = '#fdba74';
      ctx.fillText(`LOAD ${tensionPct}%`, VIRTUAL_W - 96, 23.5);

      // Subtle phase indicator bottom-right inside floor strip
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.font = '600 9.5px Inter, sans-serif';
      ctx.fillText(phaseTitle.toUpperCase(), 14, FLOOR_Y + 21);
      ctx.restore();

      ctx.restore();
    };

    renderFrame();

    const ro = new ResizeObserver(() => renderFrame());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [
    archetype,
    cycleProgress,
    exercise.equipment,
    exercise.primaryMuscle,
    exercise.secondaryMuscles,
    gender,
    paused,
    phaseKind,
    phaseTitle,
    poseWeight,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="rep-biomech-canvas"
      aria-label={`${exercise.name} biomechanical workout video: ${phaseTitle}`}
    />
  );
}
