"use strict";

const canvas = document.getElementById("game-canvas");
const ctx = canvas instanceof HTMLCanvasElement ? canvas.getContext("2d") : null;

const levelBadge = document.getElementById("level-badge");
const playerScoreOutput = document.getElementById("player-score");
const sealsDisplay = document.getElementById("seals-display");
const progressLabel = document.getElementById("progress-label");
const progressValue = document.getElementById("progress-value");
const pressureMeter = document.getElementById("pressure-meter");
const pressureFill = document.getElementById("pressure-fill");
const pressureValue = document.getElementById("pressure-value");
const pressureTime = document.getElementById("pressure-time");
const pressureState = document.getElementById("pressure-state");
const toggleSoundButton = document.getElementById("toggle-sound");
const pauseGameButton = document.getElementById("pause-game");
const restartGameButton = document.getElementById("restart-game");
const liveAnnouncer = document.getElementById("live-announcer");

const levelOneControls = document.getElementById("level-one-controls");
const levelTwoControls = document.getElementById("level-two-controls");
const lessonPartButtons = [...document.querySelectorAll("[data-lesson-part]")];
const selectLaneButtons = [...document.querySelectorAll("[data-select-lane]")];
const generatePartButton = document.getElementById("generate-part");
const levelTwoEntryButton = document.getElementById("enter-level-two-workshop");
const toggleMirrorButton = document.getElementById("toggle-mirror");
const toggleCoupledButton = document.getElementById("toggle-coupled");
const returnLevelOneButton = document.getElementById("return-level-one");
const sliderLaneLabel = document.getElementById("slider-lane-label");
const measurementControl = document.getElementById("measurement-control");
const measurementReadout = document.getElementById("measurement-readout");
const sortPartButton = document.getElementById("sort-part");
const controlHint = document.getElementById("control-hint");

const levelCompletionDialog = document.getElementById("level-completion");
const completionOutcome = document.getElementById("completion-outcome");
const completionTitle = document.getElementById("completion-title");
const completionDescription = document.getElementById("completion-description");
const completionScore = document.getElementById("completion-score");
const enterLevelTwoButton = document.getElementById("enter-level-two");
const continueFreePlayButton = document.getElementById("continue-free-play");
const restartLevelButton = document.getElementById("restart-level");

const levelTwoResultDialog = document.getElementById("level-two-result");
const levelTwoResultOutcome = document.getElementById("level-two-result-outcome");
const levelTwoResultTitle = document.getElementById("level-two-result-title");
const levelTwoResultDescription = document.getElementById("level-two-result-description");
const levelTwoResultAccuracy = document.getElementById("level-two-result-accuracy");
const levelTwoResultScore = document.getElementById("level-two-result-score");
const restartLevelTwoButton = document.getElementById("restart-level-two");
const returnLevelOneFromResultButton = document.getElementById("return-level-one-from-result");

const pauseDialog = document.getElementById("pause-dialog");
const resumeGameButton = document.getElementById("resume-game");
const restartFromPauseButton = document.getElementById("restart-from-pause");

if (
  !(canvas instanceof HTMLCanvasElement) ||
  !ctx ||
  !(levelBadge instanceof HTMLElement) ||
  !(playerScoreOutput instanceof HTMLOutputElement) ||
  !(sealsDisplay instanceof HTMLElement) ||
  !(progressLabel instanceof HTMLElement) ||
  !(progressValue instanceof HTMLOutputElement) ||
  !(pressureMeter instanceof HTMLElement) ||
  !(pressureFill instanceof HTMLElement) ||
  !(pressureValue instanceof HTMLOutputElement) ||
  !(pressureTime instanceof HTMLOutputElement) ||
  !(pressureState instanceof HTMLElement) ||
  !(toggleSoundButton instanceof HTMLButtonElement) ||
  !(pauseGameButton instanceof HTMLButtonElement) ||
  !(restartGameButton instanceof HTMLButtonElement) ||
  !(liveAnnouncer instanceof HTMLElement) ||
  !(levelOneControls instanceof HTMLElement) ||
  !(levelTwoControls instanceof HTMLElement) ||
  lessonPartButtons.length !== 3 ||
  selectLaneButtons.length !== 2 ||
  !(generatePartButton instanceof HTMLButtonElement) ||
  !(levelTwoEntryButton instanceof HTMLButtonElement) ||
  !(toggleMirrorButton instanceof HTMLButtonElement) ||
  !(toggleCoupledButton instanceof HTMLButtonElement) ||
  !(returnLevelOneButton instanceof HTMLButtonElement) ||
  !(sliderLaneLabel instanceof HTMLElement) ||
  !(measurementControl instanceof HTMLInputElement) ||
  !(measurementReadout instanceof HTMLOutputElement) ||
  !(sortPartButton instanceof HTMLButtonElement) ||
  !(controlHint instanceof HTMLElement) ||
  !(levelCompletionDialog instanceof HTMLDialogElement) ||
  !(completionOutcome instanceof HTMLElement) ||
  !(completionTitle instanceof HTMLElement) ||
  !(completionDescription instanceof HTMLElement) ||
  !(completionScore instanceof HTMLOutputElement) ||
  !(enterLevelTwoButton instanceof HTMLButtonElement) ||
  !(continueFreePlayButton instanceof HTMLButtonElement) ||
  !(restartLevelButton instanceof HTMLButtonElement) ||
  !(levelTwoResultDialog instanceof HTMLDialogElement) ||
  !(levelTwoResultOutcome instanceof HTMLElement) ||
  !(levelTwoResultTitle instanceof HTMLElement) ||
  !(levelTwoResultDescription instanceof HTMLElement) ||
  !(levelTwoResultAccuracy instanceof HTMLOutputElement) ||
  !(levelTwoResultScore instanceof HTMLOutputElement) ||
  !(restartLevelTwoButton instanceof HTMLButtonElement) ||
  !(returnLevelOneFromResultButton instanceof HTMLButtonElement) ||
  !(pauseDialog instanceof HTMLDialogElement) ||
  !(resumeGameButton instanceof HTMLButtonElement) ||
  !(restartFromPauseButton instanceof HTMLButtonElement)
) {
  throw new Error("Required Chronicle Caliper interface elements are missing.");
}

const MIN_MM = 0;
const MAX_MM = 100;
const STEP_MM = 0.1;
const MIN_GEN_TENTHS = 80;
const MAX_GEN_TENTHS = 920;
const POINTS_ALIGNED = 100;
const MAX_SEALS = 3;
const L1_TOLERANCE = 0.5;
const L2_TOLERANCE = 0.3;
const L1_DURATION = 90;
const L2_DURATION = 60;
const L2_REQUIRED_PER_LANE = 3;
const MIRROR_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const PART_APPEARANCES = [
  { material: "copper", shape: "bar", label: "Copper bar", c1: "#d58f49", c2: "#ebb86f", c3: "#9f5b2c", border: "#6a3d1f" },
  { material: "brass", shape: "rod", label: "Brass rod", c1: "#b4862f", c2: "#f1d47c", c3: "#8f6118", border: "#634214" },
  { material: "jade", shape: "hexagon", label: "Jade prism", c1: "#427d57", c2: "#a8cf8c", c3: "#2d593e", border: "#24432f" },
  { material: "rosewood", shape: "bar", label: "Rosewood block", c1: "#7f433c", c2: "#bd7456", c3: "#4f2926", border: "#3d1d1b" },
];

const L1_SAMPLES = [
  { width: 32.5, ...PART_APPEARANCES[0] },
  { width: 50.0, ...PART_APPEARANCES[1] },
  { width: 75.0, ...PART_APPEARANCES[3] },
];

const L1_BINS = ["Undersized", "Aligned", "Oversized"];
const L2_BINS = ["Far under", "Under", "Aligned", "Over", "Far over"];

const MARGINALIA_PHRASES = [
  { text: "MENSURA FIDELIS", side: "left", yRatio: 0.25 },
  { text: "NOTA GRAINEM", side: "right", yRatio: 0.28 },
  { text: "RECTUM GRADUS", side: "left", yRatio: 0.68 },
  { text: "SIGILLUM VERUM", side: "right", yRatio: 0.66 },
];

const INK_BLOT_SEEDS = [
  { nx: 0.01, ny: 0.14, base: 14, max: 78, phase: 0.3 },
  { nx: 0.015, ny: 0.52, base: 16, max: 90, phase: 1.7 },
  { nx: 0.02, ny: 0.86, base: 12, max: 72, phase: 3.1 },
  { nx: 0.99, ny: 0.18, base: 14, max: 82, phase: 0.9 },
  { nx: 0.985, ny: 0.54, base: 16, max: 92, phase: 2.5 },
  { nx: 0.98, ny: 0.84, base: 12, max: 70, phase: 4.0 },
  { nx: 0.5, ny: 0.01, base: 10, max: 52, phase: 1.2 },
  { nx: 0.5, ny: 0.99, base: 10, max: 48, phase: 2.8 },
];

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function createLane(id, title, binCount, tolerance) {
  return {
    id,
    title,
    tolerance,
    jawSpacing: 0,
    mirrorAngle: 0,
    visualMirrorAngle: 0,
    requiredMirrorAngle: 0,
    isMirrored: false,
    counts: Array(binCount).fill(0),
    accurateSorts: 0,
    lastSortedBin: -1,
    lastFeedback: "Exact error revealed after sorting.",
    lastFeedbackState: "pending",
    lastDifference: null,
    statusMessage: "Adjust the jaws to match the target spec, then sort.",
    respawnTimer: 0,
    retrySampleIndex: null,
    jawColliding: false,
    inkOverlap: false,
    collisionFlash: 0,
    part: {
      width: 32.5,
      material: PART_APPEARANCES[0].material,
      shape: PART_APPEARANCES[0].shape,
      label: PART_APPEARANCES[0].label,
      c1: PART_APPEARANCES[0].c1,
      c2: PART_APPEARANCES[0].c2,
      c3: PART_APPEARANCES[0].c3,
      border: PART_APPEARANCES[0].border,
      phase: "ready",
      animTime: 0,
      animDuration: 0.85,
      fromDir: -1,
      sortStartX: 0,
      sortStartY: 0,
      sortTargetX: 0,
      sortTargetY: 0,
      alpha: 1,
      scale: 1,
    },
    bounds: null,
  };
}

const state = {
  mode: "level1",
  paused: false,
  finished: false,
  score: 0,
  streak: 0,
  coupledMirrors: false,
  soundEnabled: true,
  seals: MAX_SEALS,
  pressureStarted: false,
  pressureElapsed: 0,
  pressureDuration: L1_DURATION,
  pressure: 0,
  activeLaneIndex: 0,
  activeSampleIndex: 0,
  completedSamples: new Set(),
  lanes: [createLane("A", "Training Workbench", 3, L1_TOLERANCE)],
  particles: [],
  time: 0,
  inkWarningTimer: 0,
  shake: 0,
  viewW: 960,
  viewH: 540,
  dpr: 1,
  draggingLaneIndex: -1,
  draggingPointerId: null,
  lastFrameTime: 0,
  lastHudSecond: -1,
  lastPressurePercent: -1,
};

function announce(message) {
  liveAnnouncer.textContent = message;
}

const sound = (() => {
  let audioCtx = null;
  let lastTickAt = 0;

  function ensureContext() {
    if (!state.soundEnabled) {
      return null;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", gainPeak = 0.06, endFreq = null, delay = 0) {
    const ac = ensureContext();
    if (!ac) {
      return;
    }
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  return {
    tick() {
      const now = performance.now();
      if (now - lastTickAt < 38) {
        return;
      }
      lastTickAt = now;
      playTone(980, 0.028, "triangle", 0.028, 620);
    },
    mirror(matched) {
      playTone(matched ? 740 : 520, 0.09, "triangle", 0.05, matched ? 980 : 460);
      if (matched) {
        playTone(1108, 0.14, "sine", 0.045, null, 0.05);
      }
    },
    aligned(streak) {
      const base = 392 + Math.min(streak, 5) * 42;
      playTone(150, 0.09, "triangle", 0.09, 78);
      playTone(base, 0.16, "sine", 0.065, null, 0.02);
      playTone(base * 1.25, 0.22, "sine", 0.055, null, 0.09);
    },
    miss() {
      playTone(210, 0.16, "sawtooth", 0.045, 130);
    },
    sealBreak() {
      playTone(170, 0.22, "sawtooth", 0.075, 68);
      playTone(320, 0.12, "square", 0.03, 95, 0.04);
    },
    inkPulse() {
      playTone(135, 0.2, "sine", 0.03, 98);
    },
    victory() {
      playTone(392, 0.24, "triangle", 0.07, null, 0);
      playTone(494, 0.24, "triangle", 0.07, null, 0.1);
      playTone(587, 0.28, "triangle", 0.07, null, 0.2);
      playTone(784, 0.42, "sine", 0.08, null, 0.3);
    },
    defeat() {
      playTone(294, 0.26, "triangle", 0.07, 260, 0);
      playTone(247, 0.34, "sawtooth", 0.045, 175, 0.18);
    },
  };
})();

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function roundToStep(val) {
  const bounded = clamp(val, MIN_MM, MAX_MM);
  return Math.round((bounded - MIN_MM) / STEP_MM) * STEP_MM + MIN_MM;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(t) {
  return t * t * t;
}

function intersectsAABB(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function pointInRect(px, py, rect) {
  return rect && px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function normAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

function getActiveLane() {
  return state.lanes[clamp(state.activeLaneIndex, 0, state.lanes.length - 1)];
}

function pickRandomAppearance(excludeMaterial) {
  const pool = PART_APPEARANCES.filter((a) => a.material !== excludeMaterial);
  return pool[Math.floor(Math.random() * pool.length)];
}

function pickRandomWidth(excludeWidth) {
  let next;
  do {
    next =
      (Math.floor(Math.random() * (MAX_GEN_TENTHS - MIN_GEN_TENTHS + 1)) + MIN_GEN_TENTHS) / 10;
  } while (next === excludeWidth);
  return next;
}

function spawnPart(lane, spec, opts = {}) {
  const appearance = spec || pickRandomAppearance(lane.part.material);
  const width = spec ? spec.width : pickRandomWidth(lane.part.width);
  const duration = reducedMotionQuery.matches
    ? 0.01
    : opts.duration ??
      (state.mode === "level2" ? 0.85 - 0.35 * state.pressure : 0.78);

  lane.respawnTimer = 0;
  lane.retrySampleIndex = null;
  lane.lastSortedBin = -1;
  lane.jawColliding = false;
  lane.part.width = width;
  lane.part.material = appearance.material;
  lane.part.shape = appearance.shape;
  lane.part.label = appearance.label;
  lane.part.c1 = appearance.c1;
  lane.part.c2 = appearance.c2;
  lane.part.c3 = appearance.c3;
  lane.part.border = appearance.border;
  lane.part.phase = "arriving";
  lane.part.animTime = 0;
  lane.part.animDuration = duration;
  lane.part.fromDir = lane.isMirrored ? 1 : -1;
  lane.part.alpha = 1;
  lane.part.scale = 1;
  lane.lastFeedback = "Exact error revealed after sorting.";
  lane.lastFeedbackState = "pending";
  lane.lastDifference = null;
  lane.statusMessage = `${appearance.label} arriving...`;

  if (state.mode === "level2") {
    const allowedAngles = MIRROR_ANGLES.filter((a) => a !== normAngle(lane.mirrorAngle));
    lane.requiredMirrorAngle = allowedAngles[Math.floor(Math.random() * allowedAngles.length)];
  }
}

function spawnBurst(x, y, color, count, speed = 130) {
  if (reducedMotionQuery.matches) {
    return;
  }
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const spd = speed * (0.45 + Math.random() * 0.85);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 35,
      size: 2 + Math.random() * 3.5,
      color,
      life: 0,
      maxLife: 0.42 + Math.random() * 0.35,
    });
  }
}

function startPressureIfNeeded() {
  if (!state.pressureStarted && !state.paused && !state.finished && state.mode !== "freeplay") {
    state.pressureStarted = true;
  }
}

function setLaneJawSpacing(lane, value) {
  if (state.paused || state.finished) {
    return;
  }
  const next = roundToStep(value);
  if (next === lane.jawSpacing) {
    return;
  }
  startPressureIfNeeded();
  lane.jawSpacing = next;
  sound.tick();
  syncControlsFromState();
}

function updateSealsDOM() {
  sealsDisplay.setAttribute("aria-label", `${state.seals} of ${MAX_SEALS} wax seals intact`);
  const pips = sealsDisplay.querySelectorAll(".seal-pip");
  pips.forEach((pip, index) => {
    pip.classList.toggle("is-intact", index < state.seals);
  });
}

function updateHudDOM(force = false) {
  playerScoreOutput.value = String(state.score);
  updateSealsDOM();

  if (state.mode === "level1") {
    levelBadge.textContent = "Level 1 · Training";
    progressLabel.textContent = "Samples";
    progressValue.value = `${state.completedSamples.size} / ${L1_SAMPLES.length}`;
  } else if (state.mode === "freeplay") {
    levelBadge.textContent = "Free Play";
    progressLabel.textContent = "Aligned";
    progressValue.value = String(state.lanes[0].counts[1]);
  } else {
    levelBadge.textContent = "Level 2 · Sorting Hall";
    progressLabel.textContent = "Lanes";
    progressValue.value =
      `A ${state.lanes[0].accurateSorts}/${L2_REQUIRED_PER_LANE} · ` +
      `B ${state.lanes[1].accurateSorts}/${L2_REQUIRED_PER_LANE}`;
  }

  const pct = Math.floor(state.pressure * 100);
  const secsLeft = Math.max(0, Math.ceil(state.pressureDuration - state.pressureElapsed));
  if (force || pct !== state.lastPressurePercent || secsLeft !== state.lastHudSecond) {
    state.lastPressurePercent = pct;
    state.lastHudSecond = secsLeft;
    const level =
      pct >= 75 ? "critical" : pct >= 50 ? "high" : pct >= 25 ? "rising" : "calm";
    const label = level.charAt(0).toUpperCase() + level.slice(1);
    pressureMeter.dataset.level = level;
    pressureMeter.setAttribute("aria-valuenow", String(pct));
    pressureMeter.setAttribute("aria-valuetext", `${label}, ${pct} percent`);
    pressureFill.style.width = `${state.pressure * 100}%`;
    pressureValue.value = `${pct}%`;
    pressureTime.value = state.mode === "freeplay" ? "∞" : `${secsLeft} s`;
    pressureState.textContent =
      state.mode === "freeplay"
        ? "Free play · no ink limit"
        : !state.pressureStarted
          ? "Calm · begins with play"
          : pct >= 75
            ? `${label} · ink cycling!`
            : label;
  }
}

function syncControlsFromState() {
  const isL2 = state.mode === "level2";
  document.body.classList.toggle("is-level-two", isL2);
  levelOneControls.hidden = isL2;
  levelTwoControls.hidden = !isL2;

  const activeLane = getActiveLane();
  measurementControl.value = activeLane.jawSpacing.toFixed(1);
  measurementReadout.value = activeLane.jawSpacing.toFixed(1);
  measurementControl.setAttribute("aria-valuetext", `${activeLane.jawSpacing.toFixed(1)} millimeters`);
  measurementControl.disabled = state.finished;
  sortPartButton.disabled = state.finished || activeLane.part.phase !== "ready";
  sliderLaneLabel.textContent = isL2 ? `Lane ${activeLane.id}` : "Jaws";

  if (isL2) {
    selectLaneButtons.forEach((btn, idx) => {
      btn.setAttribute("aria-pressed", String(idx === state.activeLaneIndex));
      btn.disabled = state.finished;
    });
    toggleMirrorButton.disabled = state.finished;
    toggleCoupledButton.disabled = state.finished;
    toggleCoupledButton.setAttribute("aria-pressed", String(state.coupledMirrors));
    toggleCoupledButton.textContent = state.coupledMirrors ? "Coupled: On" : "Coupled: Off";
    sortPartButton.textContent = `Sort Lane ${activeLane.id} (Space)`;
    controlHint.textContent =
      "Drag canvas jaws · Click mirror or press F · Q/E or Tab lane · A/D or ←/→ 0.1 mm · Shift 1 mm · Space sort · P pause · R restart";
  } else {
    generatePartButton.hidden = state.mode !== "freeplay";
    generatePartButton.disabled = state.finished;
    levelTwoEntryButton.hidden = state.completedSamples.size < L1_SAMPLES.length;
    lessonPartButtons.forEach((btn, idx) => {
      const done = state.completedSamples.has(idx);
      btn.classList.toggle("is-complete", done);
      btn.setAttribute("aria-pressed", String(state.mode === "level1" && state.activeSampleIndex === idx));
      btn.disabled = state.finished;
    });
    sortPartButton.textContent = "Sort part (Space)";
    controlHint.textContent =
      "Drag canvas or jaws · A/D or ←/→ 0.1 mm · Shift/PgUp/Dn 1 mm · Space sort · P pause · R restart";
  }
}

function selectLessonSample(index) {
  if (state.paused || state.finished) {
    return;
  }
  state.mode = "level1";
  state.activeSampleIndex = index;
  const lane = state.lanes[0];
  lane.tolerance = L1_TOLERANCE;
  spawnPart(lane, L1_SAMPLES[index]);
  lane.statusMessage = `Sample ${index + 1}: align to ${L1_SAMPLES[index].width.toFixed(1)} mm (±${L1_TOLERANCE.toFixed(1)} mm), then sort.`;
  syncControlsFromState();
  updateHudDOM(true);
}

function setupLevelOne(preserveFreePlay = false) {
  state.mode = preserveFreePlay ? "freeplay" : "level1";
  state.paused = false;
  state.finished = false;
  state.score = 0;
  state.streak = 0;
  state.seals = MAX_SEALS;
  state.pressureStarted = false;
  state.pressureElapsed = 0;
  state.pressureDuration = L1_DURATION;
  state.pressure = 0;
  state.inkWarningTimer = 0;
  state.activeLaneIndex = 0;
  state.activeSampleIndex = 0;
  state.completedSamples.clear();
  state.particles = [];
  state.shake = 0;
  state.lanes = [createLane("A", "Level 1 · Vernier Bench", L1_BINS.length, L1_TOLERANCE)];
  if (levelCompletionDialog.open) {
    levelCompletionDialog.close();
  }
  if (levelTwoResultDialog.open) {
    levelTwoResultDialog.close();
  }
  if (pauseDialog.open) {
    pauseDialog.close();
  }
  pauseGameButton.textContent = "Pause";
  pauseGameButton.setAttribute("aria-pressed", "false");

  spawnPart(state.lanes[0], L1_SAMPLES[0]);
  state.lanes[0].statusMessage = "Align the jaws to 32.5 mm (±0.5 mm), then press Sort.";
  resizeCanvas();
  syncControlsFromState();
  updateHudDOM(true);
}

function setupLevelTwo() {
  state.mode = "level2";
  state.paused = false;
  state.finished = false;
  state.score = 0;
  state.streak = 0;
  state.seals = MAX_SEALS;
  state.pressureStarted = true;
  state.pressureElapsed = 0;
  state.pressureDuration = L2_DURATION;
  state.pressure = 0;
  state.inkWarningTimer = 0;
  state.activeLaneIndex = 0;
  state.particles = [];
  state.shake = 0;
  state.lanes = [
    createLane("A", "North Manuscript", L2_BINS.length, L2_TOLERANCE),
    createLane("B", "South Manuscript", L2_BINS.length, L2_TOLERANCE),
  ];
  if (levelCompletionDialog.open) {
    levelCompletionDialog.close();
  }
  if (levelTwoResultDialog.open) {
    levelTwoResultDialog.close();
  }
  if (pauseDialog.open) {
    pauseDialog.close();
  }
  pauseGameButton.textContent = "Pause";
  pauseGameButton.setAttribute("aria-pressed", "false");

  resizeCanvas();
  state.lanes.forEach((lane) => {
    spawnPart(lane, null, { duration: 0.8 });
    lane.statusMessage = `Align jaws & rotate mirror to ${lane.requiredMirrorAngle}°.`;
  });
  syncControlsFromState();
  updateHudDOM(true);
}

function enterFreePlay() {
  if (levelCompletionDialog.open) {
    levelCompletionDialog.close();
  }
  state.mode = "freeplay";
  state.finished = false;
  state.paused = false;
  state.seals = MAX_SEALS;
  state.pressureStarted = false;
  state.pressureElapsed = 0;
  state.pressure = 0;
  const lane = state.lanes[0];
  lane.tolerance = L1_TOLERANCE;
  spawnPart(lane, null);
  lane.statusMessage = "Free play: measure incoming parts and sort!";
  syncControlsFromState();
  updateHudDOM(true);
}

function finishLevelOne(won, reason) {
  if (state.finished || state.mode !== "level1") {
    return;
  }
  state.finished = true;
  state.paused = false;
  syncControlsFromState();
  updateHudDOM(true);

  levelCompletionDialog.dataset.result = won ? "victory" : "defeat";
  completionOutcome.textContent = won ? "Victory · Level 1" : "Defeat · Level 1";
  completionTitle.textContent = won ? "Caliper fundamentals complete" : reason.title;
  completionDescription.textContent = won
    ? "All three practice samples were aligned and sorted before the marginalia ink began cycling."
    : reason.desc;
  completionScore.value = String(state.score);
  enterLevelTwoButton.hidden = !won;
  continueFreePlayButton.hidden = !won;
  levelCompletionDialog.showModal();
  if (won) {
    sound.victory();
  } else {
    sound.defeat();
  }
  announce(completionTitle.textContent);
}

function finishLevelTwo(won, reason) {
  if (state.finished || state.mode !== "level2") {
    return;
  }
  state.finished = true;
  state.paused = false;
  syncControlsFromState();
  updateHudDOM(true);

  levelTwoResultDialog.dataset.result = won ? "victory" : "defeat";
  levelTwoResultOutcome.textContent = won ? "Victory · Level 2" : "Defeat · Level 2";
  levelTwoResultTitle.textContent = won ? "The sorting hall is balanced" : reason.title;
  levelTwoResultDescription.textContent = won
    ? `Both lanes achieved ${L2_REQUIRED_PER_LANE} accurate alignments before the ink overwhelmed the page.`
    : reason.desc;
  levelTwoResultAccuracy.value =
    `Lane A ${state.lanes[0].accurateSorts}/${L2_REQUIRED_PER_LANE}; ` +
    `Lane B ${state.lanes[1].accurateSorts}/${L2_REQUIRED_PER_LANE}`;
  levelTwoResultScore.value = String(state.score);
  levelTwoResultDialog.showModal();
  if (won) {
    sound.victory();
  } else {
    sound.defeat();
  }
  announce(levelTwoResultTitle.textContent);
}

function pauseGame() {
  if (state.paused || state.finished || levelCompletionDialog.open || levelTwoResultDialog.open) {
    return;
  }
  state.paused = true;
  pauseGameButton.textContent = "Resume";
  pauseGameButton.setAttribute("aria-pressed", "true");
  pauseDialog.showModal();
  resumeGameButton.focus();
}

function resumeGame() {
  if (!state.paused) {
    return;
  }
  state.paused = false;
  pauseGameButton.textContent = "Pause";
  pauseGameButton.setAttribute("aria-pressed", "false");
  if (pauseDialog.open) {
    pauseDialog.close();
  }
  state.lastFrameTime = performance.now();
}

function restartCurrentLevel() {
  if (state.mode === "level2") {
    setupLevelTwo();
  } else {
    setupLevelOne(false);
  }
}

function toggleMirrorForLane(laneIndex) {
  if (state.paused || state.finished || state.mode !== "level2") {
    return;
  }
  const lane = state.lanes[laneIndex];
  if (!lane) {
    return;
  }
  startPressureIfNeeded();
  lane.mirrorAngle += 45;
  lane.isMirrored = !lane.isMirrored;
  if (lane.bounds) {
    spawnBurst(lane.bounds.mirror.cx, lane.bounds.mirror.cy, "#f0d68a", 6, 65);
  }
  const shown = normAngle(lane.mirrorAngle);
  const matched = shown === lane.requiredMirrorAngle;

  if (state.coupledMirrors) {
    const other = state.lanes[laneIndex === 0 ? 1 : 0];
    if (other) {
      other.mirrorAngle -= 45;
      other.isMirrored = !other.isMirrored;
      if (other.bounds) {
        spawnBurst(other.bounds.mirror.cx, other.bounds.mirror.cy, "#cbb4d8", 5, 55);
      }
      const otherShown = normAngle(other.mirrorAngle);
      other.statusMessage =
        otherShown === other.requiredMirrorAngle
          ? `Coupled mirror aligned at ${otherShown}°!`
          : `Coupled shift → ${otherShown}° (needs ${other.requiredMirrorAngle}°).`;
    }
  }

  sound.mirror(matched);
  lane.statusMessage = matched
    ? `Mirror aligned at ${shown}°!`
    : `Mirror rotated to ${shown}° (needs ${lane.requiredMirrorAngle}°).`;
  announce(`Lane ${lane.id} mirror ${shown} degrees`);
}

function getLevelTwoTargetIndex(diffSteps, tolSteps) {
  if (diffSteps < -2 * tolSteps) return 0;
  if (diffSteps < -tolSteps) return 1;
  if (diffSteps <= tolSteps) return 2;
  if (diffSteps <= 2 * tolSteps) return 3;
  return 4;
}

function loseSeal(lane, reason) {
  if (state.mode === "freeplay") {
    return;
  }
  state.seals = Math.max(0, state.seals - 1);
  state.shake = Math.max(state.shake, 0.25);
  lane.collisionFlash = 0.45;
  sound.sealBreak();
  updateHudDOM(true);
  if (lane.bounds) {
    spawnBurst(lane.bounds.seal.cx, lane.bounds.seal.cy, "#b33a2e", 14, 150);
  }
  if (state.seals === 0) {
    if (state.mode === "level1") {
      finishLevelOne(false, {
        title: "All wax seals shattered",
        desc: `${reason} No parchment seals remained.`,
      });
    } else if (state.mode === "level2") {
      finishLevelTwo(false, {
        title: "All wax seals shattered",
        desc: `${reason} Both lanes must stay within tolerance to preserve seals.`,
      });
    }
  }
}

function sortLane(laneIndex) {
  if (state.paused || state.finished) {
    return;
  }
  const lane = state.lanes[laneIndex];
  if (!lane || lane.part.phase !== "ready") {
    return;
  }
  startPressureIfNeeded();

  const diffSteps = Math.round((lane.jawSpacing - lane.part.width) / STEP_MM);
  const tolSteps = Math.round(lane.tolerance / STEP_MM);
  const diffMm = diffSteps * STEP_MM;
  lane.lastDifference = diffMm;

  let binIndex;
  let aligned = false;
  let sealLost = false;
  let sealReason = "";

  if (state.mode === "level2") {
    binIndex = getLevelTwoTargetIndex(diffSteps, tolSteps);
    const mirrorAngle = normAngle(lane.mirrorAngle);
    const mirrorAligned = mirrorAngle === lane.requiredMirrorAngle;
    aligned = binIndex === 2 && mirrorAligned;
    lane.counts[binIndex] += 1;
    lane.lastSortedBin = binIndex;

    if (aligned) {
      state.streak += 1;
      const bonus = state.streak > 1 ? Math.min(state.streak - 1, 4) * 50 : 0;
      const earned = POINTS_ALIGNED + bonus;
      const relief = state.streak >= 2 ? 2.0 : 1.5;
      lane.accurateSorts = Math.min(lane.accurateSorts + 1, L2_REQUIRED_PER_LANE);
      state.score += earned;
      state.pressureElapsed = Math.max(0, state.pressureElapsed - relief);
      sound.aligned(state.streak);
      lane.lastFeedback =
        `Aligned! ${diffMm >= 0 ? "+" : ""}${diffMm.toFixed(1)} mm · +${earned} pts` +
        (state.streak >= 2 ? ` (${state.streak}× streak)` : "");
      lane.lastFeedbackState = "match";
      lane.statusMessage = `Perfect! +${earned} pts & ${relief.toFixed(1)} s ink relief.`;
    } else if (binIndex === 2) {
      state.streak = 0;
      sound.miss();
      lane.lastFeedback = `Caliper OK (${diffMm >= 0 ? "+" : ""}${diffMm.toFixed(1)} mm), mirror ${mirrorAngle}° ≠ ${lane.requiredMirrorAngle}°`;
      lane.lastFeedbackState = "wide";
      lane.statusMessage = `Missed mirror angle (${mirrorAngle}° vs ${lane.requiredMirrorAngle}°).`;
    } else {
      state.streak = 0;
      const label = L2_BINS[binIndex];
      lane.lastFeedback = `${label}: ${diffMm > 0 ? "+" : ""}${diffMm.toFixed(1)} mm (tol ±${lane.tolerance.toFixed(1)})`;
      lane.lastFeedbackState = diffMm > 0 ? "wide" : "narrow";
      lane.statusMessage = `${label}! ${lane.jawColliding ? "Jaw contact! " : ""}Next part incoming.`;
      if (binIndex === 0 || binIndex === 4) {
        sealLost = true;
        sealReason = `A ${label.toLowerCase()} sort cracked a seal.`;
      } else {
        sound.miss();
      }
    }

    if (lane.inkOverlap && !state.finished) {
      state.pressureElapsed = Math.min(state.pressureDuration, state.pressureElapsed + 1.0);
      lane.statusMessage = `Ink smudge! +1 s pressure. ${lane.statusMessage}`;
    }
  } else {
    aligned = Math.abs(diffSteps) <= tolSteps;
    binIndex = aligned ? 1 : diffSteps < -tolSteps ? 0 : 2;
    lane.counts[binIndex] += 1;
    lane.lastSortedBin = binIndex;

    if (aligned) {
      state.streak += 1;
      const bonus = state.mode === "freeplay" && state.streak > 1 ? Math.min(state.streak - 1, 4) * 50 : 0;
      const earned = POINTS_ALIGNED + bonus;
      state.score += earned;
      sound.aligned(state.streak);
      lane.lastFeedback =
        `Aligned! ${diffMm >= 0 ? "+" : ""}${diffMm.toFixed(1)} mm · +${earned} pts` +
        (state.mode === "freeplay" && state.streak >= 2 ? ` (${state.streak}×)` : "");
      lane.lastFeedbackState = "match";
      lane.statusMessage =
        state.mode === "level1"
          ? `Sample aligned (+${earned} pts)!`
          : `Aligned! +${earned} pts. Next part incoming.`;
      if (state.mode === "level1") {
        state.completedSamples.add(state.activeSampleIndex);
      }
    } else {
      state.streak = 0;
      const side = binIndex === 0 ? "too narrow" : "too wide";
      lane.lastFeedback = `${L1_BINS[binIndex]}: ${diffMm > 0 ? "+" : ""}${diffMm.toFixed(1)} mm (${side})`;
      lane.lastFeedbackState = diffMm > 0 ? "wide" : "narrow";
      lane.statusMessage =
        state.mode === "level1"
          ? `Missed (${side}). Reloading sample for retry...`
          : `Sorted as ${L1_BINS[binIndex].toLowerCase()}. Next part incoming.`;
      if (state.mode === "level1") {
        sealLost = true;
        sealReason = `A mis-sorted tutorial sample cracked a seal.`;
      } else {
        sound.miss();
      }
    }
  }

  // Launch part animation into target bin.
  if (lane.bounds) {
    const partBox = getPartBox(lane);
    const binRect = lane.bounds.bins[binIndex];
    lane.part.sortStartX = partBox.x + partBox.w / 2;
    lane.part.sortStartY = partBox.y + partBox.h / 2;
    lane.part.sortTargetX = binRect.x + binRect.w / 2;
    lane.part.sortTargetY = binRect.y + binRect.h / 2;
    spawnBurst(
      aligned ? partBox.x + partBox.w / 2 : binRect.x + binRect.w / 2,
      aligned ? partBox.y + partBox.h / 2 : binRect.y + binRect.h / 2,
      aligned ? "#e8c45e" : "#b84333",
      aligned ? 18 : 10,
      aligned ? 160 : 105,
    );
  }
  lane.part.phase = "sorting";
  lane.part.animTime = 0;
  lane.part.animDuration = reducedMotionQuery.matches ? 0.01 : 0.48;

  updateHudDOM(true);
  announce(lane.lastFeedback);

  if (sealLost) {
    loseSeal(lane, sealReason);
    if (state.finished) {
      return;
    }
  }

  if (state.mode === "level1" && state.completedSamples.size === L1_SAMPLES.length) {
    finishLevelOne(true);
    return;
  }
  if (
    state.mode === "level2" &&
    state.lanes.every((l) => l.accurateSorts >= L2_REQUIRED_PER_LANE)
  ) {
    finishLevelTwo(true);
    return;
  }

  // Schedule auto-respawn (or retry in L1 tutorial) cleanly inside update(dt).
  if (state.mode === "level2") {
    lane.respawnTimer = 0.85 - 0.35 * state.pressure;
  } else if (state.mode === "freeplay") {
    lane.respawnTimer = 0.72;
  } else if (!aligned) {
    lane.retrySampleIndex = state.activeSampleIndex;
    lane.respawnTimer = 0.85;
  } else {
    // Advance smoothly to next unfinished tutorial sample.
    const nextIncomplete = L1_SAMPLES.findIndex((_, i) => !state.completedSamples.has(i));
    if (nextIncomplete !== -1) {
      lane.retrySampleIndex = nextIncomplete;
      lane.respawnTimer = 0.72;
    }
  }

  syncControlsFromState();
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return;
  }
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.viewW = rect.width;
  state.viewH = rect.height;
  canvas.width = Math.round(rect.width * state.dpr);
  canvas.height = Math.round(rect.height * state.dpr);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  computeAllBounds();
}

function computeLaneBounds(lane, x, y, w, h) {
  const padX = Math.max(14, Math.min(34, w * 0.045));
  const innerX = x + padX;
  const innerW = w - padX * 2;
  const isL2 = state.mode === "level2";

  // Top info / spec card
  const specH = Math.min(72, Math.max(54, h * 0.165));
  const specRect = { x: innerX, y: y + (isL2 ? 32 : 14), w: innerW, h: specH };

  // Mirror pivot (Level 2) positioned neatly between spec and caliper
  const mirrorCy = specRect.y + specRect.h + Math.max(30, h * 0.095);
  const mirror = isL2
    ? { cx: x + w / 2, cy: mirrorCy, r: Math.max(24, Math.min(34, h * 0.072)) }
    : { cx: x + w / 2, cy: specRect.y + specRect.h + 18, r: 0 };

  // Caliper beam centered in playfield
  const beamW = innerW * (isL2 ? 0.88 : 0.84);
  const beamX = x + (w - beamW) / 2;
  const beamH = Math.max(32, Math.min(44, h * 0.092));
  const binsH = Math.max(46, Math.min(62, h * 0.135));
  const binsY = y + h - binsH - (isL2 ? 12 : 16);

  const availTop = isL2 ? mirror.cy + mirror.r + 24 : specRect.y + specRect.h + 24;
  const availBot = binsY - 28;
  const beamY = clamp(availTop + (availBot - availTop) * 0.56, availTop + 42, availBot - beamH);
  const partH = Math.max(24, Math.min(36, h * 0.078));
  const partY = beamY - partH - 8;

  const jawW = Math.max(9, Math.min(13, beamW * 0.018));
  const jawTop = partY - 12;
  const jawH = beamY + beamH - jawTop + 6;
  const seal = {
    cx: x + w / 2,
    cy: partY - 22,
    r: Math.max(11, Math.min(15, h * 0.03)),
  };

  // Sorting bins
  const gap = isL2 ? 5 : 10;
  const binW = (innerW - gap * (lane.counts.length - 1)) / lane.counts.length;
  const bins = lane.counts.map((_, idx) => ({
    x: innerX + idx * (binW + gap),
    y: binsY,
    w: binW,
    h: binsH,
  }));

  lane.bounds = {
    laneRect: { x, y, w, h },
    specRect,
    mirror,
    beam: { x: beamX, y: beamY, w: beamW, h: beamH },
    partTrackY: partY,
    partH,
    jawW,
    jawTop,
    jawH,
    seal,
    bins,
    dragRect: {
      x: x + 6,
      y: partY - 28,
      w: w - 12,
      h: beamY + beamH - (partY - 28) + 12,
    },
  };
}

function computeAllBounds() {
  const w = state.viewW;
  const h = state.viewH;
  const framePad = 14;
  if (state.mode === "level2") {
    const gap = 14;
    const laneW = (w - framePad * 2 - gap) / 2;
    const laneH = h - framePad * 2;
    computeLaneBounds(state.lanes[0], framePad, framePad, laneW, laneH);
    computeLaneBounds(state.lanes[1], framePad + laneW + gap, framePad, laneW, laneH);
  } else {
    computeLaneBounds(state.lanes[0], framePad, framePad, w - framePad * 2, h - framePad * 2);
  }
}

function getJawBoxes(lane) {
  const b = lane.bounds;
  const centerX = b.beam.x + b.beam.w / 2;
  const halfGap = (lane.jawSpacing / MAX_MM) * (b.beam.w / 2);
  return {
    left: { x: centerX - halfGap - b.jawW, y: b.jawTop, w: b.jawW, h: b.jawH },
    right: { x: centerX + halfGap, y: b.jawTop, w: b.jawW, h: b.jawH },
  };
}

function getPartBox(lane) {
  const b = lane.bounds;
  const pw = (lane.part.width / MAX_MM) * b.beam.w;
  const centerX = b.beam.x + b.beam.w / 2;
  let offsetX = 0;

  if (lane.part.phase === "arriving") {
    const t = clamp(lane.part.animTime / lane.part.animDuration, 0, 1);
    const travel = b.laneRect.w * 0.68 + pw;
    offsetX = lane.part.fromDir * travel * (1 - easeOutCubic(t));
  }

  return {
    x: centerX - pw / 2 + offsetX,
    y: b.partTrackY,
    w: pw,
    h: b.partH,
  };
}

function getBlotCircle(seed) {
  const cx = seed.nx * state.viewW;
  const cy = seed.ny * state.viewH;
  const growth = Math.pow(state.pressure, 1.35);
  const pulse =
    state.pressure >= 0.75
      ? 1 + 0.16 * Math.sin(state.time * 4.2 + seed.phase)
      : 1 + 0.04 * Math.sin(state.time * 1.6 + seed.phase);
  const r = (seed.base + (seed.max - seed.base) * growth) * pulse;
  return { cx, cy, r };
}

function update(dt) {
  state.time += dt;
  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - dt);
  }

  if (state.paused) {
    return;
  }

  // Advance pressure / marginalia ink timer.
  if (state.pressureStarted && !state.finished && state.mode !== "freeplay") {
    state.pressureElapsed = Math.min(state.pressureDuration, state.pressureElapsed + dt);
    state.pressure = state.pressureElapsed / state.pressureDuration;

    if (state.pressure >= 0.75 && state.pressure < 1) {
      state.inkWarningTimer -= dt;
      if (state.inkWarningTimer <= 0) {
        state.inkWarningTimer = 2.4;
        sound.inkPulse();
      }
    }

    if (state.pressure >= 1) {
      if (state.mode === "level1") {
        finishLevelOne(false, {
          title: "The marginalia ink began cycling",
          desc: `You aligned ${state.completedSamples.size} of ${L1_SAMPLES.length} practice samples before the ink reached 100%.`,
        });
      } else if (state.mode === "level2") {
        finishLevelTwo(false, {
          title: "The ink overwhelmed the sorting hall",
          desc: `Time expired before both lanes reached ${L2_REQUIRED_PER_LANE} accurate sorts.`,
        });
      }
    }
  }

  // Update each lane's mirror easing, part animations, live AABB collisions, and respawns.
  state.lanes.forEach((lane) => {
    const angleDiff = lane.mirrorAngle - lane.visualMirrorAngle;
    if (Math.abs(angleDiff) > 0.1) {
      lane.visualMirrorAngle += angleDiff * Math.min(1, dt * 14);
    } else {
      lane.visualMirrorAngle = lane.mirrorAngle;
    }

    if (lane.collisionFlash > 0) {
      lane.collisionFlash = Math.max(0, lane.collisionFlash - dt);
    }

    // Part animation state machine
    if (lane.part.phase === "arriving") {
      lane.part.animTime += dt;
      if (lane.part.animTime >= lane.part.animDuration) {
        lane.part.phase = "ready";
        lane.part.alpha = 1;
        lane.part.scale = 1;
        lane.statusMessage =
          state.mode === "level2"
            ? `${lane.part.label} ready · mirror needs ${lane.requiredMirrorAngle}°`
            : `${lane.part.label} ready at the jaws.`;
        syncControlsFromState();
      }
    } else if (lane.part.phase === "sorting") {
      lane.part.animTime += dt;
      const t = clamp(lane.part.animTime / lane.part.animDuration, 0, 1);
      lane.part.scale = 1 - 0.72 * easeInCubic(t);
      lane.part.alpha = 1 - 0.45 * t;
      if (t >= 1) {
        lane.part.phase = "hidden";
      }
    }

    // Live AABB collision checks against jaws & encroaching ink blots
    if (lane.bounds && (lane.part.phase === "arriving" || lane.part.phase === "ready")) {
      const partBox = getPartBox(lane);
      const jaws = getJawBoxes(lane);
      const tolPx = (lane.tolerance / MAX_MM) * lane.bounds.beam.w * 0.5;
      const tightLeft = {
        x: jaws.left.x,
        y: jaws.left.y,
        w: Math.max(2, jaws.left.w - tolPx),
        h: jaws.left.h,
      };
      const tightRight = {
        x: jaws.right.x + tolPx,
        y: jaws.right.y,
        w: Math.max(2, jaws.right.w - tolPx),
        h: jaws.right.h,
      };
      lane.jawColliding = intersectsAABB(partBox, tightLeft) || intersectsAABB(partBox, tightRight);

      lane.inkOverlap =
        state.pressure >= 0.75 &&
        INK_BLOT_SEEDS.some((seed) => {
          const blot = getBlotCircle(seed);
          const blotBox = { x: blot.cx - blot.r * 0.65, y: blot.cy - blot.r * 0.65, w: blot.r * 1.3, h: blot.r * 1.3 };
          return intersectsAABB(partBox, blotBox);
        });
    } else {
      lane.jawColliding = false;
      lane.inkOverlap = false;
    }

    // Auto-respawn timer
    if (!state.finished && lane.respawnTimer > 0) {
      lane.respawnTimer -= dt;
      if (lane.respawnTimer <= 0) {
        lane.respawnTimer = 0;
        if (state.mode === "level1" && lane.retrySampleIndex !== null) {
          const idx = lane.retrySampleIndex;
          lane.retrySampleIndex = null;
          selectLessonSample(idx);
        } else {
          spawnPart(lane, null);
          syncControlsFromState();
        }
      }
    }
  });

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      state.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 240 * dt;
  }

  updateHudDOM(false);
}

function drawRoundedRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBackground() {
  const w = state.viewW;
  const h = state.viewH;
  const isL2 = state.mode === "level2";

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.12, 20, w * 0.5, h * 0.55, Math.max(w, h) * 0.85);
  if (isL2) {
    bg.addColorStop(0, "#f5ecd9");
    bg.addColorStop(0.55, "#e2d4be");
    bg.addColorStop(1, "#c8b79f");
  } else {
    bg.addColorStop(0, "#fbf3df");
    bg.addColorStop(0.55, "#eddcb8");
    bg.addColorStop(1, "#d8c196");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle manuscript ruling lines
  ctx.strokeStyle = isL2 ? "rgba(92, 72, 94, 0.06)" : "rgba(121, 87, 53, 0.07)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 26; y < h; y += 26) {
    ctx.moveTo(12, y);
    ctx.lineTo(w - 12, y);
  }
  ctx.stroke();

  // Outer manuscript border & corner dots
  ctx.strokeStyle = isL2 ? "#6f5873" : "#8b6339";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.strokeStyle = isL2 ? "rgba(111, 88, 115, 0.35)" : "rgba(139, 99, 57, 0.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  // Marginalia ink blot hazards creeping inward
  const inkAlpha = 0.09 + 0.34 * state.pressure;
  const cyclingPulse =
    state.pressure >= 0.75 ? 0.5 + 0.5 * Math.sin(state.time * 4.2) : 0;
  INK_BLOT_SEEDS.forEach((seed) => {
    const blot = getBlotCircle(seed);
    const grad = ctx.createRadialGradient(blot.cx, blot.cy, blot.r * 0.15, blot.cx, blot.cy, blot.r);
    if (state.pressure >= 0.75) {
      grad.addColorStop(0, `rgba(68, 22, 24, ${inkAlpha + 0.18 * cyclingPulse})`);
      grad.addColorStop(0.65, `rgba(48, 28, 28, ${inkAlpha * 0.55})`);
      grad.addColorStop(1, "rgba(48, 28, 28, 0)");
    } else {
      grad.addColorStop(0, `rgba(55, 39, 26, ${inkAlpha})`);
      grad.addColorStop(0.6, `rgba(74, 52, 34, ${inkAlpha * 0.45})`);
      grad.addColorStop(1, "rgba(74, 52, 34, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(blot.cx, blot.cy, blot.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Fading vertical marginalia inscriptions
  const textAlpha = Math.max(0.14, 1 - state.pressure * 0.86) *
    (state.pressure >= 0.75 ? 0.55 + 0.45 * Math.sin(state.time * 4.8) : 1);
  ctx.save();
  ctx.fillStyle = isL2
    ? `rgba(82, 60, 86, ${textAlpha.toFixed(2)})`
    : `rgba(110, 76, 44, ${textAlpha.toFixed(2)})`;
  ctx.font = 'italic 10px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  MARGINALIA_PHRASES.forEach((phrase) => {
    ctx.save();
    const px = phrase.side === "left" ? 21 : w - 21;
    const py = h * phrase.yRatio;
    ctx.translate(px, py);
    ctx.rotate(phrase.side === "left" ? -Math.PI / 2 : Math.PI / 2);
    ctx.fillText(phrase.text, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

function drawWaxSeal(cx, cy, r, broken, labelText) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  if (broken) {
    grad.addColorStop(0, "#7f6b5d");
    grad.addColorStop(1, "#4d3e34");
  } else {
    grad.addColorStop(0, "#d75a47");
    grad.addColorStop(0.65, "#9c2f24");
    grad.addColorStop(1, "#661b15");
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = broken ? "#43342c" : "#561611";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 224, 198, 0.38)";
  ctx.lineWidth = 1;
  ctx.stroke();

  if (labelText) {
    ctx.fillStyle = "#fce7cf";
    ctx.font = `bold ${Math.max(8, Math.round(r * 0.85))}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(labelText, cx, cy + 0.5);
  }
  ctx.restore();
}

function drawMirrorPanel(lane) {
  const { cx, cy, r } = lane.bounds.mirror;
  const shownAngle = normAngle(lane.mirrorAngle);
  const isAligned = shownAngle === lane.requiredMirrorAngle;
  const rad = (lane.visualMirrorAngle * Math.PI) / 180;
  const targetRad = (lane.requiredMirrorAngle * Math.PI) / 180;

  ctx.save();
  // Target angle dashed guide ring
  ctx.strokeStyle = "rgba(98, 80, 95, 0.35)";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Target notch marker on ring
  const tx = cx + Math.cos(targetRad - Math.PI / 2) * (r + 6);
  const ty = cy + Math.sin(targetRad - Math.PI / 2) * (r + 6);
  ctx.fillStyle = isAligned ? "#3f6a28" : "#9d3a2c";
  ctx.beginPath();
  ctx.arc(tx, ty, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Illuminated reflection beam emanating from mirror
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rad - Math.PI / 2);
  const beamGrad = ctx.createLinearGradient(0, 0, r * 1.9, 0);
  if (isAligned) {
    beamGrad.addColorStop(0, "rgba(116, 178, 72, 0.55)");
    beamGrad.addColorStop(1, "rgba(116, 178, 72, 0)");
  } else {
    beamGrad.addColorStop(0, "rgba(235, 198, 108, 0.48)");
    beamGrad.addColorStop(1, "rgba(235, 198, 108, 0)");
  }
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(r * 1.9, -11);
  ctx.lineTo(r * 1.9, 11);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();

  // Rotating glass mirror plate
  const plateGrad = ctx.createLinearGradient(-5, -r * 0.85, 5, r * 0.85);
  plateGrad.addColorStop(0, "#fdfdf2");
  plateGrad.addColorStop(0.35, "#a6c6c4");
  plateGrad.addColorStop(0.6, "#f7f1de");
  plateGrad.addColorStop(1, "#7b6c88");
  ctx.fillStyle = plateGrad;
  ctx.strokeStyle = isAligned ? "#3f6a28" : "#544158";
  ctx.lineWidth = isAligned ? 2.5 : 1.7;
  drawRoundedRect(-5, -r * 0.82, 10, r * 1.64, 2);
  ctx.fill();
  ctx.stroke();

  // Brass pointer tip
  ctx.fillStyle = isAligned ? "#3f6a28" : "#c89e47";
  ctx.beginPath();
  ctx.moveTo(r * 0.85, 0);
  ctx.lineTo(6, -5);
  ctx.lineTo(6, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Pivot center cap
  ctx.fillStyle = isAligned ? "#3f6a28" : "#705337";
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Compact angle label right beside the mirror
  ctx.textBaseline = "middle";
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillStyle = isAligned ? "#355a20" : "#5e4a62";
  ctx.textAlign = "right";
  ctx.fillText(`Panel ${shownAngle}°`, cx - r - 14, cy);
  ctx.textAlign = "left";
  ctx.fillStyle = isAligned ? "#355a20" : "#8f3428";
  ctx.fillText(`Target ${lane.requiredMirrorAngle}°`, cx + r + 14, cy);
  ctx.restore();
}

function drawPartShape(part, x, y, w, h, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, part.c1);
  grad.addColorStop(0.5, part.c2);
  grad.addColorStop(1, part.c3);

  ctx.shadowColor = "rgba(50, 32, 16, 0.25)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;

  if (part.shape === "rod") {
    drawRoundedRect(x, y, w, h, h / 2);
  } else if (part.shape === "hexagon") {
    const inset = Math.min(w * 0.14, h * 0.45);
    ctx.beginPath();
    ctx.moveTo(x + inset, y);
    ctx.lineTo(x + w - inset, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - inset, y + h);
    ctx.lineTo(x + inset, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  } else {
    drawRoundedRect(x, y, w, h, 2);
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = part.border;
  ctx.stroke();

  // Top specular highlight
  ctx.fillStyle = "rgba(255, 245, 210, 0.3)";
  ctx.fillRect(x + Math.max(3, w * 0.06), y + 3, Math.max(0, w * 0.88 - 2), 3);
  ctx.restore();
}

function drawLane(lane, index) {
  const b = lane.bounds;
  if (!b) {
    return;
  }
  const isL2 = state.mode === "level2";
  const isActive = index === state.activeLaneIndex;
  const r = b.laneRect;

  // Lane card surface in Level 2
  if (isL2) {
    ctx.save();
    ctx.fillStyle = isActive ? "rgba(255, 249, 232, 0.5)" : "rgba(232, 220, 198, 0.35)";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.lineWidth = isActive ? 2.5 : 1;
    ctx.strokeStyle = isActive ? "#5a4261" : "rgba(111, 88, 115, 0.45)";
    ctx.strokeRect(r.x, r.y, r.w, r.h);

    // Lane header tag
    ctx.fillStyle = isActive ? "#4a3351" : "#76617b";
    ctx.fillRect(r.x, r.y, r.w, 24);
    ctx.fillStyle = "#f7ecd6";
    ctx.font = 'bold 11px Georgia, "Times New Roman", serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`LANE ${lane.id} · ${lane.title.toUpperCase()}`, r.x + 12, r.y + 12);
    ctx.textAlign = "right";
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillText(
      `${isActive ? "ACTIVE · " : ""}${lane.accurateSorts}/${L2_REQUIRED_PER_LANE} ALIGNED`,
      r.x + r.w - 12,
      r.y + 12,
    );
    ctx.restore();
  }

  // Spec card (read-only stamped specification — fades gently at very high pressure)
  const sr = b.specRect;
  ctx.save();
  ctx.fillStyle = isL2 ? "#f6ecda" : "#f8eed6";
  ctx.strokeStyle = isL2 ? "#87728c" : "#9c754b";
  ctx.lineWidth = 1.25;
  ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
  ctx.strokeRect(sr.x, sr.y, sr.w, sr.h);

  const specAlpha = isL2 && state.pressure > 0.65 ? clamp(1 - (state.pressure - 0.65) * 0.9, 0.65, 1) : 1;
  ctx.fillStyle = `rgba(73, 49, 31, ${specAlpha})`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText(isL2 ? "TARGET SPEC (READ-ONLY)" : "INCOMING PART SPEC", sr.x + 12, sr.y + 9);
  ctx.font = `bold ${isL2 ? 17 : 20}px "Courier New", monospace`;
  ctx.fillText(`${lane.part.width.toFixed(1)} mm  ±${lane.tolerance.toFixed(1)}`, sr.x + 12, sr.y + 23);

  ctx.textAlign = "right";
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = isL2 ? "#4a3351" : "#624328";
  ctx.fillText(lane.part.label, sr.x + sr.w - 12, sr.y + 9);

  // Post-sort feedback line
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle =
    lane.lastFeedbackState === "match"
      ? "#375e21"
      : lane.lastFeedbackState === "wide" || lane.lastFeedbackState === "narrow"
        ? "#923225"
        : "#785d40";
  ctx.fillText(lane.lastFeedback, sr.x + sr.w - 12, sr.y + 29);

  ctx.textAlign = "left";
  ctx.font = 'italic 10px Georgia, serif';
  ctx.fillStyle = lane.jawColliding ? "#a33322" : "#785d40";
  const statusLine = lane.jawColliding ? "⚠ Jaw contact detected!" : lane.statusMessage;
  ctx.fillText(statusLine, sr.x + 12, sr.y + sr.h - 17);
  ctx.restore();

  // Mirror panel (Level 2)
  if (isL2) {
    drawMirrorPanel(lane);
  }

  // Center guide dashed line & track
  const centerX = b.beam.x + b.beam.w / 2;
  ctx.save();
  ctx.strokeStyle = "rgba(139, 99, 57, 0.35)";
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(b.laneRect.x + 10, b.partTrackY + b.partH / 2);
  ctx.lineTo(b.laneRect.x + b.laneRect.w - 10, b.partTrackY + b.partH / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(centerX, b.partTrackY - 22);
  ctx.lineTo(centerX, b.beam.y + b.beam.h + 8);
  ctx.strokeStyle = "rgba(139, 99, 57, 0.25)";
  ctx.stroke();
  ctx.restore();

  // Caliper beam
  const beam = b.beam;
  ctx.save();
  const beamGrad = ctx.createLinearGradient(beam.x, beam.y, beam.x, beam.y + beam.h);
  beamGrad.addColorStop(0, "#e4cd97");
  beamGrad.addColorStop(0.48, "#b7965d");
  beamGrad.addColorStop(1, "#d5bc83");
  ctx.shadowColor = "rgba(55, 36, 18, 0.24)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = beamGrad;
  ctx.fillRect(beam.x, beam.y, beam.w, beam.h);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#694d31";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(beam.x, beam.y, beam.w, beam.h);

  // Exact dynamic ruler ticks matching [0..100] width symmetrically
  ctx.strokeStyle = "#3f2a17";
  ctx.fillStyle = "#3f2a17";
  ctx.font = `bold ${isL2 ? 9 : 10}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const stepMm = isL2 && beam.w < 340 ? 2 : 1;
  for (let mm = 0; mm <= 100; mm += stepMm) {
    const tx = beam.x + (mm / 100) * beam.w;
    const isMajor = mm % 10 === 0;
    const isMid = mm % 5 === 0;
    ctx.lineWidth = isMajor ? 1.5 : 0.85;
    ctx.globalAlpha = isMajor ? 1 : isMid ? 0.72 : 0.42;
    ctx.beginPath();
    ctx.moveTo(tx, beam.y + 1);
    ctx.lineTo(tx, beam.y + (isMajor ? 15 : isMid ? 11 : 7));
    ctx.stroke();
    if (isMajor && (!isL2 || mm % 20 === 0 || mm === 50)) {
      ctx.globalAlpha = 1;
      ctx.fillText(String(mm), tx, beam.y + 17);
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Incoming part (drawn BEFORE jaws so jaws clasp realistically on top!)
  if (lane.part.phase === "arriving" || lane.part.phase === "ready") {
    const partBox = getPartBox(lane);
    drawPartShape(lane.part, partBox.x, partBox.y, partBox.w, partBox.h, lane.part.alpha);
  } else if (lane.part.phase === "sorting") {
    const t = easeInCubic(clamp(lane.part.animTime / lane.part.animDuration, 0, 1));
    const pw = (lane.part.width / MAX_MM) * beam.w * lane.part.scale;
    const ph = b.partH * lane.part.scale;
    const cx = lane.part.sortStartX + (lane.part.sortTargetX - lane.part.sortStartX) * t;
    const cy = lane.part.sortStartY + (lane.part.sortTargetY - lane.part.sortStartY) * t - Math.sin(t * Math.PI) * 32;
    drawPartShape(lane.part, cx - pw / 2, cy - ph / 2, pw, ph, lane.part.alpha);
  }

  // Caliper jaws (above part!)
  const jaws = getJawBoxes(lane);
  const drawJaw = (box, isLeft) => {
    ctx.save();
    const jGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y);
    jGrad.addColorStop(0, lane.jawColliding ? "#9e3425" : "#7c5a35");
    jGrad.addColorStop(0.5, lane.jawColliding ? "#ec8a6d" : "#e3c88c");
    jGrad.addColorStop(1, lane.jawColliding ? "#8d2d20" : "#7c5a35");
    ctx.fillStyle = jGrad;
    ctx.strokeStyle = lane.jawColliding ? "#6e1c13" : "#4f371f";
    ctx.lineWidth = 1.25;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    // Top shoulder flange
    const flangeW = isL2 ? 16 : 22;
    const fx = isLeft ? box.x - flangeW + box.w : box.x;
    ctx.fillRect(fx, box.y, flangeW, 6);
    ctx.strokeRect(fx, box.y, flangeW, 6);

    // Vernier needle on bottom collar
    const needleX = isLeft ? box.x + box.w : box.x;
    ctx.strokeStyle = lane.jawColliding ? "#b32a1d" : "#8e2d23";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(needleX, beam.y - 2);
    ctx.lineTo(needleX, beam.y + beam.h + 4);
    ctx.stroke();
    ctx.restore();
  };
  drawJaw(jaws.left, true);
  drawJaw(jaws.right, false);

  // Parchment-seal collar emblem above caliper
  drawWaxSeal(b.seal.cx, b.seal.cy, b.seal.r, state.seals === 0, lane.id);

  // Live jaw readout pill below beam
  ctx.save();
  const readoutW = isL2 ? 96 : 112;
  const readoutH = 22;
  const readoutX = centerX - readoutW / 2;
  const readoutY = beam.y + beam.h + 6;
  ctx.fillStyle = "#3f3023";
  ctx.strokeStyle = "#8a6842";
  ctx.lineWidth = 1;
  ctx.fillRect(readoutX, readoutY, readoutW, readoutH);
  ctx.strokeRect(readoutX, readoutY, readoutW, readoutH);
  ctx.fillStyle = "#f4e6bf";
  ctx.font = `bold ${isL2 ? 11 : 12}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${lane.jawSpacing.toFixed(1)} mm`, centerX, readoutY + readoutH / 2 + 0.5);
  ctx.restore();

  // Collision red border flash on jaw-contact / seal-break
  if (lane.collisionFlash > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(176, 48, 34, ${(lane.collisionFlash * 1.4).toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    ctx.restore();
  }

  // Sorting trays
  const labels = isL2 ? L2_BINS : L1_BINS;
  const alignedIdx = isL2 ? 2 : 1;
  b.bins.forEach((bin, i) => {
    const isHit = i === lane.lastSortedBin;
    const isAlignedBin = i === alignedIdx;
    ctx.save();
    if (isHit) {
      ctx.fillStyle = isAlignedBin ? "#dcebc4" : "#f1d6c9";
      ctx.strokeStyle = isAlignedBin ? "#426a26" : "#9c392a";
      ctx.lineWidth = 2;
    } else {
      ctx.fillStyle = isAlignedBin ? "rgba(232, 240, 214, 0.72)" : "rgba(244, 232, 202, 0.85)";
      ctx.strokeStyle = isAlignedBin ? "rgba(76, 101, 45, 0.6)" : "#a78252";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 3]);
    }
    ctx.fillRect(bin.x, bin.y, bin.w, bin.h);
    ctx.strokeRect(bin.x, bin.y, bin.w, bin.h);
    ctx.setLineDash([]);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isHit ? (isAlignedBin ? "#2f531a" : "#7c2a1f") : "#644b33";
    ctx.font = `bold ${isL2 ? 10 : 11}px Georgia, serif`;
    ctx.fillText(labels[i], bin.x + bin.w / 2, bin.y + bin.h * 0.36);

    ctx.font = `bold ${isL2 ? 15 : 16}px "Courier New", monospace`;
    ctx.fillText(String(lane.counts[i]), bin.x + bin.w / 2, bin.y + bin.h * 0.7);
    ctx.restore();
  });
}

function drawParticles() {
  state.particles.forEach((p) => {
    const alpha = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function render() {
  if (!state.viewW || !state.viewH) {
    return;
  }
  ctx.save();
  if (state.shake > 0 && !reducedMotionQuery.matches) {
    const mag = state.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground();
  state.lanes.forEach((lane, idx) => drawLane(lane, idx));
  if (state.mode === "level2" && state.coupledMirrors && state.lanes[0].bounds && state.lanes[1].bounds) {
    const mA = state.lanes[0].bounds.mirror;
    const mB = state.lanes[1].bounds.mirror;
    ctx.save();
    ctx.strokeStyle = "rgba(130, 82, 148, 0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(mA.cx + mA.r + 6, mA.cy);
    ctx.lineTo(mB.cx - mB.r - 6, mB.cy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  drawParticles();
  ctx.restore();
}

function loop(now) {
  if (!state.lastFrameTime) {
    state.lastFrameTime = now;
  }
  const dt = Math.min((now - state.lastFrameTime) / 1000, 0.05);
  state.lastFrameTime = now;
  update(dt);
  render();
  window.requestAnimationFrame(loop);
}

// Pointer interaction on canvas
function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function pointerToJawSpacing(lane, px) {
  const b = lane.bounds;
  const centerX = b.beam.x + b.beam.w / 2;
  const frac = clamp((Math.abs(px - centerX) * 2) / b.beam.w, 0, 1);
  return roundToStep(frac * MAX_MM);
}

function handleCanvasPointerDown(event) {
  if (state.paused || state.finished || !event.isPrimary || event.button !== 0) {
    return;
  }
  const { x, y } = getCanvasCoords(event);

  for (let i = 0; i < state.lanes.length; i += 1) {
    const lane = state.lanes[i];
    const b = lane.bounds;
    if (!b || !pointInRect(x, y, b.laneRect)) {
      continue;
    }

    state.activeLaneIndex = i;
    syncControlsFromState();

    // Click mirror panel to rotate +45°
    if (state.mode === "level2") {
      const dx = x - b.mirror.cx;
      const dy = y - b.mirror.cy;
      if (Math.hypot(dx, dy) <= b.mirror.r + 12) {
        toggleMirrorForLane(i);
        return;
      }
    }

    // Click sorting trays to sort immediately
    if (b.bins.some((bin) => pointInRect(x, y, bin))) {
      sortLane(i);
      return;
    }

    // Otherwise drag caliper jaws directly
    if (pointInRect(x, y, b.dragRect)) {
      state.draggingLaneIndex = i;
      state.draggingPointerId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      setLaneJawSpacing(lane, pointerToJawSpacing(lane, x));
      return;
    }
  }
}

function handleCanvasPointerMove(event) {
  const { x, y } = getCanvasCoords(event);

  if (state.draggingPointerId === event.pointerId && state.draggingLaneIndex >= 0) {
    const lane = state.lanes[state.draggingLaneIndex];
    if (lane && lane.bounds) {
      setLaneJawSpacing(lane, pointerToJawSpacing(lane, x));
    }
    canvas.style.cursor = "grabbing";
    return;
  }

  let cursor = "default";
  for (let i = 0; i < state.lanes.length; i += 1) {
    const b = state.lanes[i].bounds;
    if (!b || !pointInRect(x, y, b.laneRect)) {
      continue;
    }
    if (
      state.mode === "level2" &&
      Math.hypot(x - b.mirror.cx, y - b.mirror.cy) <= b.mirror.r + 12
    ) {
      cursor = "pointer";
    } else if (b.bins.some((bin) => pointInRect(x, y, bin))) {
      cursor = "pointer";
    } else if (pointInRect(x, y, b.dragRect)) {
      cursor = "ew-resize";
    }
  }
  canvas.style.cursor = cursor;
}

function handleCanvasPointerEnd(event) {
  if (state.draggingPointerId !== event.pointerId) {
    return;
  }
  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
  state.draggingPointerId = null;
  state.draggingLaneIndex = -1;
}

// Keyboard shortcuts
function handleKeyDown(event) {
  if (event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }
  const key = event.key.toLowerCase();

  if (event.key === "Escape" && state.paused) {
    event.preventDefault();
    resumeGame();
    return;
  }
  if (key === "r" && !event.repeat) {
    event.preventDefault();
    restartCurrentLevel();
    return;
  }
  if (key === "p" && !event.repeat && !state.finished) {
    event.preventDefault();
    if (state.paused) {
      resumeGame();
    } else {
      pauseGame();
    }
    return;
  }

  if (state.paused || state.finished) {
    return;
  }

  if (state.mode === "level2" && (key === "q" || key === "e" || event.key === "Tab")) {
    event.preventDefault();
    state.activeLaneIndex = state.activeLaneIndex === 0 ? 1 : 0;
    syncControlsFromState();
    return;
  }
  if (state.mode === "level2" && (key === "f" || key === "m") && !event.repeat) {
    event.preventDefault();
    toggleMirrorForLane(state.activeLaneIndex);
    return;
  }

  const lane = getActiveLane();
  const fine = event.shiftKey ? 1.0 : STEP_MM;
  let handled = true;

  switch (event.key) {
    case "ArrowRight":
    case "d":
    case "D":
      setLaneJawSpacing(lane, lane.jawSpacing + fine);
      break;
    case "ArrowLeft":
    case "a":
    case "A":
      setLaneJawSpacing(lane, lane.jawSpacing - fine);
      break;
    case "ArrowUp":
    case "PageUp":
      setLaneJawSpacing(lane, lane.jawSpacing + 1.0);
      break;
    case "ArrowDown":
    case "PageDown":
      setLaneJawSpacing(lane, lane.jawSpacing - 1.0);
      break;
    case "Home":
      setLaneJawSpacing(lane, MIN_MM);
      break;
    case "End":
      setLaneJawSpacing(lane, MAX_MM);
      break;
    case " ":
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      if (!event.repeat) {
        sortLane(state.activeLaneIndex);
      }
      break;
    case "Enter":
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      if (!event.repeat) {
        sortLane(state.activeLaneIndex);
      }
      break;
    default:
      handled = false;
  }

  if (handled) {
    event.preventDefault();
  }
}

// Wire DOM events
measurementControl.addEventListener("input", () => {
  setLaneJawSpacing(getActiveLane(), Number(measurementControl.value));
});
sortPartButton.addEventListener("click", () => sortLane(state.activeLaneIndex));
lessonPartButtons.forEach((btn) => {
  btn.addEventListener("click", () => selectLessonSample(Number(btn.dataset.lessonPart)));
});
selectLaneButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.activeLaneIndex = Number(btn.dataset.selectLane);
    syncControlsFromState();
  });
});
generatePartButton.addEventListener("click", () => {
  if (state.mode === "freeplay" && !state.paused && !state.finished) {
    spawnPart(state.lanes[0], null);
    syncControlsFromState();
  }
});
toggleMirrorButton.addEventListener("click", () => toggleMirrorForLane(state.activeLaneIndex));
toggleCoupledButton.addEventListener("click", () => {
  if (state.finished) {
    return;
  }
  state.coupledMirrors = !state.coupledMirrors;
  sound.mirror(state.coupledMirrors);
  syncControlsFromState();
  announce(`Coupled mirrors ${state.coupledMirrors ? "enabled" : "disabled"}`);
});
levelTwoEntryButton.addEventListener("click", setupLevelTwo);
returnLevelOneButton.addEventListener("click", () => setupLevelOne(false));

enterLevelTwoButton.addEventListener("click", setupLevelTwo);
continueFreePlayButton.addEventListener("click", enterFreePlay);
restartLevelButton.addEventListener("click", () => setupLevelOne(false));
restartLevelTwoButton.addEventListener("click", setupLevelTwo);
returnLevelOneFromResultButton.addEventListener("click", () => setupLevelOne(false));
levelCompletionDialog.addEventListener("cancel", (e) => e.preventDefault());
levelTwoResultDialog.addEventListener("cancel", (e) => e.preventDefault());

toggleSoundButton.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  toggleSoundButton.setAttribute("aria-pressed", String(state.soundEnabled));
  toggleSoundButton.textContent = state.soundEnabled ? "Sound on" : "Sound off";
  toggleSoundButton.setAttribute("aria-label", state.soundEnabled ? "Mute sound effects" : "Enable sound effects");
  if (state.soundEnabled) {
    sound.tick();
  }
});
pauseGameButton.addEventListener("click", () => (state.paused ? resumeGame() : pauseGame()));
restartGameButton.addEventListener("click", restartCurrentLevel);
resumeGameButton.addEventListener("click", resumeGame);
restartFromPauseButton.addEventListener("click", restartCurrentLevel);
pauseDialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  resumeGame();
});

canvas.addEventListener("pointerdown", handleCanvasPointerDown);
canvas.addEventListener("pointermove", handleCanvasPointerMove);
canvas.addEventListener("pointerup", handleCanvasPointerEnd);
canvas.addEventListener("pointercancel", handleCanvasPointerEnd);
document.addEventListener("keydown", handleKeyDown);

if (typeof ResizeObserver === "function") {
  const observer = new ResizeObserver(resizeCanvas);
  observer.observe(canvas);
} else {
  window.addEventListener("resize", resizeCanvas);
}

setupLevelOne(false);
window.requestAnimationFrame(loop);
