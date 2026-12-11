// G1153 - CHRONICLE CALIPER
// Single-screen 2D HTML5 Canvas Action-Puzzle

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 600;
const pixelRatio = window.devicePixelRatio || 1;

canvas.width = GAME_WIDTH * pixelRatio;
canvas.height = GAME_HEIGHT * pixelRatio;
ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

// DOM UI
const screen = document.getElementById("screen");
const titleEl = document.getElementById("panel-title");
const messageEl = document.getElementById("panel-copy");
const mainButton = document.getElementById("main-button");
const level2Button = document.getElementById("level2-button");
const restartButton = document.getElementById("restart-button");

// Layout constants
const CALIPER_ORIGIN_X = 270;
const SCALE_PX_PER_UNIT = 2.4; // 1:1 visual match between jaw gap and piece width
const MIN_JAW = 15;
const MAX_JAW = 100;
const LANE_Y_LEVEL1 = 292;
const LANE_Y_LEVEL2 = [232, 344];
const INSPECTION_ZONE_START = 235;
const INSPECTION_ZONE_END = 420;
const INK_BASE_X = 720;

// Interactive canvas hitboxes (updated during draw/layout)
const UI_RECTS = {
  lane0: { x: 185, y: 185, w: 375, h: 98 },
  lane1: { x: 185, y: 297, w: 375, h: 98 },
  mirrorSwitch: { x: 755, y: 252, w: 155, h: 52 },
  sortButton: { x: 755, y: 428, w: 155, h: 54 },
  caliperTrack: { x: CALIPER_ORIGIN_X, y: 416, w: MAX_JAW * SCALE_PX_PER_UNIT + 20, h: 66 }
};

// Audio (lazy-resumed on user gesture)
let audioContext = null;
function ensureAudio() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioContext = new AudioCtx();
  }
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
}

function playSound(frequency, duration, type = "sine", volume = 0.08) {
  if (!audioContext || audioContext.state !== "running") return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioContext.currentTime);
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.start();
  osc.stop(audioContext.currentTime + duration);
}

// Level definitions
const LEVEL_CONFIGS = {
  1: {
    name: "LEVEL 1 • TUTORIAL ROOM",
    timeLimit: 95,
    tolerance: 2,
    partSpeed: 54,
    inkRate: 2.4, // % per second once cycling begins
    tutorialCount: 3, // First 3 parts pause marginalia ink cycling
    queue: [
      { target: 30, lane: 0 },
      { target: 45, lane: 0 },
      { target: 60, lane: 0 },
      { target: 35, lane: 0 },
      { target: 70, lane: 0 },
      { target: 50, lane: 0 },
      { target: 25, lane: 0 },
      { target: 80, lane: 0 },
      { target: 40, lane: 0 },
      { target: 65, lane: 0 }
    ]
  },
  2: {
    name: "LEVEL 2 • SPLIT-LANE ARCHIVE",
    timeLimit: 110,
    tolerance: 2,
    partSpeed: 74,
    inkRate: 3.4,
    tutorialCount: 0,
    queue: [
      { target: 28, lane: 0 },
      { target: 44, lane: 1 },
      { target: 56, lane: 0 },
      { target: 68, lane: 1 },
      { target: 36, lane: 0 },
      { target: 76, lane: 1 },
      { target: 48, lane: 0 },
      { target: 62, lane: 1 },
      { target: 32, lane: 1 },
      { target: 82, lane: 0 },
      { target: 52, lane: 1 },
      { target: 72, lane: 0 }
    ]
  }
};

// Game state
let level = 1;
let score = 0;
let highScore = Number(localStorage.getItem("chronicleHighScore")) || 0;
let timeLeft = 95;
let gameRunning = false;
let isPaused = false;

let jawWidth = 50;
let activeLane = 0;
let mirrorStep = 0; // Each toggle adds 1 (+45 deg)
let mirrorVisualAngle = 0;

let combo = 0;
let sortedCount = 0;
let queueIndex = 0;
let activePart = null;

// Marginalia ink state (0..100%)
let inkLevel = 0;
let inkPhaseTime = 0;
let inkCycling = false;

// Feedback & input state
let feedbackText = "";
let feedbackColor = "#176b36";
let feedbackTimer = 0;
let flashColor = null;
let flashAlpha = 0;
let keysDown = new Set();
let isDraggingCaliper = false;
let lastFrameTime = performance.now();

function showPanel(heading, text, buttonText, action, showLevel2Option = false) {
  titleEl.textContent = heading;
  messageEl.textContent = text;
  mainButton.textContent = buttonText;
  mainButton.onclick = () => {
    ensureAudio();
    action();
  };

  if (showLevel2Option) {
    level2Button.classList.remove("hidden");
  } else {
    level2Button.classList.add("hidden");
  }

  screen.classList.remove("hidden");
}

level2Button.addEventListener("click", () => {
  ensureAudio();
  startLevel(2);
});

restartButton.addEventListener("click", () => {
  ensureAudio();
  startLevel(level);
});

function spawnNextPart() {
  const cfg = LEVEL_CONFIGS[level];
  if (sortedCount >= cfg.queue.length) {
    activePart = null;
    return;
  }
  const spec = cfg.queue[queueIndex % cfg.queue.length];
  queueIndex++;

  const pixelWidth = spec.target * SCALE_PX_PER_UNIT;
  activePart = {
    target: spec.target,
    width: spec.target,
    pixelWidth,
    lane: level === 1 ? 0 : spec.lane,
    x: 82,
    y: level === 1 ? LANE_Y_LEVEL1 : LANE_Y_LEVEL2[spec.lane],
    h: 34,
    speed: cfg.partSpeed + Math.min(24, sortedCount * 1.8),
    inkStained: false
  };
}

function setFeedback(text, color, duration = 2.0) {
  feedbackText = text;
  feedbackColor = color;
  feedbackTimer = duration;
}

function triggerFlash(color, alpha = 0.35) {
  flashColor = color;
  flashAlpha = alpha;
}

function startLevel(selectedLevel) {
  level = selectedLevel;
  const cfg = LEVEL_CONFIGS[level];

  score = 0;
  combo = 0;
  sortedCount = 0;
  queueIndex = 0;
  timeLeft = cfg.timeLimit;
  jawWidth = 50;
  activeLane = 0;
  mirrorStep = 0;
  mirrorVisualAngle = 0;
  inkLevel = 0;
  inkPhaseTime = 0;
  inkCycling = level === 2;
  flashAlpha = 0;
  isPaused = false;
  gameRunning = true;

  if (level === 1) {
    setFeedback("Tutorial: Align jaws (A/D or drag) and press SPACE before ink cycling starts.", "#292016", 4.5);
  } else {
    setFeedback("Level 2: Match lane (W/S), rotate mirror 45° (M), and clamp exact width!", "#292016", 4.5);
  }

  screen.classList.add("hidden");
  spawnNextPart();
}

function endLevel(won, reason = "") {
  gameRunning = false;
  keysDown.clear();
  isDraggingCaliper = false;

  if (won && level === 1) {
    playSound(660, 0.25, "triangle", 0.1);
    showPanel(
      "LEVEL 1 COMPLETE!",
      `You mastered the vernier caliper and sorted all ${LEVEL_CONFIGS[1].queue.length} seals with ${score} points!`,
      "Start Level 2",
      () => startLevel(2),
      false
    );
  } else if (won) {
    playSound(880, 0.35, "triangle", 0.1);
    showPanel(
      "CHRONICLE COMPLETE!",
      `Master Scribe! You completed both levels with ${score} points (Best: ${highScore}).`,
      "Play Again (Level 1)",
      () => startLevel(1),
      true
    );
  } else {
    playSound(180, 0.35, "sawtooth", 0.09);
    const loseText = reason || `Time expired! Final score: ${score}.`;
    showPanel(
      "MANUSCRIPT LOST",
      loseText,
      "Try Again",
      () => startLevel(level),
      level === 2
    );
  }
}

function isPartInCaliperZone(part) {
  if (!part) return false;
  const partRight = part.x + part.pixelWidth;
  return partRight >= INSPECTION_ZONE_START && part.x <= INSPECTION_ZONE_END;
}

function getIlluminatedLane() {
  // Mirror panels rotate 45 deg per toggle:
  // Even steps (0, 90, 180, 270 deg) -> Upper Lane (0)
  // Odd steps (45, 135, 225, 315 deg) -> Lower Lane (1)
  return mirrorStep % 2;
}

function toggleMirrorSwitch() {
  if (!gameRunning || isPaused || level !== 2) return;
  mirrorStep = (mirrorStep + 1) % 8;
  playSound(520, 0.08, "triangle", 0.06);
}

function sortPiece() {
  if (!gameRunning || isPaused || !activePart) return;

  const cfg = LEVEL_CONFIGS[level];

  if (!isPartInCaliperZone(activePart)) {
    setFeedback("WAIT FOR PART TO ENTER CALIPER ZONE!", "#a32929", 1.5);
    playSound(240, 0.12, "square", 0.05);
    return;
  }

  const widthDiff = Math.abs(jawWidth - activePart.target);
  const correctWidth = widthDiff <= cfg.tolerance;
  const correctLane = level === 1 || activeLane === activePart.lane;
  const correctMirror = level === 1 || getIlluminatedLane() === activePart.lane;

  if (correctWidth && correctLane && correctMirror) {
    combo++;
    const bonus = combo >= 5 ? 10 : combo >= 3 ? 5 : 0;
    const gained = 10 + bonus;
    score += gained;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("chronicleHighScore", String(highScore));
    }

    sortedCount++;
    // Sorting cleanly slightly pushes back creeping marginalia ink
    inkLevel = Math.max(0, inkLevel - 6);

    triggerFlash("rgba(255, 244, 200, 1)", 0.3);
    playSound(780 + Math.min(240, combo * 25), 0.14, "sine", 0.09);

    setFeedback(
      combo >= 3
        ? `EXACT SEAL! COMBO x${combo} (+${gained} pts)`
        : `SEAL SORTED! +${gained} pts`,
      "#176b36",
      1.6
    );

    if (level === 1 && sortedCount === cfg.tutorialCount) {
      inkCycling = true;
      setFeedback("INK CYCLING BEGUN! Sort seals before marginalia ink overwhelms!", "#8b4513", 3.2);
    }

    if (sortedCount >= cfg.queue.length) {
      endLevel(true);
      return;
    }

    spawnNextPart();
  } else {
    combo = 0;
    score = Math.max(0, score - 2);
    inkLevel = Math.min(100, inkLevel + 9);
    triggerFlash("rgba(190, 30, 30, 1)", 0.32);
    playSound(200, 0.22, "sawtooth", 0.08);

    if (!correctLane) {
      setFeedback("WRONG LANE! Switch to Lane " + (activePart.lane + 1) + " (W/S)", "#a32929", 1.8);
    } else if (!correctMirror) {
      setFeedback("MIRROR MISALIGNED! Toggle Mirror Switch (M) 45°!", "#a32929", 1.8);
    } else {
      const hint = jawWidth < activePart.target ? "WIDER" : "NARROWER";
      setFeedback(`OFF TOLERANCE! Adjust ${hint} (-2 pts)`, "#a32929", 1.8);
    }

    if (inkLevel >= 100) {
      endLevel(false, `Fading marginalia ink overwhelmed the manuscript! Final score: ${score}.`);
    }
  }
}

function updateGame(dt) {
  if (!gameRunning || isPaused) return;

  const cfg = LEVEL_CONFIGS[level];

  // Smooth held-key jaw adjustment
  const jawSpeed = 42; // units per second
  if (keysDown.has("arrowleft") || keysDown.has("a")) {
    jawWidth = Math.max(MIN_JAW, jawWidth - jawSpeed * dt);
  }
  if (keysDown.has("arrowright") || keysDown.has("d")) {
    jawWidth = Math.min(MAX_JAW, jawWidth + jawSpeed * dt);
  }

  // Smooth 45-degree mirror rotation animation
  const targetAngle = mirrorStep * (Math.PI / 4);
  const diffAngle = targetAngle - mirrorVisualAngle;
  mirrorVisualAngle += diffAngle * Math.min(1, dt * 14);

  // Countdown timer
  timeLeft -= dt;
  if (timeLeft <= 0) {
    timeLeft = 0;
    endLevel(false, `Time expired! The chronicle remains unfinished. Final score: ${score}.`);
    return;
  }

  // Fading marginalia ink cycling
  if (inkCycling) {
    inkPhaseTime += dt;
    const cycleWave = 0.75 + 0.45 * Math.sin(inkPhaseTime * (level === 1 ? 1.6 : 2.3));
    inkLevel += cfg.inkRate * cycleWave * dt;
    if (inkLevel >= 100) {
      inkLevel = 100;
      endLevel(false, `Fading marginalia ink overwhelmed the stage! Final score: ${score}.`);
      return;
    }
  }

  // Move active incoming part & check collision with marginalia ink wall
  const inkWallX = INK_BASE_X - (inkLevel / 100) * 165;
  if (activePart) {
    activePart.x += activePart.speed * dt;
    if (activePart.x + activePart.pixelWidth >= inkWallX) {
      // Part collided with marginalia ink edge before being sorted
      combo = 0;
      inkLevel = Math.min(100, inkLevel + 16);
      triggerFlash("rgba(160, 20, 20, 1)", 0.35);
      playSound(170, 0.25, "sawtooth", 0.08);
      setFeedback("PART LOST TO MARGINALIA INK! Ink surged!", "#a32929", 2.0);

      if (inkLevel >= 100) {
        endLevel(false, `Marginalia ink consumed the page! Final score: ${score}.`);
        return;
      }
      spawnNextPart();
    }
  }

  if (feedbackTimer > 0) {
    feedbackTimer = Math.max(0, feedbackTimer - dt);
  }
  if (flashAlpha > 0) {
    flashAlpha = Math.max(0, flashAlpha - dt * 1.4);
  }
}

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawMarginaliaInk(inkWallX) {
  // Right-side creeping marginalia ink stain
  const stainWidth = GAME_WIDTH - 24 - inkWallX;
  if (stainWidth > 0) {
    const inkGrad = ctx.createLinearGradient(inkWallX, 0, GAME_WIDTH - 24, 0);
    inkGrad.addColorStop(0, "rgba(32, 22, 18, 0.08)");
    inkGrad.addColorStop(0.25, "rgba(38, 25, 19, 0.55)");
    inkGrad.addColorStop(1, "rgba(22, 14, 10, 0.92)");
    ctx.fillStyle = inkGrad;
    ctx.fillRect(inkWallX, 110, stainWidth, 405);

    // Animated ink tendrils along the advancing edge
    ctx.fillStyle = "rgba(35, 22, 16, 0.48)";
    for (let i = 0; i < 8; i++) {
      const y = 130 + i * 48;
      const wave = Math.sin(inkPhaseTime * 2.5 + i * 1.1) * 10;
      ctx.beginPath();
      ctx.ellipse(inkWallX + 10 + wave, y, 22 + (inkLevel * 0.15), 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fading ink border indicator
  if (inkCycling) {
    ctx.save();
    ctx.strokeStyle = `rgba(48, 28, 20, ${0.25 + (inkLevel / 100) * 0.6})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(inkWallX, 120);
    ctx.lineTo(inkWallX, 505);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHUD() {
  const cfg = LEVEL_CONFIGS[level];

  // Top dark-wood HUD banner
  ctx.fillStyle = "#2b1e14";
  ctx.fillRect(24, 24, GAME_WIDTH - 48, 72);
  ctx.strokeStyle = "#b77b32";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, GAME_WIDTH - 48, 72);

  // Left: Level & Progress
  ctx.textAlign = "left";
  ctx.fillStyle = "#f2d699";
  ctx.font = "bold 14px Cinzel, Georgia, serif";
  ctx.fillText(cfg.name, 40, 48);

  const progress = sortedCount / cfg.queue.length;
  ctx.fillStyle = "#4d3926";
  ctx.fillRect(40, 58, 175, 14);
  ctx.fillStyle = "#3f9c58";
  ctx.fillRect(40, 58, 175 * progress, 14);
  ctx.strokeStyle = "#b77b32";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 58, 175, 14);

  ctx.fillStyle = "#e8d5af";
  ctx.font = "bold 12px Inter, sans-serif";
  ctx.fillText(`Seals: ${sortedCount}/${cfg.queue.length}`, 225, 70);

  // Center: Score, Combo, Best
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5d88b";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText(`Score: ${score}`, 455, 52);

  ctx.fillStyle = combo >= 3 ? "#6ce28b" : "#cbb389";
  ctx.font = "bold 13px Inter, sans-serif";
  ctx.fillText(`Combo: x${combo}   •   Best: ${highScore}`, 455, 74);

  // Right: Marginalia Ink Meter & Timer
  ctx.textAlign = "right";
  const sec = Math.ceil(timeLeft);
  ctx.fillStyle = sec <= 15 ? "#ff7d7d" : "#f2d699";
  ctx.font = "bold 18px Inter, sans-serif";
  ctx.fillText(`Time: ${sec}s`, GAME_WIDTH - 40, 50);

  // Ink bar
  const inkBarX = GAME_WIDTH - 245;
  ctx.fillStyle = "#4d3926";
  ctx.fillRect(inkBarX, 60, 120, 12);
  ctx.fillStyle = inkLevel > 70 ? "#d14343" : inkCycling ? "#b86b35" : "#6c8c62";
  ctx.fillRect(inkBarX, 60, 120 * (inkLevel / 100), 12);
  ctx.strokeStyle = "#b77b32";
  ctx.lineWidth = 1;
  ctx.strokeRect(inkBarX, 60, 120, 12);

  ctx.fillStyle = "#e8d5af";
  ctx.font = "bold 11px Inter, sans-serif";
  ctx.fillText(
    inkCycling ? `Ink: ${Math.round(inkLevel)}%` : "Ink: Paused (Tutorial)",
    GAME_WIDTH - 40,
    70
  );
}

function drawCaliper() {
  const jawDisplay = Math.round(jawWidth);
  const rightJawX = CALIPER_ORIGIN_X + jawWidth * SCALE_PX_PER_UNIT;
  const partInZone = isPartInCaliperZone(activePart);

  // Inspection zone highlight on the manuscript bench
  ctx.fillStyle = partInZone ? "rgba(232, 194, 123, 0.24)" : "rgba(120, 88, 48, 0.12)";
  ctx.fillRect(INSPECTION_ZONE_START, 178, INSPECTION_ZONE_END - INSPECTION_ZONE_START, 224);
  ctx.strokeStyle = partInZone ? "#d8ad68" : "rgba(139, 90, 36, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(INSPECTION_ZONE_START, 178, INSPECTION_ZONE_END - INSPECTION_ZONE_START, 224);

  // Caliper guide rail spanning above/below bench
  const railY = 408;
  const railW = MAX_JAW * SCALE_PX_PER_UNIT + 24;
  const brassGrad = ctx.createLinearGradient(0, railY, 0, railY + 18);
  brassGrad.addColorStop(0, "#fff0a6");
  brassGrad.addColorStop(0.5, "#c28a35");
  brassGrad.addColorStop(1, "#7c4c1a");
  ctx.fillStyle = brassGrad;
  ctx.fillRect(CALIPER_ORIGIN_X - 12, railY, railW, 18);
  ctx.strokeStyle = "#4d2f14";
  ctx.lineWidth = 2;
  ctx.strokeRect(CALIPER_ORIGIN_X - 12, railY, railW, 18);

  // Main ruler scale markings (10..100)
  ctx.strokeStyle = "#3a230e";
  ctx.fillStyle = "#2b1a0b";
  ctx.font = "bold 10px Inter, sans-serif";
  ctx.textAlign = "center";
  for (let u = 10; u <= MAX_JAW; u += 5) {
    const tx = CALIPER_ORIGIN_X + u * SCALE_PX_PER_UNIT;
    const isMajor = u % 10 === 0;
    ctx.lineWidth = isMajor ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(tx, railY);
    ctx.lineTo(tx, railY + (isMajor ? 10 : 6));
    ctx.stroke();
    if (isMajor && u % 20 === 0) {
      ctx.fillText(String(u), tx, railY + 30);
    }
  }

  // Fixed Left Jaw (spans across the active lane)
  const jawTop = level === 1 ? LANE_Y_LEVEL1 - 24 : LANE_Y_LEVEL2[activeLane] - 24;
  const jawBottom = railY + 18;

  ctx.fillStyle = "#d9b66f";
  ctx.fillRect(CALIPER_ORIGIN_X - 12, jawTop, 12, jawBottom - jawTop);
  ctx.strokeStyle = "#5e391b";
  ctx.lineWidth = 2;
  ctx.strokeRect(CALIPER_ORIGIN_X - 12, jawTop, 12, jawBottom - jawTop);

  // Sliding Right Vernier Jaw
  ctx.fillStyle = "#e6c37c";
  ctx.fillRect(rightJawX, jawTop, 14, jawBottom - jawTop);
  ctx.strokeStyle = "#5e391b";
  ctx.strokeRect(rightJawX, jawTop, 14, jawBottom - jawTop);

  // Vernier carriage readout box (interactive slider handle)
  const boxX = Math.max(CALIPER_ORIGIN_X, Math.min(CALIPER_ORIGIN_X + 165, rightJawX - 42));
  const boxY = 446;
  ctx.fillStyle = "#f4e5c4";
  drawRoundedRect(boxX, boxY, 108, 34, 6);
  ctx.fill();
  ctx.strokeStyle = "#8b5a24";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#292016";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`Jaw: ${jawDisplay} mm`, boxX + 54, boxY + 22);
}

function drawLanesAndMirrors() {
  if (level === 1) {
    // Single tutorial lane track
    ctx.fillStyle = "rgba(84, 56, 28, 0.16)";
    ctx.fillRect(60, LANE_Y_LEVEL1 - 12, 650, 58);
    ctx.strokeStyle = "#9b6d38";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, LANE_Y_LEVEL1 - 12, 650, 58);
    return;
  }

  // Level 2: Split lanes + Mirror illumination system
  const illuminatedLane = getIlluminatedLane();

  for (let i = 0; i < 2; i++) {
    const ly = LANE_Y_LEVEL2[i] - 14;
    const isSelected = activeLane === i;
    const isLit = illuminatedLane === i;

    ctx.fillStyle = isSelected ? "rgba(183, 123, 50, 0.25)" : "rgba(68, 46, 24, 0.15)";
    ctx.fillRect(60, ly, 650, 62);
    ctx.strokeStyle = isSelected ? "#d8ad68" : "#805a30";
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.strokeRect(60, ly, 650, 62);

    // Lane badge
    ctx.fillStyle = isSelected ? "#8b5a24" : "#5b4936";
    ctx.fillRect(66, ly + 6, 74, 22);
    ctx.fillStyle = "#fff4d8";
    ctx.font = "bold 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`LANE ${i + 1}`, 103, ly + 21);

    // Illumination beam indicator
    if (isLit) {
      const beamGrad = ctx.createLinearGradient(560, 0, 220, 0);
      beamGrad.addColorStop(0, "rgba(155, 217, 232, 0.45)");
      beamGrad.addColorStop(1, "rgba(255, 240, 166, 0.06)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(210, ly + 8, 500, 46);
    }
  }

  // Mirror Panels & Optical Beam on the right workshop side
  const mirrorX = 832;
  const mirrorY = 205;

  // Optical source lamp
  ctx.fillStyle = "#d8ad68";
  ctx.beginPath();
  ctx.arc(832, 138, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5e391b";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Beam from lamp to mirror
  ctx.strokeStyle = "rgba(155, 225, 245, 0.75)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(832, 151);
  ctx.lineTo(mirrorX, mirrorY);
  ctx.stroke();

  // Reflected beam to active illuminated lane
  const targetBeamY = LANE_Y_LEVEL2[illuminatedLane] + 17;
  ctx.strokeStyle = "rgba(155, 225, 245, 0.65)";
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(mirrorX, mirrorY);
  ctx.lineTo(710, targetBeamY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating 45° Mirror Panel
  ctx.save();
  ctx.translate(mirrorX, mirrorY);
  ctx.rotate(mirrorVisualAngle);
  ctx.fillStyle = "#9bd9e8";
  ctx.fillRect(-38, -6, 76, 12);
  ctx.strokeStyle = "#315d6b";
  ctx.lineWidth = 2;
  ctx.strokeRect(-38, -6, 76, 12);
  ctx.restore();

  // Mirror Switch clickable button
  const sw = UI_RECTS.mirrorSwitch;
  ctx.fillStyle = "#3c2b1c";
  drawRoundedRect(sw.x, sw.y, sw.w, sw.h, 8);
  ctx.fill();
  ctx.strokeStyle = "#d8ad68";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f4dfb5";
  ctx.font = "bold 12px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MIRROR SWITCH (M)", sw.x + sw.w / 2, sw.y + 21);
  ctx.fillStyle = "#9bd9e8";
  ctx.font = "bold 11px Inter, sans-serif";
  ctx.fillText(`${mirrorStep * 45}° → LANE ${illuminatedLane + 1}`, sw.x + sw.w / 2, sw.y + 39);
}

function drawActivePart() {
  if (!activePart) return;
  const p = activePart;

  // Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.fillRect(p.x + 4, p.y + 4, p.pixelWidth, p.h);

  // Parchment seal body
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, "#f7df9d");
  grad.addColorStop(0.5, "#d89c4f");
  grad.addColorStop(1, "#9a632c");
  ctx.fillStyle = grad;
  ctx.fillRect(p.x, p.y, p.pixelWidth, p.h);

  ctx.strokeStyle = "#5e391b";
  ctx.lineWidth = 2;
  ctx.strokeRect(p.x, p.y, p.pixelWidth, p.h);

  // Wax seal emblem in the center of the part
  const cx = p.x + p.pixelWidth / 2;
  const cy = p.y + p.h / 2;
  ctx.fillStyle = "#8c2626";
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f5d88b";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Target spec card on the right panel
  ctx.fillStyle = "#f4e5c4";
  drawRoundedRect(755, 326, 155, 82, 8);
  ctx.fill();
  ctx.strokeStyle = "#8b5a24";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#7b4c1c";
  ctx.font = "bold 11px Inter, sans-serif";
  ctx.fillText("INCOMING SEAL SPEC", 832, 347);

  ctx.fillStyle = "#292016";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText(`${p.target} mm`, 832, 374);

  ctx.fillStyle = "#5e4931";
  ctx.font = "11px Inter, sans-serif";
  ctx.fillText(
    `Tolerance: ±${LEVEL_CONFIGS[level].tolerance} mm`,
    832,
    395
  );
}

function drawSortButton() {
  const btn = UI_RECTS.sortButton;
  const ready = isPartInCaliperZone(activePart);
  ctx.fillStyle = ready ? "#b77b32" : "#6c563b";
  drawRoundedRect(btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.strokeStyle = ready ? "#fff0a6" : "#8b704c";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = ready ? "#20170d" : "#d8c7a6";
  ctx.font = "bold 14px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("STAMP & SORT", btn.x + btn.w / 2, btn.y + 24);
  ctx.font = "11px Inter, sans-serif";
  ctx.fillText("SPACE / Click", btn.x + btn.w / 2, btn.y + 41);
}

function drawGame() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Parchment background
  const bg = ctx.createLinearGradient(0, 0, GAME_WIDTH, GAME_HEIGHT);
  bg.addColorStop(0, "#ead8ae");
  bg.addColorStop(0.55, "#d9bd88");
  bg.addColorStop(1, "#bc965f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle manuscript grid
  ctx.strokeStyle = "rgba(91, 65, 35, 0.12)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= GAME_WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= GAME_HEIGHT; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }

  // Outer & inner illuminated borders
  ctx.strokeStyle = "#8b5a24";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, GAME_WIDTH - 16, GAME_HEIGHT - 16);
  ctx.strokeStyle = "#b77b32";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, GAME_WIDTH - 36, GAME_HEIGHT - 36);

  drawHUD();

  // Workshop bench background
  ctx.fillStyle = "#ede0be";
  ctx.fillRect(42, 112, 694, 400);
  ctx.strokeStyle = "#9b6d38";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 112, 694, 400);

  const inkWallX = INK_BASE_X - (inkLevel / 100) * 165;
  drawMarginaliaInk(inkWallX);
  drawLanesAndMirrors();
  drawCaliper();
  drawActivePart();
  drawSortButton();

  // Bottom feedback & status ribbon
  ctx.fillStyle = "#2b1e14";
  ctx.fillRect(24, 526, GAME_WIDTH - 48, 48);
  ctx.strokeStyle = "#b77b32";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 526, GAME_WIDTH - 48, 48);

  ctx.textAlign = "center";
  if (isPaused) {
    ctx.fillStyle = "#f5d88b";
    ctx.font = "bold 16px Inter, sans-serif";
    ctx.fillText("PAUSED — Press P to Resume", GAME_WIDTH / 2, 556);
  } else if (feedbackTimer > 0 && feedbackText) {
    ctx.fillStyle = feedbackColor === "#176b36" ? "#7ce897" : feedbackColor === "#a32929" ? "#ff8888" : "#f5d88b";
    ctx.font = "bold 15px Inter, sans-serif";
    ctx.fillText(feedbackText, GAME_WIDTH / 2, 556);
  } else {
    ctx.fillStyle = "#d8c7a6";
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText(
      level === 1
        ? "A/D or ←/→: Adjust Jaws  •  Drag Slider  •  SPACE or Click STAMP: Sort Seal"
        : "W/S: Select Lane  •  M: Toggle Mirror 45°  •  A/D: Adjust Jaws  •  SPACE: Sort",
      GAME_WIDTH / 2,
      555
    );
  }

  // Flash overlay
  if (flashAlpha > 0 && flashColor) {
    ctx.save();
    ctx.globalAlpha = flashAlpha;
    ctx.fillStyle = flashColor;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.restore();
  }
}

// Mouse / Pointer helpers
function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * GAME_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * GAME_HEIGHT
  };
}

function pointInRect(pt, r) {
  return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
}

function updateJawFromPointer(px) {
  const raw = (px - CALIPER_ORIGIN_X) / SCALE_PX_PER_UNIT;
  jawWidth = Math.max(MIN_JAW, Math.min(MAX_JAW, Math.round(raw)));
}

canvas.addEventListener("pointerdown", (event) => {
  ensureAudio();
  if (!gameRunning || isPaused) return;
  const pt = getCanvasCoords(event);

  if (pointInRect(pt, UI_RECTS.sortButton)) {
    sortPiece();
    return;
  }

  if (level === 2 && pointInRect(pt, UI_RECTS.mirrorSwitch)) {
    toggleMirrorSwitch();
    return;
  }

  if (level === 2 && pointInRect(pt, UI_RECTS.lane0)) {
    activeLane = 0;
    return;
  }

  if (level === 2 && pointInRect(pt, UI_RECTS.lane1)) {
    activeLane = 1;
    return;
  }

  if (pointInRect(pt, UI_RECTS.caliperTrack)) {
    isDraggingCaliper = true;
    updateJawFromPointer(pt.x);
  }
});

window.addEventListener("pointermove", (event) => {
  if (!isDraggingCaliper || !gameRunning || isPaused) return;
  const pt = getCanvasCoords(event);
  updateJawFromPointer(pt.x);
});

window.addEventListener("pointerup", () => {
  isDraggingCaliper = false;
});

// Keyboard controls
document.addEventListener("keydown", (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();

  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
    event.preventDefault();
  }

  if (key === "r" && gameRunning) {
    startLevel(level);
    return;
  }

  if (key === "p" && gameRunning) {
    isPaused = !isPaused;
    return;
  }

  if (!gameRunning || isPaused) return;

  if (!event.repeat) {
    if (key === "arrowleft" || key === "a") {
      jawWidth = Math.max(MIN_JAW, jawWidth - 1);
    } else if (key === "arrowright" || key === "d") {
      jawWidth = Math.min(MAX_JAW, jawWidth + 1);
    } else if (key === " " || key === "enter") {
      sortPiece();
    } else if (level === 2 && (key === "w" || key === "arrowup")) {
      activeLane = 0;
    } else if (level === 2 && (key === "s" || key === "arrowdown")) {
      activeLane = 1;
    } else if (level === 2 && key === "m") {
      toggleMirrorSwitch();
    }
  }

  keysDown.add(key);
});

document.addEventListener("keyup", (event) => {
  keysDown.delete(event.key.toLowerCase());
});

// Main 60fps loop
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  updateGame(dt);
  drawGame();

  requestAnimationFrame(gameLoop);
}

// Initial menu
showPanel(
  "Chronicle Caliper",
  "Adjust the brass vernier jaws to match incoming parchment seals within exact width tolerances before fading marginalia ink overwhelms the page.",
  "Start Level 1",
  () => startLevel(1),
  true
);

requestAnimationFrame(gameLoop);
