// Free-tier flat start/peak illustration pairs from RepDB (repdb.co).
import { assetUrl } from '../utils/urls';

export interface RepFramePair {
  start: string;
  peak?: string;
}

export const REPDB_FRAMES: Record<string, RepFramePair> = {
  "lat-pulldown": {
    "start": "/images/repdb/lat-pulldown-start.webp",
    "peak": "/images/repdb/lat-pulldown-peak.webp"
  },
  "neutral-grip-lat-pulldown": {
    "start": "/images/repdb/close-grip-lat-pulldown-start.webp",
    "peak": "/images/repdb/close-grip-lat-pulldown-peak.webp"
  },
  "underhand-lat-pulldown": {
    "start": "/images/repdb/lat-pulldown-start.webp",
    "peak": "/images/repdb/lat-pulldown-peak.webp"
  },
  "close-grip-lat-pulldown": {
    "start": "/images/repdb/close-grip-lat-pulldown-start.webp",
    "peak": "/images/repdb/close-grip-lat-pulldown-peak.webp"
  },
  "single-arm-lat-pulldown": {
    "start": "/images/repdb/one-arm-lat-pulldown-start.webp",
    "peak": "/images/repdb/one-arm-lat-pulldown-peak.webp"
  },
  "assisted-pull-up": {
    "start": "/images/repdb/pull-up-start.webp",
    "peak": "/images/repdb/pull-up-peak.webp"
  },
  "pull-up": {
    "start": "/images/repdb/pull-up-start.webp",
    "peak": "/images/repdb/pull-up-peak.webp"
  },
  "neutral-grip-pull-up": {
    "start": "/images/repdb/neutral-grip-pull-ups-start.webp",
    "peak": "/images/repdb/neutral-grip-pull-ups-peak.webp"
  },
  "seated-cable-row": {
    "start": "/images/repdb/seated-cable-row-start.webp",
    "peak": "/images/repdb/seated-cable-row-peak.webp"
  },
  "wide-grip-seated-row": {
    "start": "/images/repdb/wide-grip-seated-cable-row-start.webp",
    "peak": "/images/repdb/wide-grip-seated-cable-row-peak.webp"
  },
  "single-arm-cable-row": {
    "start": "/images/repdb/single-arm-db-row-start.webp",
    "peak": "/images/repdb/single-arm-db-row-peak.webp"
  },
  "chest-supported-row-machine": {
    "start": "/images/repdb/chest-supported-machine-row-start.webp",
    "peak": "/images/repdb/chest-supported-machine-row-peak.webp"
  },
  "kneeling-cable-row": {
    "start": "/images/repdb/kneeling-cable-row-start.webp",
    "peak": "/images/repdb/kneeling-cable-row-peak.webp"
  },
  "single-arm-dumbbell-row": {
    "start": "/images/repdb/one-arm-kettlebell-row-start.webp",
    "peak": "/images/repdb/one-arm-kettlebell-row-peak.webp"
  },
  "chest-supported-db-row": {
    "start": "/images/repdb/chest-supported-db-row-start.webp",
    "peak": "/images/repdb/chest-supported-db-row-peak.webp"
  },
  "barbell-bent-over-row": {
    "start": "/images/repdb/barbell-row-start.webp",
    "peak": "/images/repdb/barbell-row-peak.webp"
  },
  "landmine-t-bar-row": {
    "start": "/images/repdb/t-bar-row-start.webp",
    "peak": "/images/repdb/t-bar-row-peak.webp"
  },
  "chest-supported-t-bar-row": {
    "start": "/images/repdb/chest-supported-machine-row-start.webp",
    "peak": "/images/repdb/chest-supported-machine-row-peak.webp"
  },
  "kettlebell-row": {
    "start": "/images/repdb/double-kettlebell-row-start.webp",
    "peak": "/images/repdb/double-kettlebell-row-peak.webp"
  },
  "inverted-row": {
    "start": "/images/repdb/inverted-row-start.webp",
    "peak": "/images/repdb/inverted-row-peak.webp"
  },
  "straight-arm-cable-pulldown": {
    "start": "/images/repdb/straight-arm-pulldown-start.webp",
    "peak": "/images/repdb/straight-arm-pulldown-peak.webp"
  },
  "rope-straight-arm-pulldown": {
    "start": "/images/repdb/straight-arm-pulldown-start.webp",
    "peak": "/images/repdb/straight-arm-pulldown-peak.webp"
  },
  "dumbbell-pullover": {
    "start": "/images/repdb/db-pullover-start.webp",
    "peak": "/images/repdb/db-pullover-peak.webp"
  },
  "single-arm-straight-arm-pulldown": {
    "start": "/images/repdb/straight-arm-pulldown-start.webp",
    "peak": "/images/repdb/straight-arm-pulldown-peak.webp"
  },
  "conventional-deadlift": {
    "start": "/images/repdb/deadlift-start.webp",
    "peak": "/images/repdb/deadlift-peak.webp"
  },
  "rack-pull": {
    "start": "/images/repdb/rack-pull-start.webp",
    "peak": "/images/repdb/rack-pull-peak.webp"
  },
  "dumbbell-shrug": {
    "start": "/images/repdb/db-shrug-start.webp",
    "peak": "/images/repdb/db-shrug-peak.webp"
  },
  "barbell-shrug": {
    "start": "/images/repdb/shrug-start.webp",
    "peak": "/images/repdb/shrug-peak.webp"
  },
  "seated-dumbbell-curl": {
    "start": "/images/repdb/seated-dumbbell-curl-start.webp",
    "peak": "/images/repdb/seated-dumbbell-curl-peak.webp"
  },
  "incline-dumbbell-curl": {
    "start": "/images/repdb/incline-db-curl-start.webp",
    "peak": "/images/repdb/incline-db-curl-peak.webp"
  },
  "dumbbell-hammer-curl": {
    "start": "/images/repdb/hammer-curl-start.webp",
    "peak": "/images/repdb/hammer-curl-peak.webp"
  },
  "cross-body-hammer-curl": {
    "start": "/images/repdb/cross-body-hammer-curl-start.webp",
    "peak": "/images/repdb/cross-body-hammer-curl-peak.webp"
  },
  "concentration-curl": {
    "start": "/images/repdb/concentration-curl-start.webp",
    "peak": "/images/repdb/concentration-curl-peak.webp"
  },
  "zottman-curl": {
    "start": "/images/repdb/zottman-curl-start.webp",
    "peak": "/images/repdb/zottman-curl-peak.webp"
  },
  "spider-dumbbell-curl": {
    "start": "/images/repdb/spider-curl-start.webp",
    "peak": "/images/repdb/spider-curl-peak.webp"
  },
  "dumbbell-preacher-curl": {
    "start": "/images/repdb/db-preacher-curl-start.webp",
    "peak": "/images/repdb/db-preacher-curl-peak.webp"
  },
  "barbell-bicep-curl": {
    "start": "/images/repdb/barbell-curl-start.webp",
    "peak": "/images/repdb/barbell-curl-peak.webp"
  },
  "standing-ez-bar-curl": {
    "start": "/images/repdb/ez-bar-curl-start.webp",
    "peak": "/images/repdb/ez-bar-curl-peak.webp"
  },
  "close-grip-ez-bar-curl": {
    "start": "/images/repdb/close-grip-ez-bar-curl-start.webp",
    "peak": "/images/repdb/close-grip-ez-bar-curl-peak.webp"
  },
  "wide-grip-barbell-curl": {
    "start": "/images/repdb/close-grip-barbell-curl-start.webp",
    "peak": "/images/repdb/close-grip-barbell-curl-peak.webp"
  },
  "reverse-grip-barbell-curl": {
    "start": "/images/repdb/close-grip-barbell-curl-start.webp",
    "peak": "/images/repdb/close-grip-barbell-curl-peak.webp"
  },
  "barbell-drag-curl": {
    "start": "/images/repdb/barbell-curl-start.webp",
    "peak": "/images/repdb/barbell-curl-peak.webp"
  },
  "ez-bar-preacher-curl": {
    "start": "/images/repdb/ez-bar-curl-start.webp",
    "peak": "/images/repdb/ez-bar-curl-peak.webp"
  },
  "21s-barbell-curl": {
    "start": "/images/repdb/barbell-curl-start.webp",
    "peak": "/images/repdb/barbell-curl-peak.webp"
  },
  "cable-rope-curl": {
    "start": "/images/repdb/cable-curl-start.webp",
    "peak": "/images/repdb/cable-curl-peak.webp"
  },
  "ez-bar-cable-curl": {
    "start": "/images/repdb/ez-bar-curl-start.webp",
    "peak": "/images/repdb/ez-bar-curl-peak.webp"
  },
  "rope-hammer-cable-curl": {
    "start": "/images/repdb/cable-hammer-curl-start.webp",
    "peak": "/images/repdb/cable-hammer-curl-peak.webp"
  },
  "single-arm-cable-curl": {
    "start": "/images/repdb/single-arm-hammer-curl-start.webp",
    "peak": "/images/repdb/single-arm-hammer-curl-peak.webp"
  },
  "bayesian-cable-curl": {
    "start": "/images/repdb/cable-curl-start.webp",
    "peak": "/images/repdb/cable-curl-peak.webp"
  },
  "reverse-cable-curl": {
    "start": "/images/repdb/cable-curl-start.webp",
    "peak": "/images/repdb/cable-curl-peak.webp"
  },
  "preacher-curl-machine": {
    "start": "/images/repdb/machine-preacher-curl-start.webp",
    "peak": "/images/repdb/machine-preacher-curl-peak.webp"
  },
  "single-arm-machine-curl": {
    "start": "/images/repdb/single-arm-hammer-curl-start.webp",
    "peak": "/images/repdb/single-arm-hammer-curl-peak.webp"
  },
  "band-reverse-curl": {
    "start": "/images/repdb/reverse-curl-start.webp",
    "peak": "/images/repdb/reverse-curl-peak.webp"
  },
  "seated-chest-press-machine": {
    "start": "/images/repdb/chest-press-machine-start.webp",
    "peak": "/images/repdb/chest-press-machine-peak.webp"
  },
  "incline-chest-press-machine": {
    "start": "/images/repdb/chest-press-machine-start.webp",
    "peak": "/images/repdb/chest-press-machine-peak.webp"
  },
  "decline-chest-press-machine": {
    "start": "/images/repdb/chest-press-machine-start.webp",
    "peak": "/images/repdb/chest-press-machine-peak.webp"
  },
  "smith-machine-flat-press": {
    "start": "/images/repdb/smith-machine-bench-press-start.webp",
    "peak": "/images/repdb/smith-machine-bench-press-peak.webp"
  },
  "smith-machine-incline-press": {
    "start": "/images/repdb/smith-machine-incline-bench-press-start.webp",
    "peak": "/images/repdb/smith-machine-incline-bench-press-peak.webp"
  },
  "barbell-bench-press": {
    "start": "/images/repdb/bench-press-start.webp",
    "peak": "/images/repdb/bench-press-peak.webp"
  },
  "incline-barbell-bench-press": {
    "start": "/images/repdb/incline-bench-press-start.webp",
    "peak": "/images/repdb/incline-bench-press-peak.webp"
  },
  "decline-barbell-bench-press": {
    "start": "/images/repdb/decline-bench-press-start.webp",
    "peak": "/images/repdb/decline-bench-press-peak.webp"
  },
  "barbell-floor-press": {
    "start": "/images/repdb/floor-press-start.webp",
    "peak": "/images/repdb/floor-press-peak.webp"
  },
  "landmine-chest-press": {
    "start": "/images/repdb/chest-press-machine-start.webp",
    "peak": "/images/repdb/chest-press-machine-peak.webp"
  },
  "flat-dumbbell-bench-press": {
    "start": "/images/repdb/db-bench-press-start.webp",
    "peak": "/images/repdb/db-bench-press-peak.webp"
  },
  "incline-dumbbell-press": {
    "start": "/images/repdb/incline-db-press-start.webp",
    "peak": "/images/repdb/incline-db-press-peak.webp"
  },
  "flat-dumbbell-fly": {
    "start": "/images/repdb/db-fly-start.webp",
    "peak": "/images/repdb/db-fly-peak.webp"
  },
  "incline-dumbbell-fly": {
    "start": "/images/repdb/incline-dumbbell-fly-start.webp",
    "peak": "/images/repdb/incline-dumbbell-fly-peak.webp"
  },
  "dumbbell-floor-press": {
    "start": "/images/repdb/dumbbell-floor-press-start.webp",
    "peak": "/images/repdb/dumbbell-floor-press-peak.webp"
  },
  "single-arm-dumbbell-press": {
    "start": "/images/repdb/single-arm-dumbbell-bench-press-start.webp",
    "peak": "/images/repdb/single-arm-dumbbell-bench-press-peak.webp"
  },
  "standing-cable-chest-press": {
    "start": "/images/repdb/cable-chest-press-start.webp",
    "peak": "/images/repdb/cable-chest-press-peak.webp"
  },
  "incline-cable-fly": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "single-arm-cable-chest-press": {
    "start": "/images/repdb/cable-chest-press-start.webp",
    "peak": "/images/repdb/cable-chest-press-peak.webp"
  },
  "standard-push-up": {
    "start": "/images/repdb/push-up-start.webp",
    "peak": "/images/repdb/push-up-peak.webp"
  },
  "knee-push-up": {
    "start": "/images/repdb/push-up-start.webp",
    "peak": "/images/repdb/push-up-peak.webp"
  },
  "incline-push-up": {
    "start": "/images/repdb/incline-push-ups-start.webp",
    "peak": "/images/repdb/incline-push-ups-peak.webp"
  },
  "decline-push-up": {
    "start": "/images/repdb/decline-push-up-start.webp",
    "peak": "/images/repdb/decline-push-up-peak.webp"
  },
  "pause-push-up": {
    "start": "/images/repdb/push-up-start.webp",
    "peak": "/images/repdb/push-up-peak.webp"
  },
  "push-up-on-handles": {
    "start": "/images/repdb/push-up-start.webp",
    "peak": "/images/repdb/push-up-peak.webp"
  },
  "chest-dip": {
    "start": "/images/repdb/dips-start.webp",
    "peak": "/images/repdb/dips-peak.webp"
  },
  "assisted-chest-dip": {
    "start": "/images/repdb/assisted-dips-start.webp",
    "peak": "/images/repdb/assisted-dips-peak.webp"
  },
  "banded-push-up": {
    "start": "/images/repdb/banded-push-up-start.webp",
    "peak": "/images/repdb/banded-push-up-peak.webp"
  },
  "flutter-kicks": {
    "start": "/images/repdb/flutter-kicks-start.webp",
    "peak": "/images/repdb/flutter-kicks-peak.webp"
  },
  "scissor-kicks": {
    "start": "/images/repdb/scissor-kicks-start.webp",
    "peak": "/images/repdb/scissor-kicks-peak.webp"
  },
  "hanging-leg-raise": {
    "start": "/images/repdb/hanging-knee-raise-start.webp",
    "peak": "/images/repdb/hanging-knee-raise-peak.webp"
  },
  "toes-to-bar": {
    "start": "/images/repdb/toes-to-bar-start.webp",
    "peak": "/images/repdb/toes-to-bar-peak.webp"
  },
  "forearm-plank": {
    "start": "/images/repdb/plank-main.webp"
  },
  "high-plank": {
    "start": "/images/repdb/high-plank-main.webp"
  },
  "side-plank": {
    "start": "/images/repdb/side-plank-main.webp"
  },
  "bicycle-crunch": {
    "start": "/images/repdb/bicycle-crunch-start.webp",
    "peak": "/images/repdb/bicycle-crunch-peak.webp"
  },
  "russian-twist": {
    "start": "/images/repdb/russian-twist-start.webp",
    "peak": "/images/repdb/russian-twist-peak.webp"
  },
  "cable-crunch": {
    "start": "/images/repdb/cable-crunch-start.webp",
    "peak": "/images/repdb/cable-crunch-peak.webp"
  },
  "ab-wheel-rollout": {
    "start": "/images/repdb/ab-wheel-rollout-start.webp",
    "peak": "/images/repdb/ab-wheel-rollout-peak.webp"
  },
  "dead-bug": {
    "start": "/images/repdb/dead-bug-start.webp",
    "peak": "/images/repdb/dead-bug-peak.webp"
  },
  "bird-dog": {
    "start": "/images/repdb/bird-dog-start.webp",
    "peak": "/images/repdb/bird-dog-peak.webp"
  },
  "hollow-body-hold": {
    "start": "/images/repdb/hollow-body-hold-main.webp"
  },
  "mountain-climber": {
    "start": "/images/repdb/mountain-climbers-start.webp",
    "peak": "/images/repdb/mountain-climbers-peak.webp"
  },
  "bear-crawl": {
    "start": "/images/repdb/bear-crawl-start.webp",
    "peak": "/images/repdb/bear-crawl-peak.webp"
  },
  "plate-pinch-hold": {
    "start": "/images/repdb/plate-pinch-start.webp",
    "peak": "/images/repdb/plate-pinch-peak.webp"
  },
  "suitcase-carry-grip": {
    "start": "/images/repdb/suitcase-carry-main.webp"
  },
  "seated-wrist-curl": {
    "start": "/images/repdb/wrist-curl-start.webp",
    "peak": "/images/repdb/wrist-curl-peak.webp"
  },
  "reverse-wrist-curl": {
    "start": "/images/repdb/db-reverse-wrist-curl-start.webp",
    "peak": "/images/repdb/db-reverse-wrist-curl-peak.webp"
  },
  "wrist-roller": {
    "start": "/images/repdb/wrist-roller-start.webp",
    "peak": "/images/repdb/wrist-roller-peak.webp"
  },
  "bodyweight-squat": {
    "start": "/images/repdb/bodyweight-squat-start.webp",
    "peak": "/images/repdb/bodyweight-squat-peak.webp"
  },
  "goblet-squat": {
    "start": "/images/repdb/goblet-squat-start.webp",
    "peak": "/images/repdb/goblet-squat-peak.webp"
  },
  "barbell-back-squat": {
    "start": "/images/repdb/squat-start.webp",
    "peak": "/images/repdb/squat-peak.webp"
  },
  "front-squat": {
    "start": "/images/repdb/front-squat-start.webp",
    "peak": "/images/repdb/front-squat-peak.webp"
  },
  "smith-machine-squat": {
    "start": "/images/repdb/smith-machine-squat-start.webp",
    "peak": "/images/repdb/smith-machine-squat-peak.webp"
  },
  "hack-squat-machine": {
    "start": "/images/repdb/hack-squat-start.webp",
    "peak": "/images/repdb/hack-squat-peak.webp"
  },
  "box-squat": {
    "start": "/images/repdb/box-squat-start.webp",
    "peak": "/images/repdb/box-squat-peak.webp"
  },
  "sumo-squat": {
    "start": "/images/repdb/sumo-squat-start.webp",
    "peak": "/images/repdb/sumo-squat-peak.webp"
  },
  "leg-press": {
    "start": "/images/repdb/leg-press-start.webp",
    "peak": "/images/repdb/leg-press-peak.webp"
  },
  "horizontal-leg-press": {
    "start": "/images/repdb/horizontal-leg-press-start.webp",
    "peak": "/images/repdb/horizontal-leg-press-peak.webp"
  },
  "single-leg-leg-press": {
    "start": "/images/repdb/single-leg-press-start.webp",
    "peak": "/images/repdb/single-leg-press-peak.webp"
  },
  "narrow-stance-leg-press": {
    "start": "/images/repdb/close-stance-leg-press-start.webp",
    "peak": "/images/repdb/close-stance-leg-press-peak.webp"
  },
  "leg-extension": {
    "start": "/images/repdb/leg-extension-start.webp",
    "peak": "/images/repdb/leg-extension-peak.webp"
  },
  "single-leg-leg-extension": {
    "start": "/images/repdb/single-leg-extension-start.webp",
    "peak": "/images/repdb/single-leg-extension-peak.webp"
  },
  "wall-sit": {
    "start": "/images/repdb/wall-sit-main.webp"
  },
  "seated-leg-curl": {
    "start": "/images/repdb/seated-leg-curl-start.webp",
    "peak": "/images/repdb/seated-leg-curl-peak.webp"
  },
  "lying-leg-curl": {
    "start": "/images/repdb/leg-curl-start.webp",
    "peak": "/images/repdb/leg-curl-peak.webp"
  },
  "standing-leg-curl": {
    "start": "/images/repdb/banded-standing-curl-start.webp",
    "peak": "/images/repdb/banded-standing-curl-peak.webp"
  },
  "dumbbell-romanian-deadlift": {
    "start": "/images/repdb/dumbbell-romanian-deadlift-start.webp",
    "peak": "/images/repdb/dumbbell-romanian-deadlift-peak.webp"
  },
  "romanian-deadlift": {
    "start": "/images/repdb/romanian-deadlift-start.webp",
    "peak": "/images/repdb/romanian-deadlift-peak.webp"
  },
  "kettlebell-romanian-deadlift": {
    "start": "/images/repdb/romanian-deadlift-start.webp",
    "peak": "/images/repdb/romanian-deadlift-peak.webp"
  },
  "nordic-hamstring-curl": {
    "start": "/images/repdb/nordic-hamstring-curl-start.webp",
    "peak": "/images/repdb/nordic-hamstring-curl-peak.webp"
  },
  "reverse-lunge": {
    "start": "/images/repdb/reverse-lunge-start.webp",
    "peak": "/images/repdb/reverse-lunge-peak.webp"
  },
  "walking-lunges": {
    "start": "/images/repdb/walking-lunge-start.webp",
    "peak": "/images/repdb/walking-lunge-peak.webp"
  },
  "static-split-squat": {
    "start": "/images/repdb/split-squat-start.webp",
    "peak": "/images/repdb/split-squat-peak.webp"
  },
  "bulgarian-split-squat": {
    "start": "/images/repdb/bulgarian-split-squat-start.webp",
    "peak": "/images/repdb/bulgarian-split-squat-peak.webp"
  },
  "dumbbell-step-up": {
    "start": "/images/repdb/db-step-up-to-balance-start.webp",
    "peak": "/images/repdb/db-step-up-to-balance-peak.webp"
  },
  "smith-split-squat": {
    "start": "/images/repdb/smith-machine-split-squat-start.webp",
    "peak": "/images/repdb/smith-machine-split-squat-peak.webp"
  },
  "barbell-hip-thrust": {
    "start": "/images/repdb/hip-thrust-start.webp",
    "peak": "/images/repdb/hip-thrust-peak.webp"
  },
  "floor-glute-bridge": {
    "start": "/images/repdb/glute-bridge-start.webp",
    "peak": "/images/repdb/glute-bridge-peak.webp"
  },
  "hip-abduction-machine": {
    "start": "/images/repdb/hip-abduction-start.webp",
    "peak": "/images/repdb/hip-abduction-peak.webp"
  },
  "hip-adduction-machine": {
    "start": "/images/repdb/hip-adduction-start.webp",
    "peak": "/images/repdb/hip-adduction-peak.webp"
  },
  "standing-calf-raise": {
    "start": "/images/repdb/standing-calf-raise-start.webp",
    "peak": "/images/repdb/standing-calf-raise-peak.webp"
  },
  "seated-calf-raise": {
    "start": "/images/repdb/seated-calf-raise-start.webp",
    "peak": "/images/repdb/seated-calf-raise-peak.webp"
  },
  "leg-press-calf-raise": {
    "start": "/images/repdb/single-leg-calf-raise-start.webp",
    "peak": "/images/repdb/single-leg-calf-raise-peak.webp"
  },
  "single-leg-calf-raise": {
    "start": "/images/repdb/single-leg-calf-raise-start.webp",
    "peak": "/images/repdb/single-leg-calf-raise-peak.webp"
  },
  "seated-dumbbell-shoulder-press": {
    "start": "/images/repdb/seated-db-press-start.webp",
    "peak": "/images/repdb/seated-db-press-peak.webp"
  },
  "overhead-barbell-press": {
    "start": "/images/repdb/ohp-start.webp",
    "peak": "/images/repdb/ohp-peak.webp"
  },
  "shoulder-press-machine": {
    "start": "/images/repdb/machine-shoulder-press-start.webp",
    "peak": "/images/repdb/machine-shoulder-press-peak.webp"
  },
  "arnold-dumbbell-press": {
    "start": "/images/repdb/arnold-press-start.webp",
    "peak": "/images/repdb/arnold-press-peak.webp"
  },
  "smith-machine-shoulder-press": {
    "start": "/images/repdb/smith-machine-shoulder-press-start.webp",
    "peak": "/images/repdb/smith-machine-shoulder-press-peak.webp"
  },
  "single-arm-landmine-press": {
    "start": "/images/repdb/one-arm-landmine-press-start.webp",
    "peak": "/images/repdb/one-arm-landmine-press-peak.webp"
  },
  "push-press": {
    "start": "/images/repdb/push-press-start.webp",
    "peak": "/images/repdb/push-press-peak.webp"
  },
  "dumbbell-lateral-raise": {
    "start": "/images/repdb/lateral-raise-start.webp",
    "peak": "/images/repdb/lateral-raise-peak.webp"
  },
  "seated-dumbbell-lateral-raise": {
    "start": "/images/repdb/seated-dumbbell-lateral-raise-start.webp",
    "peak": "/images/repdb/seated-dumbbell-lateral-raise-peak.webp"
  },
  "single-arm-cable-lateral-raise": {
    "start": "/images/repdb/cable-lateral-raise-start.webp",
    "peak": "/images/repdb/cable-lateral-raise-peak.webp"
  },
  "behind-back-cable-lateral-raise": {
    "start": "/images/repdb/cable-lateral-raise-start.webp",
    "peak": "/images/repdb/cable-lateral-raise-peak.webp"
  },
  "lateral-raise-machine": {
    "start": "/images/repdb/bodyweight-lateral-raise-start.webp",
    "peak": "/images/repdb/bodyweight-lateral-raise-peak.webp"
  },
  "leaning-dumbbell-lateral-raise": {
    "start": "/images/repdb/lateral-raise-start.webp",
    "peak": "/images/repdb/lateral-raise-peak.webp"
  },
  "two-arm-cable-lateral-raise": {
    "start": "/images/repdb/cable-lateral-raise-start.webp",
    "peak": "/images/repdb/cable-lateral-raise-peak.webp"
  },
  "dumbbell-front-raise": {
    "start": "/images/repdb/dumbbell-front-raise-start.webp",
    "peak": "/images/repdb/dumbbell-front-raise-peak.webp"
  },
  "cable-front-raise": {
    "start": "/images/repdb/cable-front-raise-start.webp",
    "peak": "/images/repdb/cable-front-raise-peak.webp"
  },
  "cable-reverse-fly": {
    "start": "/images/repdb/cable-reverse-fly-start.webp",
    "peak": "/images/repdb/cable-reverse-fly-peak.webp"
  },
  "cable-face-pull": {
    "start": "/images/repdb/face-pull-start.webp",
    "peak": "/images/repdb/face-pull-peak.webp"
  },
  "band-pull-apart": {
    "start": "/images/repdb/band-pull-apart-start.webp",
    "peak": "/images/repdb/band-pull-apart-peak.webp"
  },
  "cable-external-rotation": {
    "start": "/images/repdb/cable-external-rotation-start.webp",
    "peak": "/images/repdb/cable-external-rotation-peak.webp"
  },
  "band-external-rotation": {
    "start": "/images/repdb/band-shoulder-external-rotation-start.webp",
    "peak": "/images/repdb/band-shoulder-external-rotation-peak.webp"
  },
  "cable-rear-delt-row": {
    "start": "/images/repdb/barbell-rear-delt-row-start.webp",
    "peak": "/images/repdb/barbell-rear-delt-row-peak.webp"
  },
  "v-bar-pushdown": {
    "start": "/images/repdb/v-bar-tricep-pushdown-start.webp",
    "peak": "/images/repdb/v-bar-tricep-pushdown-peak.webp"
  },
  "single-arm-pushdown": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "single-arm-reverse-pushdown": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "lying-dumbbell-skull-crusher": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "close-grip-bench-press": {
    "start": "/images/repdb/close-grip-bench-press-start.webp",
    "peak": "/images/repdb/close-grip-bench-press-peak.webp"
  },
  "close-grip-floor-press": {
    "start": "/images/repdb/kettlebell-close-grip-floor-press-start.webp",
    "peak": "/images/repdb/kettlebell-close-grip-floor-press-peak.webp"
  },
  "seated-dip-machine": {
    "start": "/images/repdb/seated-dip-machine-start.webp",
    "peak": "/images/repdb/seated-dip-machine-peak.webp"
  },
  "triceps-extension-machine": {
    "start": "/images/repdb/machine-triceps-extension-start.webp",
    "peak": "/images/repdb/machine-triceps-extension-peak.webp"
  },
  "smith-close-grip-bench-press": {
    "start": "/images/repdb/close-grip-bench-press-start.webp",
    "peak": "/images/repdb/close-grip-bench-press-peak.webp"
  },
  "diamond-push-up": {
    "start": "/images/repdb/diamond-push-ups-start.webp",
    "peak": "/images/repdb/diamond-push-ups-peak.webp"
  },
  "close-grip-seated-row": {
    "start": "/images/repdb/seated-cable-row-start.webp",
    "peak": "/images/repdb/seated-cable-row-peak.webp"
  },
  "plate-loaded-high-row": {
    "start": "/images/repdb/chest-supported-machine-row-start.webp",
    "peak": "/images/repdb/chest-supported-machine-row-peak.webp"
  },
  "iso-lateral-row-machine": {
    "start": "/images/repdb/chest-supported-machine-row-start.webp",
    "peak": "/images/repdb/chest-supported-machine-row-peak.webp"
  },
  "underhand-barbell-row": {
    "start": "/images/repdb/barbell-row-start.webp",
    "peak": "/images/repdb/barbell-row-peak.webp"
  },
  "cable-pullover": {
    "start": "/images/repdb/straight-arm-pulldown-start.webp",
    "peak": "/images/repdb/straight-arm-pulldown-peak.webp"
  },
  "machine-pullover": {
    "start": "/images/repdb/straight-arm-pulldown-start.webp",
    "peak": "/images/repdb/straight-arm-pulldown-peak.webp"
  },
  "resistance-band-lat-pulldown": {
    "start": "/images/repdb/lat-pulldown-start.webp",
    "peak": "/images/repdb/lat-pulldown-peak.webp"
  },
  "band-seated-row": {
    "start": "/images/repdb/seated-cable-row-start.webp",
    "peak": "/images/repdb/seated-cable-row-peak.webp"
  },
  "45-degree-back-extension": {
    "start": "/images/repdb/romanian-deadlift-start.webp",
    "peak": "/images/repdb/romanian-deadlift-peak.webp"
  },
  "bird-dog-back": {
    "start": "/images/repdb/bird-dog-start.webp",
    "peak": "/images/repdb/bird-dog-peak.webp"
  },
  "back-romanian-deadlift": {
    "start": "/images/repdb/romanian-deadlift-start.webp",
    "peak": "/images/repdb/romanian-deadlift-peak.webp"
  },
  "trap-bar-deadlift": {
    "start": "/images/repdb/deadlift-start.webp",
    "peak": "/images/repdb/deadlift-peak.webp"
  },
  "standing-dumbbell-curl": {
    "start": "/images/repdb/seated-dumbbell-curl-start.webp",
    "peak": "/images/repdb/seated-dumbbell-curl-peak.webp"
  },
  "alternating-dumbbell-curl": {
    "start": "/images/repdb/seated-dumbbell-curl-start.webp",
    "peak": "/images/repdb/seated-dumbbell-curl-peak.webp"
  },
  "behind-body-cable-curl": {
    "start": "/images/repdb/cable-curl-start.webp",
    "peak": "/images/repdb/cable-curl-peak.webp"
  },
  "high-cable-double-biceps-curl": {
    "start": "/images/repdb/cable-curl-start.webp",
    "peak": "/images/repdb/cable-curl-peak.webp"
  },
  "seated-biceps-curl-machine": {
    "start": "/images/repdb/machine-preacher-curl-start.webp",
    "peak": "/images/repdb/machine-preacher-curl-peak.webp"
  },
  "plate-loaded-preacher-curl": {
    "start": "/images/repdb/machine-preacher-curl-start.webp",
    "peak": "/images/repdb/machine-preacher-curl-peak.webp"
  },
  "resistance-band-biceps-curl": {
    "start": "/images/repdb/banded-standing-curl-start.webp",
    "peak": "/images/repdb/banded-standing-curl-peak.webp"
  },
  "band-hammer-curl": {
    "start": "/images/repdb/hammer-curl-start.webp",
    "peak": "/images/repdb/hammer-curl-peak.webp"
  },
  "chin-up-underhand": {
    "start": "/images/repdb/pull-up-start.webp",
    "peak": "/images/repdb/pull-up-peak.webp"
  },
  "assisted-chin-up": {
    "start": "/images/repdb/pull-up-start.webp",
    "peak": "/images/repdb/pull-up-peak.webp"
  },
  "isometric-curl-hold": {
    "start": "/images/repdb/barbell-curl-start.webp",
    "peak": "/images/repdb/barbell-curl-peak.webp"
  },
  "plate-loaded-chest-press": {
    "start": "/images/repdb/chest-press-machine-start.webp",
    "peak": "/images/repdb/chest-press-machine-peak.webp"
  },
  "pec-deck-butterfly-fly": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "decline-dumbbell-press": {
    "start": "/images/repdb/decline-bench-press-start.webp",
    "peak": "/images/repdb/decline-bench-press-peak.webp"
  },
  "dumbbell-squeeze-press": {
    "start": "/images/repdb/db-bench-press-start.webp",
    "peak": "/images/repdb/db-bench-press-peak.webp"
  },
  "cable-chest-fly": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "high-to-low-cable-crossover": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "low-to-high-cable-fly": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "single-arm-cable-fly": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "lying-cable-chest-fly": {
    "start": "/images/repdb/db-fly-start.webp",
    "peak": "/images/repdb/db-fly-peak.webp"
  },
  "standing-band-chest-press": {
    "start": "/images/repdb/cable-chest-press-start.webp",
    "peak": "/images/repdb/cable-chest-press-peak.webp"
  },
  "standing-band-chest-fly": {
    "start": "/images/repdb/cable-fly-start.webp",
    "peak": "/images/repdb/cable-fly-peak.webp"
  },
  "single-arm-band-chest-press": {
    "start": "/images/repdb/cable-chest-press-start.webp",
    "peak": "/images/repdb/cable-chest-press-peak.webp"
  },
  "basic-floor-crunch": {
    "start": "/images/repdb/bicycle-crunch-start.webp",
    "peak": "/images/repdb/bicycle-crunch-peak.webp"
  },
  "reach-up-crunch": {
    "start": "/images/repdb/bicycle-crunch-start.webp",
    "peak": "/images/repdb/bicycle-crunch-peak.webp"
  },
  "butterfly-crunch": {
    "start": "/images/repdb/bicycle-crunch-start.webp",
    "peak": "/images/repdb/bicycle-crunch-peak.webp"
  },
  "controlled-sit-up": {
    "start": "/images/repdb/bicycle-crunch-start.webp",
    "peak": "/images/repdb/bicycle-crunch-peak.webp"
  },
  "decline-bench-sit-up": {
    "start": "/images/repdb/cable-crunch-start.webp",
    "peak": "/images/repdb/cable-crunch-peak.webp"
  },
  "light-plate-crunch": {
    "start": "/images/repdb/cable-crunch-start.webp",
    "peak": "/images/repdb/cable-crunch-peak.webp"
  },
  "reverse-crunch": {
    "start": "/images/repdb/hanging-knee-raise-start.webp",
    "peak": "/images/repdb/hanging-knee-raise-peak.webp"
  },
  "bent-knee-leg-raise": {
    "start": "/images/repdb/hanging-knee-raise-start.webp",
    "peak": "/images/repdb/hanging-knee-raise-peak.webp"
  },
  "lying-straight-leg-raise": {
    "start": "/images/repdb/flutter-kicks-start.webp",
    "peak": "/images/repdb/flutter-kicks-peak.webp"
  },
  "lying-knee-tucks": {
    "start": "/images/repdb/hanging-knee-raise-start.webp",
    "peak": "/images/repdb/hanging-knee-raise-peak.webp"
  },
  "hanging-straight-leg-raise": {
    "start": "/images/repdb/toes-to-bar-start.webp",
    "peak": "/images/repdb/toes-to-bar-peak.webp"
  },
  "hanging-twist-knee-raise": {
    "start": "/images/repdb/hanging-knee-raise-start.webp",
    "peak": "/images/repdb/hanging-knee-raise-peak.webp"
  },
  "plank-shoulder-tap": {
    "start": "/images/repdb/push-up-start.webp",
    "peak": "/images/repdb/push-up-peak.webp"
  },
  "plank-knee-drive": {
    "start": "/images/repdb/mountain-climbers-start.webp",
    "peak": "/images/repdb/mountain-climbers-peak.webp"
  },
  "rkc-plank": {
    "start": "/images/repdb/push-up-start.webp",
    "peak": "/images/repdb/push-up-peak.webp"
  },
  "side-lying-oblique-crunch": {
    "start": "/images/repdb/russian-twist-start.webp",
    "peak": "/images/repdb/russian-twist-peak.webp"
  },
  "cable-woodchopper": {
    "start": "/images/repdb/russian-twist-start.webp",
    "peak": "/images/repdb/russian-twist-peak.webp"
  },
  "pallof-press": {
    "start": "/images/repdb/cable-chest-press-start.webp",
    "peak": "/images/repdb/cable-chest-press-peak.webp"
  },
  "suitcase-carry-core": {
    "start": "/images/repdb/db-shrug-start.webp",
    "peak": "/images/repdb/db-shrug-peak.webp"
  },
  "seated-ab-crunch-machine": {
    "start": "/images/repdb/cable-crunch-start.webp",
    "peak": "/images/repdb/cable-crunch-peak.webp"
  },
  "swiss-ball-crunch": {
    "start": "/images/repdb/cable-crunch-start.webp",
    "peak": "/images/repdb/cable-crunch-peak.webp"
  },
  "swiss-ball-rollout": {
    "start": "/images/repdb/ab-wheel-rollout-start.webp",
    "peak": "/images/repdb/ab-wheel-rollout-peak.webp"
  },
  "band-resisted-crunch": {
    "start": "/images/repdb/cable-crunch-start.webp",
    "peak": "/images/repdb/cable-crunch-peak.webp"
  },
  "v-up": {
    "start": "/images/repdb/scissor-kicks-start.webp",
    "peak": "/images/repdb/scissor-kicks-peak.webp"
  },
  "light-reverse-curl": {
    "start": "/images/repdb/reverse-curl-start.webp",
    "peak": "/images/repdb/reverse-curl-peak.webp"
  },
  "pronation-supination": {
    "start": "/images/repdb/db-reverse-wrist-curl-start.webp",
    "peak": "/images/repdb/db-reverse-wrist-curl-peak.webp"
  },
  "static-dumbbell-hold": {
    "start": "/images/repdb/db-shrug-start.webp",
    "peak": "/images/repdb/db-shrug-peak.webp"
  },
  "supported-dead-hang": {
    "start": "/images/repdb/pull-up-start.webp",
    "peak": "/images/repdb/pull-up-peak.webp"
  },
  "towel-grip-hold": {
    "start": "/images/repdb/pull-up-start.webp",
    "peak": "/images/repdb/pull-up-peak.webp"
  },
  "glute-ham-raise": {
    "start": "/images/repdb/nordic-hamstring-curl-start.webp",
    "peak": "/images/repdb/nordic-hamstring-curl-peak.webp"
  },
  "forward-lunge": {
    "start": "/images/repdb/walking-lunge-start.webp",
    "peak": "/images/repdb/walking-lunge-peak.webp"
  },
  "lateral-lunge": {
    "start": "/images/repdb/split-squat-start.webp",
    "peak": "/images/repdb/split-squat-peak.webp"
  },
  "standing-dumbbell-press": {
    "start": "/images/repdb/seated-db-press-start.webp",
    "peak": "/images/repdb/seated-db-press-peak.webp"
  },
  "band-lateral-raise": {
    "start": "/images/repdb/lateral-raise-start.webp",
    "peak": "/images/repdb/lateral-raise-peak.webp"
  },
  "alternating-db-front-raise": {
    "start": "/images/repdb/dumbbell-front-raise-start.webp",
    "peak": "/images/repdb/dumbbell-front-raise-peak.webp"
  },
  "plate-front-raise": {
    "start": "/images/repdb/dumbbell-front-raise-start.webp",
    "peak": "/images/repdb/dumbbell-front-raise-peak.webp"
  },
  "band-front-raise": {
    "start": "/images/repdb/cable-front-raise-start.webp",
    "peak": "/images/repdb/cable-front-raise-peak.webp"
  },
  "thumbs-up-front-raise": {
    "start": "/images/repdb/dumbbell-front-raise-start.webp",
    "peak": "/images/repdb/dumbbell-front-raise-peak.webp"
  },
  "reverse-pec-deck": {
    "start": "/images/repdb/cable-reverse-fly-start.webp",
    "peak": "/images/repdb/cable-reverse-fly-peak.webp"
  },
  "bent-over-dumbbell-rear-fly": {
    "start": "/images/repdb/cable-reverse-fly-start.webp",
    "peak": "/images/repdb/cable-reverse-fly-peak.webp"
  },
  "chest-supported-rear-fly": {
    "start": "/images/repdb/cable-reverse-fly-start.webp",
    "peak": "/images/repdb/cable-reverse-fly-peak.webp"
  },
  "single-arm-cable-rear-fly": {
    "start": "/images/repdb/cable-reverse-fly-start.webp",
    "peak": "/images/repdb/cable-reverse-fly-peak.webp"
  },
  "wide-grip-rear-delt-row": {
    "start": "/images/repdb/barbell-rear-delt-row-start.webp",
    "peak": "/images/repdb/barbell-rear-delt-row-peak.webp"
  },
  "incline-y-raise": {
    "start": "/images/repdb/lateral-raise-start.webp",
    "peak": "/images/repdb/lateral-raise-peak.webp"
  },
  "scaption-raise": {
    "start": "/images/repdb/lateral-raise-start.webp",
    "peak": "/images/repdb/lateral-raise-peak.webp"
  },
  "cable-tricep-pushdown": {
    "start": "/images/repdb/v-bar-tricep-pushdown-start.webp",
    "peak": "/images/repdb/v-bar-tricep-pushdown-peak.webp"
  },
  "straight-bar-pushdown": {
    "start": "/images/repdb/v-bar-tricep-pushdown-start.webp",
    "peak": "/images/repdb/v-bar-tricep-pushdown-peak.webp"
  },
  "reverse-grip-pushdown": {
    "start": "/images/repdb/v-bar-tricep-pushdown-start.webp",
    "peak": "/images/repdb/v-bar-tricep-pushdown-peak.webp"
  },
  "cross-body-cable-extension": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "overhead-cable-tricep-extension": {
    "start": "/images/repdb/machine-triceps-extension-start.webp",
    "peak": "/images/repdb/machine-triceps-extension-peak.webp"
  },
  "single-arm-overhead-cable": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "high-pulley-cross-body-extension": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "cable-triceps-kickback": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "lying-cable-triceps-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "two-hand-overhead-db-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "one-arm-standing-overhead": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "seated-overhead-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "incline-db-triceps-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "neutral-grip-lying-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "dumbbell-triceps-kickback": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "cross-body-db-triceps-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "ez-bar-skullcrusher": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "straight-bar-lying-extension": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "standing-ez-bar-overhead": {
    "start": "/images/repdb/db-skull-crusher-start.webp",
    "peak": "/images/repdb/db-skull-crusher-peak.webp"
  },
  "jm-press": {
    "start": "/images/repdb/close-grip-bench-press-start.webp",
    "peak": "/images/repdb/close-grip-bench-press-peak.webp"
  },
  "assisted-dip-machine": {
    "start": "/images/repdb/assisted-dips-start.webp",
    "peak": "/images/repdb/assisted-dips-peak.webp"
  },
  "close-grip-push-up": {
    "start": "/images/repdb/diamond-push-ups-start.webp",
    "peak": "/images/repdb/diamond-push-ups-peak.webp"
  },
  "knee-diamond-push-up": {
    "start": "/images/repdb/diamond-push-ups-start.webp",
    "peak": "/images/repdb/diamond-push-ups-peak.webp"
  },
  "incline-close-grip-push-up": {
    "start": "/images/repdb/incline-push-ups-start.webp",
    "peak": "/images/repdb/incline-push-ups-peak.webp"
  },
  "parallel-bar-triceps-dip": {
    "start": "/images/repdb/dips-start.webp",
    "peak": "/images/repdb/dips-peak.webp"
  },
  "bench-dip": {
    "start": "/images/repdb/seated-dip-machine-start.webp",
    "peak": "/images/repdb/seated-dip-machine-peak.webp"
  },
  "resistance-band-pushdown": {
    "start": "/images/repdb/v-bar-tricep-pushdown-start.webp",
    "peak": "/images/repdb/v-bar-tricep-pushdown-peak.webp"
  },
  "band-overhead-extension": {
    "start": "/images/repdb/machine-triceps-extension-start.webp",
    "peak": "/images/repdb/machine-triceps-extension-peak.webp"
  },
  "one-arm-band-kickback": {
    "start": "/images/repdb/single-arm-tricep-pushdown-start.webp",
    "peak": "/images/repdb/single-arm-tricep-pushdown-peak.webp"
  },
  "band-resisted-close-grip-push-up": {
    "start": "/images/repdb/banded-push-up-start.webp",
    "peak": "/images/repdb/banded-push-up-peak.webp"
  }
};

export function getRepFrame(id: string): RepFramePair | undefined {
  const pair = REPDB_FRAMES[id];
  if (!pair) return undefined;
  return {
    start: assetUrl(pair.start),
    peak: pair.peak ? assetUrl(pair.peak) : undefined,
  };
}
