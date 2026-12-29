"use strict";

const measurementControl = document.getElementById("measurement-control");
const measurementReadout = document.getElementById("measurement-readout");
const partWidthControl = document.getElementById("part-width-control");
const toleranceControl = document.getElementById("tolerance-control");
const generatePartButton = document.getElementById("generate-part");
const lessonStatus = document.getElementById("lesson-status");
const lessonPartButtons = [...document.querySelectorAll(".lesson-part-button")];
const lessonSteps = [...document.querySelectorAll(".tutorial-step")];
const lessonCompletedCount = document.getElementById("lesson-completed-count");
const levelCompletionDialog = document.getElementById("level-completion");
const completionScore = document.getElementById("completion-score");
const continueFreePlayButton = document.getElementById("continue-free-play");
const restartLevelButton = document.getElementById("restart-level");
const enterLevelTwoButton = document.getElementById("enter-level-two");
const levelTwoEntryButton = document.getElementById("enter-level-two-workshop");
const returnLevelOneButton = document.getElementById("return-level-one");
const levelTwoResultDialog = document.getElementById("level-two-result");
const levelTwoResultOutcome = document.getElementById("level-two-result-outcome");
const levelTwoResultTitle = document.getElementById("level-two-result-title");
const levelTwoResultDescription = document.getElementById("level-two-result-description");
const levelTwoResultAccuracy = document.getElementById("level-two-result-accuracy");
const levelTwoResultScore = document.getElementById("level-two-result-score");
const restartLevelTwoButton = document.getElementById("restart-level-two");
const returnLevelOneFromResultButton = document.getElementById("return-level-one-from-result");
const tutorialRoom = document.querySelector(".tutorial-room");
const levelTwoBrief = document.getElementById("level-two-brief");
const levelTwoLanesContainer = document.getElementById("level-two-lanes");
const levelTwoLaneTemplate = document.getElementById("level-two-lane-template");
const gameBoard = document.querySelector(".game-board");
const instrumentPanel = document.querySelector(".instrument-panel");
const measuredPart = document.getElementById("measured-part");
const partKind = document.getElementById("part-kind");
const leftJaw = document.querySelector(".caliper-jaw-left");
const rightJaw = document.querySelector(".caliper-jaw-right");
const sortPartButton = document.getElementById("sort-part");
const sortingStatus = document.getElementById("sorting-status");
const undersizedBin = document.getElementById("undersized-bin");
const alignedBin = document.getElementById("aligned-bin");
const oversizedBin = document.getElementById("oversized-bin");
const sortingArea = document.getElementById("sorting-area");
const allSortingBins = [...document.querySelectorAll(".sorting-bin")];
const levelTwoBins = [...document.querySelectorAll(".level-two-bin")];
const levelTwoCountOutputs = levelTwoBins.map((bin) => bin.querySelector("output"));
const undersizedCountOutput = document.getElementById("undersized-count");
const alignedCountOutput = document.getElementById("aligned-count");
const oversizedCountOutput = document.getElementById("oversized-count");
const playerScoreOutput = document.getElementById("player-score");
const pressureMeter = document.getElementById("pressure-meter");
const pressureFill = document.getElementById("pressure-fill");
const pressureValue = document.getElementById("pressure-value");
const pressureTime = document.getElementById("pressure-time");
const pressureState = document.getElementById("pressure-state");
const pauseGameButton = document.getElementById("pause-game");
const restartGameButton = document.getElementById("restart-game");
const pauseDialog = document.getElementById("pause-dialog");
const resumeGameButton = document.getElementById("resume-game");
const restartFromPauseButton = document.getElementById("restart-from-pause");
const comparisonStatus = document.getElementById("comparison-status");
const acceptedRange = document.getElementById("accepted-range");
const measurementDifference = document.getElementById("measurement-difference");
const caliperStage = document.getElementById("caliper-stage");
const jawTravelPercent = 76;

if (
  !(measurementControl instanceof HTMLInputElement) ||
  !(measurementReadout instanceof HTMLOutputElement) ||
  !(partWidthControl instanceof HTMLInputElement) ||
  !(toleranceControl instanceof HTMLInputElement) ||
  !(generatePartButton instanceof HTMLButtonElement) ||
  !(lessonStatus instanceof HTMLElement) ||
  lessonPartButtons.length !== 3 ||
  lessonPartButtons.some((button) => !(button instanceof HTMLButtonElement)) ||
  lessonSteps.length !== 3 ||
  lessonSteps.some((step) => !(step instanceof HTMLElement)) ||
  !(lessonCompletedCount instanceof HTMLOutputElement) ||
  !(levelCompletionDialog instanceof HTMLDialogElement) ||
  !(completionScore instanceof HTMLOutputElement) ||
  !(continueFreePlayButton instanceof HTMLButtonElement) ||
  !(restartLevelButton instanceof HTMLButtonElement) ||
  !(enterLevelTwoButton instanceof HTMLButtonElement) ||
  !(levelTwoEntryButton instanceof HTMLButtonElement) ||
  !(returnLevelOneButton instanceof HTMLButtonElement) ||
  !(levelTwoResultDialog instanceof HTMLDialogElement) ||
  !(levelTwoResultOutcome instanceof HTMLElement) ||
  !(levelTwoResultTitle instanceof HTMLElement) ||
  !(levelTwoResultDescription instanceof HTMLElement) ||
  !(levelTwoResultAccuracy instanceof HTMLOutputElement) ||
  !(levelTwoResultScore instanceof HTMLOutputElement) ||
  !(restartLevelTwoButton instanceof HTMLButtonElement) ||
  !(returnLevelOneFromResultButton instanceof HTMLButtonElement) ||
  !(tutorialRoom instanceof HTMLElement) ||
  !(levelTwoBrief instanceof HTMLElement) ||
  !(levelTwoLanesContainer instanceof HTMLElement) ||
  !(levelTwoLaneTemplate instanceof HTMLTemplateElement) ||
  !(gameBoard instanceof HTMLElement) ||
  !(instrumentPanel instanceof HTMLElement) ||
  !(measuredPart instanceof HTMLElement) ||
  !(partKind instanceof HTMLElement) ||
  !(leftJaw instanceof HTMLElement) ||
  !(rightJaw instanceof HTMLElement) ||
  !(sortPartButton instanceof HTMLButtonElement) ||
  !(sortingStatus instanceof HTMLElement) ||
  !(undersizedBin instanceof HTMLElement) ||
  !(alignedBin instanceof HTMLElement) ||
  !(oversizedBin instanceof HTMLElement) ||
  !(sortingArea instanceof HTMLElement) ||
  allSortingBins.length !== 8 ||
  allSortingBins.some((bin) => !(bin instanceof HTMLElement)) ||
  levelTwoBins.length !== 5 ||
  levelTwoBins.some((bin) => !(bin instanceof HTMLElement)) ||
  levelTwoCountOutputs.some((output) => !(output instanceof HTMLOutputElement)) ||
  !(undersizedCountOutput instanceof HTMLOutputElement) ||
  !(alignedCountOutput instanceof HTMLOutputElement) ||
  !(oversizedCountOutput instanceof HTMLOutputElement) ||
  !(playerScoreOutput instanceof HTMLOutputElement) ||
  !(pressureMeter instanceof HTMLElement) ||
  !(pressureFill instanceof HTMLElement) ||
  !(pressureValue instanceof HTMLOutputElement) ||
  !(pressureTime instanceof HTMLOutputElement) ||
  !(pressureState instanceof HTMLElement) ||
  !(pauseGameButton instanceof HTMLButtonElement) ||
  !(restartGameButton instanceof HTMLButtonElement) ||
  !(pauseDialog instanceof HTMLDialogElement) ||
  !(resumeGameButton instanceof HTMLButtonElement) ||
  !(restartFromPauseButton instanceof HTMLButtonElement) ||
  !(comparisonStatus instanceof HTMLElement) ||
  !(acceptedRange instanceof HTMLOutputElement) ||
  !(measurementDifference instanceof HTMLOutputElement) ||
  !(caliperStage instanceof HTMLElement)
) {
  throw new Error("The caliper measurement or comparison controls are missing from the page.");
}

const minimumMeasurement = Number(measurementControl.min);
const maximumMeasurement = Number(measurementControl.max);
const measurementStep = Number(measurementControl.step);
const partAppearances = [
  { material: "copper", shape: "bar", label: "Copper bar" },
  { material: "brass", shape: "rod", label: "Brass rod" },
  { material: "jade", shape: "hexagon", label: "Jade prism" },
  { material: "rosewood", shape: "bar", label: "Rosewood block" },
];
const levelOneParts = [
  { width: 32.5, material: "copper", shape: "bar", label: "Copper bar" },
  { width: 50, material: "brass", shape: "rod", label: "Brass rod" },
  { width: 75, material: "rosewood", shape: "bar", label: "Rosewood block" },
];
const levelTwoTargetCategories = [
  "far-under",
  "near-under",
  "aligned",
  "near-over",
  "far-over",
];
const levelTwoMirrorAngles = [0, 45, 90, 135, 180, 225, 270, 315];
const minimumGeneratedWidthTenths = 50;
const maximumGeneratedWidthTenths = 950;
const pointsPerAlignedPart = 100;
const levelOnePressureDuration = 90_000;
const levelTwoPressureDuration = 60_000;
const levelTwoArrivalInitialDuration = 850;
const levelTwoArrivalMinimumDuration = 500;
const levelTwoAccurateSortsRequired = 3;
let undersizedCount = 0;
let alignedCount = 0;
let oversizedCount = 0;
let playerScore = 0;
let pressureStartedAt = null;
let pressureTimer = null;
let pressureDuration = levelOnePressureDuration;
let isPaused = false;
let pauseStartedAt = null;
let activeLessonPartIndex = 0;
let lessonSorted = false;
let lessonRetryCategory = null;
let levelCompletionShown = false;
let isLevelTwo = false;
let levelTwoFinished = false;
const levelTwoCounts = [0, 0, 0, 0, 0];
const completedLessonParts = new Set();

function updatePressure() {
  if (pressureStartedAt === null || isPaused) {
    return;
  }

  const elapsed = performance.now() - pressureStartedAt;
  const pressure = Math.min(elapsed / pressureDuration, 1);
  const pressurePercent = Math.floor(pressure * 100);
  const level =
    pressurePercent >= 75
      ? "critical"
      : pressurePercent >= 50
        ? "high"
        : pressurePercent >= 25
          ? "rising"
          : "calm";
  const levelLabel = level.charAt(0).toUpperCase() + level.slice(1);

  pressureMeter.dataset.level = level;
  pressureMeter.setAttribute("aria-valuenow", String(pressurePercent));
  pressureMeter.setAttribute("aria-valuetext", `${levelLabel}, ${pressurePercent} percent`);
  pressureFill.style.width = `${pressure * 100}%`;
  pressureValue.value = `${pressurePercent}%`;
  pressureTime.value = `${Math.max(0, Math.ceil((pressureDuration - elapsed) / 1000))} s`;
  pressureState.textContent = levelLabel;
  const inkOpacity = String(1 - pressure * 0.82);
  if (isLevelTwo) {
    levelTwoCaliperStages.forEach((stage) => {
      stage.style.setProperty("--ink-opacity", inkOpacity);
    });
  } else {
    caliperStage.style.setProperty("--ink-opacity", inkOpacity);
  }

  if (pressurePercent === 100) {
    if (pressureTimer !== null) {
      window.clearInterval(pressureTimer);
      pressureTimer = null;
    }
    if (isLevelTwo) {
      finishLevelTwo(false);
    }
  }
}

function startPressureTimer() {
  if (isPaused || pressureStartedAt !== null) {
    return;
  }

  pressureDuration = isLevelTwo ? levelTwoPressureDuration : levelOnePressureDuration;
  pressureStartedAt = performance.now();
  updatePressure();
  pressureTimer = window.setInterval(updatePressure, 250);
}

function restartPressureTimer() {
  if (pressureTimer !== null) {
    window.clearInterval(pressureTimer);
    pressureTimer = null;
  }

  pressureStartedAt = null;
  startPressureTimer();
}

function setElementAnimationsPaused(element, paused) {
  element.getAnimations().forEach((animation) => {
    if (
      paused &&
      (animation.playState === "running" || animation.playState === "pending")
    ) {
      animation.pause();
    } else if (!paused && animation.playState === "paused") {
      animation.play();
    }
  });
}

function updatePauseButton() {
  pauseGameButton.textContent = isPaused ? "Resume" : "Pause";
  pauseGameButton.setAttribute("aria-pressed", String(isPaused));
}

function resetPauseState() {
  isPaused = false;
  pauseStartedAt = null;
  if (pauseDialog.open) {
    pauseDialog.close();
  }
  updatePauseButton();
}

function pauseGame() {
  if (
    isPaused ||
    levelCompletionDialog.open ||
    levelTwoResultDialog.open ||
    levelTwoFinished
  ) {
    return;
  }

  updatePressure();
  if (levelTwoFinished) {
    return;
  }

  isPaused = true;
  pauseStartedAt = performance.now();
  if (pressureTimer !== null) {
    window.clearInterval(pressureTimer);
    pressureTimer = null;
  }
  setElementAnimationsPaused(measuredPart, true);
  levelTwoLaneControllers.forEach((lane) => lane.setPaused(true));
  updatePauseButton();
  pauseDialog.showModal();
  resumeGameButton.focus();
}

function resumeGame() {
  if (!isPaused) {
    return;
  }

  if (pressureStartedAt !== null && pauseStartedAt !== null) {
    pressureStartedAt += performance.now() - pauseStartedAt;
  }
  isPaused = false;
  pauseStartedAt = null;
  if (pauseDialog.open) {
    pauseDialog.close();
  }
  setElementAnimationsPaused(measuredPart, false);
  levelTwoLaneControllers.forEach((lane) => lane.setPaused(false));
  updatePauseButton();
  if (pressureStartedAt !== null && !levelTwoFinished) {
    pressureTimer = window.setInterval(updatePressure, 250);
  }
}

function getPressureProgress() {
  return pressureStartedAt === null
    ? 0
    : Math.min((performance.now() - pressureStartedAt) / pressureDuration, 1);
}

function finishLevelTwo(won) {
  if (!isLevelTwo || levelTwoFinished) {
    return;
  }

  levelTwoFinished = true;
  if (pressureTimer !== null) {
    window.clearInterval(pressureTimer);
    pressureTimer = null;
  }
  levelTwoLaneControllers.forEach((lane) => lane.setFinished(true));

  const accurateSortSummary = levelTwoLaneControllers
    .map((lane, index) => `Lane ${String.fromCharCode(65 + index)} ` +
      `${lane.getAccurateSortCount()}/${levelTwoAccurateSortsRequired}`)
    .join("; ");
  levelTwoResultDialog.dataset.result = won ? "victory" : "defeat";
  levelTwoResultOutcome.textContent = won ? "Victory" : "Defeat";
  levelTwoResultTitle.textContent = won ? "The sorting hall is balanced" : "The ink has run dry";
  levelTwoResultDescription.textContent = won
    ? `Both lanes completed ${levelTwoAccurateSortsRequired} accurate sorts before the ink faded.`
    : `The ink reached its limit before both lanes completed ${levelTwoAccurateSortsRequired} accurate sorts.`;
  levelTwoResultAccuracy.value = accurateSortSummary;
  levelTwoResultScore.value = String(playerScore);
  levelTwoResultDialog.showModal();
}

function getMeasurementFraction(measurement) {
  return (measurement - minimumMeasurement) / (maximumMeasurement - minimumMeasurement);
}

function getLevelTwoTargetIndex(differenceSteps, toleranceSteps) {
  return differenceSteps < -2 * toleranceSteps
    ? 0
    : differenceSteps < -toleranceSteps
      ? 1
      : differenceSteps <= toleranceSteps
        ? 2
        : differenceSteps <= 2 * toleranceSteps
          ? 3
          : 4;
}

function updateComparison() {
  const partWidth = partWidthControl.valueAsNumber;
  const tolerance = toleranceControl.valueAsNumber;
  if (
    !partWidthControl.validity.valid ||
    !Number.isFinite(partWidth) ||
    partWidth < minimumMeasurement ||
    partWidth > maximumMeasurement ||
    !toleranceControl.validity.valid ||
    !Number.isFinite(tolerance) ||
    tolerance < 0 ||
    tolerance > maximumMeasurement
  ) {
    comparisonStatus.textContent = "Enter valid part width and tolerance values";
    comparisonStatus.dataset.state = "invalid";
    acceptedRange.value = "—";
    measurementDifference.value = "—";
    return;
  }

  const lowerBound = Math.max(minimumMeasurement, partWidth - tolerance);
  const upperBound = Math.min(maximumMeasurement, partWidth + tolerance);
  acceptedRange.value = `${lowerBound.toFixed(1)}–${upperBound.toFixed(1)} mm`;

  const jawSpacing = Number(measurementControl.value);
  const differenceSteps = Math.round((jawSpacing - partWidth) / measurementStep);
  const toleranceSteps = Math.round(tolerance / measurementStep);
  const difference = differenceSteps * measurementStep;
  measurementDifference.value = `${difference > 0 ? "+" : ""}${difference.toFixed(1)} mm`;

  if (Math.abs(differenceSteps) <= toleranceSteps) {
    comparisonStatus.textContent = `Correct — within ±${tolerance.toFixed(1)} mm tolerance`;
    comparisonStatus.dataset.state = "match";
  } else if (difference > 0) {
    comparisonStatus.textContent = `Incorrect measurement — jaws are ${difference.toFixed(1)} mm too wide`;
    comparisonStatus.dataset.state = "wide";
  } else {
    comparisonStatus.textContent = `Incorrect measurement — jaws are ${Math.abs(difference).toFixed(1)} mm too narrow`;
    comparisonStatus.dataset.state = "narrow";
  }
}

function updateLessonInstructions() {
  if (activeLessonPartIndex === null) {
    lessonSteps.forEach((step) => {
      step.classList.remove("is-current", "is-complete");
      step.removeAttribute("aria-current");
    });
    return;
  }

  const lessonPart = levelOneParts[activeLessonPartIndex];
  const jawSpacing = Number(measurementControl.value);
  const jawAdjusted = jawSpacing > minimumMeasurement;
  const readingMatches = comparisonStatus.dataset.state === "match";
  const currentStep = lessonSorted
    ? -1
    : lessonRetryCategory !== null
      ? readingMatches
        ? 2
        : jawAdjusted
          ? 1
          : 0
      : !jawAdjusted
        ? 0
        : readingMatches
          ? 2
          : 1;
  const completedSteps = lessonSorted
    ? lessonSteps.length
    : readingMatches
      ? 2
      : jawAdjusted
        ? 1
        : 0;

  lessonSteps.forEach((step, index) => {
    step.classList.toggle("is-current", index === currentStep);
    step.classList.toggle("is-complete", index < completedSteps);
    if (index === currentStep) {
      step.setAttribute("aria-current", "step");
    } else {
      step.removeAttribute("aria-current");
    }
  });

  if (lessonSorted) {
    lessonStatus.textContent =
      `Sample ${activeLessonPartIndex + 1} complete. Choose another fixed sample to continue practicing.`;
  } else if (lessonRetryCategory !== null) {
    lessonStatus.textContent = readingMatches
      ? `Step 3 of 3: this sample sorted as ${lessonRetryCategory}. Select it again to retry the sort.`
      : `Step ${currentStep + 1} of 3: this sample sorted as ${lessonRetryCategory}. ` +
        `Select it again, then adjust the jaws to ${lessonPart.width.toFixed(1)} mm.`;
  } else if (!jawAdjusted) {
    lessonStatus.textContent =
      `Step 1 of 3: adjust the jaws from zero toward the sample width of ${lessonPart.width.toFixed(1)} mm.`;
  } else if (!readingMatches) {
    lessonStatus.textContent =
      `Step 2 of 3: read ${measurementReadout.value} mm; adjust until it is within ` +
      `±${toleranceControl.value} mm of ${lessonPart.width.toFixed(1)} mm.`;
  } else {
    lessonStatus.textContent =
      `Step 3 of 3: the reading matches ${lessonPart.width.toFixed(1)} mm. Sort the part to finish this sample.`;
  }
}

function updateLessonCompletionProgress() {
  lessonCompletedCount.value = String(completedLessonParts.size);
  levelTwoEntryButton.hidden = completedLessonParts.size !== levelOneParts.length;
  lessonPartButtons.forEach((button, index) => {
    const lessonPart = levelOneParts[index];
    const isComplete = completedLessonParts.has(index);
    button.classList.toggle("is-complete", isComplete);
    button.setAttribute(
      "aria-label",
      `${lessonPart.label}, ${lessonPart.width.toFixed(1)} millimeters` +
        (isComplete ? ", sorted correctly" : ""),
    );
  });
}

function returnToFreePlay() {
  activeLessonPartIndex = null;
  lessonSorted = false;
  lessonRetryCategory = null;
  lessonPartButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  lessonStatus.textContent = "Custom-width sample loaded. Choose a fixed sample to return to Level 1.";
  updateLessonInstructions();
}

function showLevelCompletion() {
  if (
    levelCompletionShown ||
    levelCompletionDialog.open ||
    completedLessonParts.size !== levelOneParts.length
  ) {
    return;
  }

  completionScore.value = String(playerScore);
  levelCompletionDialog.showModal();
  levelCompletionShown = true;
}

function continueToFreePlay() {
  levelCompletionDialog.close();
  activeLessonPartIndex = null;
  lessonSorted = false;
  lessonRetryCategory = null;
  lessonPartButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  lessonStatus.textContent =
    "Level 1 complete. Generate a random part for free play or choose a sample to practice again.";
  updateLessonInstructions();
  generatePartButton.focus();
}

function restartLevel() {
  resetPauseState();
  levelCompletionDialog.close();
  restartPressureTimer();
  undersizedCount = 0;
  alignedCount = 0;
  oversizedCount = 0;
  undersizedCountOutput.value = "0";
  alignedCountOutput.value = "0";
  oversizedCountOutput.value = "0";
  allSortingBins.forEach((bin) => bin.classList.remove("is-active"));
  completedLessonParts.clear();
  levelCompletionShown = false;
  updateLessonCompletionProgress();
  activeLessonPartIndex = null;
  measurementControl.value = minimumMeasurement.toFixed(1);
  updateMeasurement();
  loadLessonPart(0);
  measurementControl.focus();
}

function restartCurrentLevel() {
  resetPauseState();
  if (isLevelTwo) {
    if (levelTwoResultDialog.open) {
      levelTwoResultDialog.close();
    }
    enterLevelTwo();
    return;
  }

  restartLevel();
}

function setLevelTwoMode(enabled) {
  isLevelTwo = enabled;
  tutorialRoom.hidden = enabled;
  levelTwoBrief.hidden = !enabled;
  levelTwoLanesContainer.hidden = !enabled;
  gameBoard.classList.toggle("is-level-two", enabled);
  instrumentPanel.classList.toggle("is-level-two", enabled);
  caliperStage.classList.toggle("is-level-two", enabled);
  sortingArea.classList.toggle("is-level-two", enabled);
  sortingArea.setAttribute(
    "aria-label",
    enabled ? "Level 2 precision sorting targets" : "Part sorting area",
  );
}

function enterLevelTwo() {
  resetPauseState();
  levelCompletionDialog.close();
  if (levelTwoResultDialog.open) {
    levelTwoResultDialog.close();
  }
  activeLessonPartIndex = null;
  levelTwoFinished = false;
  lessonSorted = false;
  lessonRetryCategory = null;
  levelTwoCounts.fill(0);
  levelTwoCountOutputs.forEach((output) => {
    output.value = "0";
  });
  levelTwoBins.forEach((bin) => bin.classList.remove("is-active"));
  setLevelTwoMode(true);
  restartPressureTimer();
  levelTwoLaneControllers.forEach((lane) => lane.start());
  levelTwoLanesContainer.querySelector("[data-lane-measurement]").focus();
}

function returnToLevelOne() {
  resetPauseState();
  levelTwoFinished = false;
  setLevelTwoMode(false);
  restartPressureTimer();
  loadLessonPart(0);
  measurementControl.focus();
}

function updatePartWidth() {
  const partWidth = partWidthControl.valueAsNumber;
  if (
    activeLessonPartIndex !== null &&
    partWidth !== levelOneParts[activeLessonPartIndex].width
  ) {
    returnToFreePlay();
  }

  if (
    !partWidthControl.validity.valid ||
    !Number.isFinite(partWidth) ||
    partWidth < minimumMeasurement ||
    partWidth > maximumMeasurement
  ) {
    updateComparison();
    return;
  }

  const partWidthPercent = getMeasurementFraction(partWidth) * jawTravelPercent;
  caliperStage.style.setProperty("--part-left", `${50 - partWidthPercent / 2}%`);
  caliperStage.style.setProperty("--part-width", `${partWidthPercent}%`);
  updateComparison();
  updateLessonInstructions();
}

function updateTolerance() {
  updateComparison();
  updateLessonInstructions();
}

function animatePartArrival() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sortPartButton.disabled = false;
    sortingStatus.textContent = "Part is at the jaws. Adjust spacing, then sort.";
    return;
  }

  const travelDistance = caliperStage.clientWidth + measuredPart.getBoundingClientRect().width;
  const animation = measuredPart.animate(
    [
      { transform: `translateX(-${travelDistance}px)`, opacity: 0 },
      { offset: 0.78, transform: "translateX(-0.75rem)", opacity: 1 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    {
      duration: 1100,
      easing: "cubic-bezier(0.2, 0.65, 0.3, 1)",
      fill: "none",
    },
  );
  animation.addEventListener(
    "finish",
    () => {
      sortPartButton.disabled = false;
      sortingStatus.textContent = "Part is at the jaws. Adjust spacing, then sort.";
    },
    { once: true },
  );
}

function animatePartToBin(bin) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    measuredPart.classList.add("is-sorted");
    return;
  }

  const partBounds = measuredPart.getBoundingClientRect();
  const binBounds = bin.getBoundingClientRect();
  const horizontalTravel =
    binBounds.left + binBounds.width / 2 - (partBounds.left + partBounds.width / 2);
  const verticalTravel =
    binBounds.top + binBounds.height / 2 - (partBounds.top + partBounds.height / 2);
  const animation = measuredPart.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate(${horizontalTravel}px, ${verticalTravel}px) scale(0.22)`,
        opacity: 0.6,
      },
    ],
    {
      duration: 700,
      easing: "ease-in",
      fill: "forwards",
    },
  );
  animation.addEventListener(
    "finish",
    () => measuredPart.classList.add("is-sorted"),
    { once: true },
  );
}

function detectPartCollisions() {
  const partBounds = measuredPart.getBoundingClientRect();
  const leftJawBounds = leftJaw.getBoundingClientRect();
  const rightJawBounds = rightJaw.getBoundingClientRect();
  const stageBounds = caliperStage.getBoundingClientRect();
  const tolerance = toleranceControl.valueAsNumber;
  const tolerancePixels =
    (tolerance / (maximumMeasurement - minimumMeasurement)) *
    (jawTravelPercent / 100) *
    stageBounds.width;
  const collisionAllowance = tolerancePixels / 2;
  const overlapsVertically =
    partBounds.top < leftJawBounds.bottom && partBounds.bottom > leftJawBounds.top;
  const hitsLeftJaw =
    overlapsVertically &&
    partBounds.left < leftJawBounds.right - collisionAllowance &&
    partBounds.right > leftJawBounds.left;
  const hitsRightJaw =
    overlapsVertically &&
    partBounds.right > rightJawBounds.left + collisionAllowance &&
    partBounds.left < rightJawBounds.right;

  return hitsLeftJaw || hitsRightJaw;
}

function createLevelTwoLane(root, laneLetter) {
  const stage = root.querySelector("[data-lane-stage]");
  const part = root.querySelector("[data-lane-part]");
  const leftLaneJaw = root.querySelector(".caliper-jaw-left");
  const rightLaneJaw = root.querySelector(".caliper-jaw-right");
  const measurementInput = root.querySelector("[data-lane-measurement]");
  const measurementReadout = root.querySelector("[data-lane-readout]");
  const widthInput = root.querySelector("[data-lane-width]");
  const toleranceInput = root.querySelector("[data-lane-tolerance]");
  const accuracyOutput = root.querySelector("[data-lane-accuracy]");
  const partName = root.querySelector("[data-lane-part-name]");
  const comparison = root.querySelector("[data-lane-comparison]");
  const differenceOutput = root.querySelector("[data-lane-difference]");
  const sortingStatus = root.querySelector("[data-lane-sort-status]");
  const generateButton = root.querySelector("[data-lane-generate]");
  const sortButton = root.querySelector("[data-lane-sort]");
  const mirrorSwitchButton = root.querySelector("[data-lane-mirror]");
  const mirrorPanelSurface = root.querySelector("[data-mirror-surface]");
  const mirrorDirectionOutput = root.querySelector("[data-mirror-direction]");
  const mirrorTargetOutput = root.querySelector("[data-mirror-target]");
  const targetsArea = root.querySelector("[data-lane-targets]");
  const laneLabelElement = root.querySelector(".lane-label");
  const laneTitleElement = root.querySelector(".lane-title");
  const laneBins = [...root.querySelectorAll("[data-target-category]")];
  const laneCountOutputs = laneBins.map((bin) => bin.querySelector("[data-target-count]"));

  if (
    !(stage instanceof HTMLElement) ||
    !(part instanceof HTMLElement) ||
    !(leftLaneJaw instanceof HTMLElement) ||
    !(rightLaneJaw instanceof HTMLElement) ||
    !(measurementInput instanceof HTMLInputElement) ||
    !(measurementReadout instanceof HTMLOutputElement) ||
    !(widthInput instanceof HTMLInputElement) ||
    !(toleranceInput instanceof HTMLInputElement) ||
    !(accuracyOutput instanceof HTMLOutputElement) ||
    !(partName instanceof HTMLElement) ||
    !(comparison instanceof HTMLElement) ||
    !(differenceOutput instanceof HTMLOutputElement) ||
    !(sortingStatus instanceof HTMLElement) ||
    !(generateButton instanceof HTMLButtonElement) ||
    !(sortButton instanceof HTMLButtonElement) ||
    !(mirrorSwitchButton instanceof HTMLButtonElement) ||
    !(mirrorPanelSurface instanceof HTMLElement) ||
    !(mirrorDirectionOutput instanceof HTMLElement) ||
    !(mirrorTargetOutput instanceof HTMLElement) ||
    !(targetsArea instanceof HTMLElement) ||
    !(laneLabelElement instanceof HTMLElement) ||
    !(laneTitleElement instanceof HTMLElement) ||
    laneBins.length !== levelTwoTargetCategories.length ||
    laneCountOutputs.some((output) => !(output instanceof HTMLOutputElement))
  ) {
    throw new Error(`Level 2 lane ${laneLetter} is missing a required control or sorting target.`);
  }

  const laneLabel = `Lane ${laneLetter}`;
  const targetLabels = ["Far undersized", "Undersized", "Aligned", "Oversized", "Far oversized"];
  let isMirrored = false;
  let mirrorAngle = 0;
  let requiredMirrorAngle = 0;
  let accurateSortCount = 0;
  let partIsTraveling = false;

  root.setAttribute("aria-label", `${laneLabel} independent sorting lane`);
  laneLabelElement.textContent = laneLabel;
  laneTitleElement.textContent =
    laneLetter === "A" ? "North manuscript" : "South manuscript";
  targetsArea.setAttribute("aria-label", `${laneLabel} sorting targets`);
  measurementInput.setAttribute("aria-label", `${laneLabel} jaw spacing in millimeters`);
  widthInput.setAttribute("aria-label", `${laneLabel} incoming part width in millimeters`);
  toleranceInput.setAttribute("aria-label", `${laneLabel} tolerance in millimeters`);
  sortButton.textContent = `Sort ${laneLabel}`;
  laneCountOutputs.forEach((output, index) => {
    output.setAttribute("aria-label", `${laneLabel} ${targetLabels[index].toLowerCase()} parts`);
  });

  function updateComparison() {
    const partWidth = widthInput.valueAsNumber;
    const tolerance = toleranceInput.valueAsNumber;
    if (
      !widthInput.validity.valid ||
      !Number.isFinite(partWidth) ||
      partWidth < minimumMeasurement ||
      partWidth > maximumMeasurement ||
      !toleranceInput.validity.valid ||
      !Number.isFinite(tolerance) ||
      tolerance < 0 ||
      tolerance > maximumMeasurement
    ) {
      comparison.textContent = "Enter a valid part width and tolerance for this lane.";
      comparison.dataset.state = "invalid";
      differenceOutput.value = "—";
      return;
    }

    const differenceSteps =
      Math.round((Number(measurementInput.value) - partWidth) / measurementStep);
    const toleranceSteps = Math.round(tolerance / measurementStep);
    const difference = differenceSteps * measurementStep;
    differenceOutput.value = `${difference > 0 ? "+" : ""}${difference.toFixed(1)} mm`;
    comparison.textContent =
      Math.abs(differenceSteps) <= toleranceSteps
        ? `Reading is within ±${tolerance.toFixed(1)} mm tolerance.`
        : difference > 0
          ? `Jaws are ${difference.toFixed(1)} mm too wide.`
          : `Jaws are ${Math.abs(difference).toFixed(1)} mm too narrow.`;
    comparison.dataset.state =
      Math.abs(differenceSteps) <= toleranceSteps ? "match" : difference > 0 ? "wide" : "narrow";
  }

  function updatePartWidth() {
    const partWidth = widthInput.valueAsNumber;
    if (
      widthInput.validity.valid &&
      Number.isFinite(partWidth) &&
      partWidth >= minimumMeasurement &&
      partWidth <= maximumMeasurement
    ) {
      const partWidthPercent = getMeasurementFraction(partWidth) * jawTravelPercent;
      stage.style.setProperty("--part-left", `${50 - partWidthPercent / 2}%`);
      stage.style.setProperty("--part-width", `${partWidthPercent}%`);
    }
    updateComparison();
  }

  function updateMeasurement() {
    const measurement = Number(measurementInput.value);
    const jawGap = getMeasurementFraction(measurement) * jawTravelPercent;
    measurementReadout.value = measurement.toFixed(1);
    measurementInput.setAttribute("aria-valuetext", `${measurement.toFixed(1)} millimeters`);
    stage.style.setProperty("--jaw-left", `${50 - jawGap / 2}%`);
    stage.style.setProperty("--jaw-right", `${50 + jawGap / 2}%`);
    stage.style.setProperty("--jaw-gap", `${jawGap}%`);
    updateComparison();
  }

  function setMeasurement(value) {
    startPressureTimer();
    const boundedValue = Math.min(maximumMeasurement, Math.max(minimumMeasurement, value));
    const steppedValue =
      Math.round((boundedValue - minimumMeasurement) / measurementStep) * measurementStep +
      minimumMeasurement;
    measurementInput.value = steppedValue.toFixed(1);
    updateMeasurement();
  }

  function setMeasurementFromPointer(event) {
    const bounds = stage.getBoundingClientRect();
    if (!bounds.width) {
      return;
    }

    const position = (event.clientX - bounds.left) / bounds.width;
    const distanceFromCenter = Math.abs(position - 0.5) * 2;
    const measurementFraction = Math.min(distanceFromCenter / (jawTravelPercent / 100), 1);
    setMeasurement(
      minimumMeasurement + measurementFraction * (maximumMeasurement - minimumMeasurement),
    );
  }

  function detectCollision() {
    const partBounds = part.getBoundingClientRect();
    const leftJawBounds = leftLaneJaw.getBoundingClientRect();
    const rightJawBounds = rightLaneJaw.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    const tolerancePixels =
      (toleranceInput.valueAsNumber / (maximumMeasurement - minimumMeasurement)) *
      (jawTravelPercent / 100) *
      stageBounds.width;
    const collisionAllowance = tolerancePixels / 2;
    const overlapsVertically =
      partBounds.top < leftJawBounds.bottom && partBounds.bottom > leftJawBounds.top;
    const hitsLeftJaw =
      overlapsVertically &&
      partBounds.left < leftJawBounds.right - collisionAllowance &&
      partBounds.right > leftJawBounds.left;
    const hitsRightJaw =
      overlapsVertically &&
      partBounds.right > rightJawBounds.left + collisionAllowance &&
      partBounds.left < rightJawBounds.right;

    return hitsLeftJaw || hitsRightJaw;
  }

  function updateMirrorPanel() {
    const directionDescription = isMirrored ? "right to left" : "left to right";
    const displayedMirrorAngle = mirrorAngle % 360;
    root.classList.toggle("is-mirrored", isMirrored);
    root.classList.toggle(
      "has-target-mirror-angle",
      displayedMirrorAngle === requiredMirrorAngle,
    );
    mirrorPanelSurface.style.setProperty("--mirror-angle", `${mirrorAngle}deg`);
    mirrorSwitchButton.setAttribute("aria-pressed", String(isMirrored));
    mirrorSwitchButton.setAttribute(
      "aria-label",
      `${laneLabel} mirror switch is ${isMirrored ? "active" : "inactive"}. ` +
        `Incoming parts travel ${directionDescription}. Mirror angle: ${displayedMirrorAngle} degrees; ` +
        `this part requires ${requiredMirrorAngle} degrees. ` +
        "Activate to rotate the panel 45 degrees.",
    );
    mirrorDirectionOutput.textContent =
      `Incoming: ${directionDescription} - Panel: ${displayedMirrorAngle} deg`;
  }

  function animateArrival() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      partIsTraveling = false;
      sortButton.disabled = false;
      sortingStatus.textContent = `${partName.textContent} is ready in ${laneLabel}.`;
      return;
    }

    const travelDistance = stage.clientWidth + part.getBoundingClientRect().width;
    const travelDirection = isMirrored ? 1 : -1;
    const arrivalDuration = Math.round(
      levelTwoArrivalInitialDuration -
        (levelTwoArrivalInitialDuration - levelTwoArrivalMinimumDuration) *
          getPressureProgress(),
    );
    partIsTraveling = true;
    const animation = part.animate(
      [
        { transform: `translateX(${travelDirection * travelDistance}px)`, opacity: 0 },
        {
          offset: 0.78,
          transform: `translateX(${travelDirection * 0.75}rem)`,
          opacity: 1,
        },
        { transform: "translateX(0)", opacity: 1 },
      ],
      {
        duration: arrivalDuration,
        easing: "cubic-bezier(0.2, 0.65, 0.3, 1)",
        fill: "none",
      },
    );
    animation.addEventListener(
      "finish",
      () => {
        partIsTraveling = false;
        sortButton.disabled = false;
        sortingStatus.textContent = `${partName.textContent} is ready in ${laneLabel}.`;
      },
      { once: true },
    );
  }

  function generatePart() {
    startPressureTimer();
    const availableMirrorAngles = levelTwoMirrorAngles.filter(
      (angle) => angle !== mirrorAngle % 360,
    );
    requiredMirrorAngle =
      availableMirrorAngles[Math.floor(Math.random() * availableMirrorAngles.length)];
    mirrorTargetOutput.textContent = `${requiredMirrorAngle} deg`;
    updateMirrorPanel();
    const availableAppearances = partAppearances.filter(
      (appearance) => appearance.material !== part.dataset.material,
    );
    const appearance = availableAppearances[Math.floor(Math.random() * availableAppearances.length)];
    const currentWidth = widthInput.valueAsNumber;
    let generatedWidth;

    do {
      const widthInTenths =
        Math.floor(
          Math.random() * (maximumGeneratedWidthTenths - minimumGeneratedWidthTenths + 1),
        ) + minimumGeneratedWidthTenths;
      generatedWidth = widthInTenths / 10;
    } while (generatedWidth === currentWidth);

    part.getAnimations().forEach((animation) => animation.cancel());
    part.classList.remove("is-sorted");
    laneBins.forEach((bin) => bin.classList.remove("is-active"));
    sortButton.disabled = true;
    widthInput.value = generatedWidth.toFixed(1);
    part.dataset.material = appearance.material;
    part.dataset.shape = appearance.shape;
    partName.textContent = appearance.label;
    updatePartWidth();
    sortingStatus.textContent = `${appearance.label} is traveling through ${laneLabel}.`;
    animateArrival();
  }

  function activateMirrorSwitch() {
    mirrorAngle += 45;
    isMirrored = !isMirrored;
    updateMirrorPanel();

    if (partIsTraveling) {
      part.getAnimations().forEach((animation) => animation.cancel());
      animateArrival();
    }
  }

  function animateToTarget(targetBin) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      part.classList.add("is-sorted");
      return;
    }

    const partBounds = part.getBoundingClientRect();
    const binBounds = targetBin.getBoundingClientRect();
    const horizontalTravel =
      binBounds.left + binBounds.width / 2 - (partBounds.left + partBounds.width / 2);
    const verticalTravel =
      binBounds.top + binBounds.height / 2 - (partBounds.top + partBounds.height / 2);
    const animation = part.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        {
          transform: `translate(${horizontalTravel}px, ${verticalTravel}px) scale(0.22)`,
          opacity: 0.6,
        },
      ],
      { duration: 700, easing: "ease-in", fill: "forwards" },
    );
    animation.addEventListener(
      "finish",
      () => part.classList.add("is-sorted"),
      { once: true },
    );
  }

  function sortPart() {
    if (sortButton.disabled || levelTwoFinished) {
      return;
    }
    if (!widthInput.validity.valid || !toleranceInput.validity.valid) {
      updateComparison();
      sortingStatus.textContent = `Enter valid width and tolerance values for ${laneLabel}.`;
      return;
    }

    startPressureTimer();
    if (getPressureProgress() >= 1) {
      updatePressure();
      return;
    }

    const partWidth = widthInput.valueAsNumber;
    const tolerance = toleranceInput.valueAsNumber;
    const differenceSteps =
      Math.round((Number(measurementInput.value) - partWidth) / measurementStep);
    const toleranceSteps = Math.round(tolerance / measurementStep);
    const targetIndex = getLevelTwoTargetIndex(differenceSteps, toleranceSteps);
    const displayedMirrorAngle = mirrorAngle % 360;
    const mirrorIsAligned = displayedMirrorAngle === requiredMirrorAngle;
    const targetBin = laneBins[targetIndex];
    const accuratelySorted = targetIndex === 2 && mirrorIsAligned;
    laneBins.forEach((bin, index) => {
      bin.classList.toggle("is-active", index === targetIndex);
    });
    laneCountOutputs[targetIndex].value = String(
      Number(laneCountOutputs[targetIndex].value) + 1,
    );
    sortButton.disabled = true;

    if (accuratelySorted) {
      accurateSortCount = Math.min(
        accurateSortCount + 1,
        levelTwoAccurateSortsRequired,
      );
      accuracyOutput.value =
        `${accurateSortCount} / ${levelTwoAccurateSortsRequired}`;
      root.classList.toggle(
        "has-victory-target",
        accurateSortCount >= levelTwoAccurateSortsRequired,
      );
      playerScore += pointsPerAlignedPart;
      playerScoreOutput.value = String(playerScore);
      sortingStatus.textContent =
        `${laneLabel} aligned the part and mirror. +${pointsPerAlignedPart} points; total ${playerScore}.`;
    } else if (targetIndex === 2) {
      sortingStatus.textContent =
        `${laneLabel} measured within tolerance, but the mirror is at ${displayedMirrorAngle} deg. ` +
        `This part required ${requiredMirrorAngle} deg. No points awarded.`;
    } else {
      const side = targetIndex < 2 ? "too narrow" : "too wide";
      const distance =
        targetIndex === 0 || targetIndex === 4
          ? "more than twice the tolerance"
          : "outside tolerance but no more than twice the tolerance";
      sortingStatus.textContent = `${laneLabel} sorted ${targetLabels[targetIndex].toLowerCase()}: ` +
        `the reading is ${distance} ${side}${detectCollision() ? "; jaw contact detected." : "."}` +
        (mirrorIsAligned
          ? ""
          : ` Mirror is at ${displayedMirrorAngle} deg; this part requires ${requiredMirrorAngle} deg.`);
    }

    animateToTarget(targetBin);
    if (
      accuratelySorted &&
      levelTwoLaneControllers.every((lane) => lane.hasReachedVictoryTarget())
    ) {
      finishLevelTwo(true);
    }
  }

  function handleKeydown(event) {
    const currentMeasurement = Number(measurementInput.value);
    const fineStep = measurementStep;
    const coarseStep = measurementStep * 10;
    let nextMeasurement;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        nextMeasurement = currentMeasurement + fineStep;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        nextMeasurement = currentMeasurement - fineStep;
        break;
      case "PageUp":
        nextMeasurement = currentMeasurement + coarseStep;
        break;
      case "PageDown":
        nextMeasurement = currentMeasurement - coarseStep;
        break;
      case "Home":
        nextMeasurement = minimumMeasurement;
        break;
      case "End":
        nextMeasurement = maximumMeasurement;
        break;
      default:
        return;
    }

    event.preventDefault();
    setMeasurement(nextMeasurement);
  }

  function handlePointerDown(event) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      !(event.target instanceof Element) ||
      event.target.closest(".sorting-area, .lane-mirror-panel")
    ) {
      return;
    }

    startPressureTimer();
    stage.setPointerCapture(event.pointerId);
    stage.classList.add("is-dragging");
    setMeasurementFromPointer(event);
  }

  function handlePointerMove(event) {
    if (stage.hasPointerCapture(event.pointerId)) {
      setMeasurementFromPointer(event);
    }
  }

  function handlePointerEnd(event) {
    if (!stage.hasPointerCapture(event.pointerId)) {
      return;
    }

    stage.releasePointerCapture(event.pointerId);
    stage.classList.remove("is-dragging");
  }

  measurementInput.addEventListener("input", () => {
    startPressureTimer();
    updateMeasurement();
  });
  measurementInput.addEventListener("keydown", handleKeydown);
  widthInput.addEventListener("input", updatePartWidth);
  toleranceInput.addEventListener("input", updateComparison);
  generateButton.addEventListener("click", generatePart);
  sortButton.addEventListener("click", sortPart);
  mirrorSwitchButton.addEventListener("click", activateMirrorSwitch);
  stage.addEventListener("pointerdown", handlePointerDown);
  stage.addEventListener("pointermove", handlePointerMove);
  stage.addEventListener("pointerup", handlePointerEnd);
  stage.addEventListener("pointercancel", handlePointerEnd);
  updateMirrorPanel();

  function setControlsDisabled(disabled) {
    measurementInput.disabled = disabled;
    widthInput.disabled = disabled;
    toleranceInput.disabled = disabled;
    generateButton.disabled = disabled;
    sortButton.disabled = disabled;
    mirrorSwitchButton.disabled = disabled;
    if (disabled) {
      setElementAnimationsPaused(part, true);
    }
  }

  return {
    start() {
      isMirrored = false;
      mirrorAngle = 0;
      accurateSortCount = 0;
      root.classList.remove("has-victory-target");
      updateMirrorPanel();
      accuracyOutput.value = `0 / ${levelTwoAccurateSortsRequired}`;
      setControlsDisabled(false);
      measurementInput.value = minimumMeasurement.toFixed(1);
      widthInput.value = "32.5";
      toleranceInput.value = "0.1";
      laneBins.forEach((bin) => {
        bin.classList.remove("is-active");
      });
      laneCountOutputs.forEach((output) => {
        output.value = "0";
      });
      updateMeasurement();
      generatePart();
    },
    hasReachedVictoryTarget() {
      return accurateSortCount >= levelTwoAccurateSortsRequired;
    },
    getAccurateSortCount() {
      return accurateSortCount;
    },
    setFinished(disabled) {
      setControlsDisabled(disabled);
    },
    setPaused(paused) {
      setElementAnimationsPaused(part, paused);
    },
  };
}

function presentPart(appearance, width, statusMessage) {
  measuredPart.getAnimations().forEach((animation) => animation.cancel());
  measuredPart.classList.remove("is-sorted");
  sortPartButton.disabled = true;
  allSortingBins.forEach((bin) => bin.classList.remove("is-active"));
  partWidthControl.value = width.toFixed(1);
  measuredPart.dataset.material = appearance.material;
  measuredPart.dataset.shape = appearance.shape;
  partKind.textContent = appearance.label;
  updatePartWidth();
  sortingStatus.textContent = statusMessage;
  animatePartArrival();
}

function loadLessonPart(index) {
  const lessonPart = levelOneParts[index];
  if (!lessonPart) {
    throw new RangeError(`Unknown Level 1 practice sample: ${index}`);
  }

  startPressureTimer();
  activeLessonPartIndex = index;
  lessonSorted = false;
  lessonRetryCategory = null;
  lessonPartButtons.forEach((button, buttonIndex) => {
    button.setAttribute("aria-pressed", String(buttonIndex === index));
  });
  presentPart(lessonPart, lessonPart.width, `${lessonPart.label} is traveling toward the jaws.`);
}

function sortPart() {
  if (sortPartButton.disabled) {
    return;
  }

  if (!partWidthControl.validity.valid || !toleranceControl.validity.valid) {
    updateComparison();
    sortingStatus.textContent = "Enter valid part width and tolerance values before sorting.";
    return;
  }

  startPressureTimer();
  const partWidth = partWidthControl.valueAsNumber;
  const jawSpacing = Number(measurementControl.value);
  const tolerance = toleranceControl.valueAsNumber;
  const differenceSteps = Math.round((jawSpacing - partWidth) / measurementStep);
  const toleranceSteps = Math.round(tolerance / measurementStep);
  const collidesWithJaw = detectPartCollisions();
  let category;
  let targetIndex = -1;
  let targetBin;

  if (isLevelTwo) {
    targetIndex = getLevelTwoTargetIndex(differenceSteps, toleranceSteps);
    category = levelTwoTargetCategories[targetIndex];
    targetBin = levelTwoBins[targetIndex];
    levelTwoCounts[targetIndex] += 1;
    levelTwoCountOutputs[targetIndex].value = String(levelTwoCounts[targetIndex]);
  } else {
    category = collidesWithJaw || differenceSteps < -toleranceSteps
      ? "undersized"
      : differenceSteps > toleranceSteps
        ? "oversized"
        : "aligned";
    targetBin =
      category === "undersized"
        ? undersizedBin
        : category === "oversized"
          ? oversizedBin
          : alignedBin;
  }

  sortPartButton.disabled = true;
  allSortingBins.forEach((bin) => {
    bin.classList.toggle("is-active", bin === targetBin);
  });

  const collisionNote = isLevelTwo && collidesWithJaw ? " Jaw contact detected." : "";
  if (!isLevelTwo && category === "undersized") {
    undersizedCount += 1;
    undersizedCountOutput.value = String(undersizedCount);
    sortingStatus.textContent = collidesWithJaw
      ? "Sorted as undersized — the part collided with a jaw."
      : "Sorted as undersized — measured width is below tolerance.";
  } else if (!isLevelTwo && category === "oversized") {
    oversizedCount += 1;
    oversizedCountOutput.value = String(oversizedCount);
    sortingStatus.textContent = "Sorted as oversized — measured width is above tolerance.";
  } else {
    if (!isLevelTwo) {
      alignedCount += 1;
      alignedCountOutput.value = String(alignedCount);
    }
    if (category === "aligned") {
      playerScore += pointsPerAlignedPart;
      playerScoreOutput.value = String(playerScore);
      sortingStatus.textContent =
        `Sorted as aligned — +${pointsPerAlignedPart} points. Total: ${playerScore}.${collisionNote}`;
    } else if (targetIndex === 0) {
      sortingStatus.textContent =
        `Sorted far under — the reading is more than twice the tolerance too narrow.${collisionNote}`;
    } else if (targetIndex === 1) {
      sortingStatus.textContent =
        `Sorted under — the reading is outside tolerance but no more than twice the tolerance.${collisionNote}`;
    } else if (targetIndex === 3) {
      sortingStatus.textContent =
        `Sorted over — the reading is outside tolerance but no more than twice the tolerance.${collisionNote}`;
    } else {
      sortingStatus.textContent =
        `Sorted far over — the reading is more than twice the tolerance too wide.${collisionNote}`;
    }
  }

  if (activeLessonPartIndex !== null) {
    lessonSorted = category === "aligned";
    lessonRetryCategory = lessonSorted ? null : category;
    updateLessonInstructions();
    if (lessonSorted) {
      completedLessonParts.add(activeLessonPartIndex);
      updateLessonCompletionProgress();
      showLevelCompletion();
    }
  }

  animatePartToBin(targetBin);
}

function generatePart() {
  startPressureTimer();
  const availableAppearances = partAppearances.filter(
    (appearance) => appearance.material !== measuredPart.dataset.material,
  );
  const appearance = availableAppearances[Math.floor(Math.random() * availableAppearances.length)];
  const currentWidth = partWidthControl.valueAsNumber;
  let generatedWidth;

  do {
    const widthInTenths =
      Math.floor(
        Math.random() * (maximumGeneratedWidthTenths - minimumGeneratedWidthTenths + 1),
      ) + minimumGeneratedWidthTenths;
    generatedWidth = widthInTenths / 10;
  } while (generatedWidth === currentWidth);

  returnToFreePlay();
  presentPart(appearance, generatedWidth, `${appearance.label} is traveling toward the jaws.`);
}

function updateMeasurement() {
  const measurement = Number(measurementControl.value);
  const jawGap = getMeasurementFraction(measurement) * jawTravelPercent;

  measurementReadout.value = measurement.toFixed(1);
  measurementControl.setAttribute("aria-valuetext", `${measurement.toFixed(1)} millimeters`);
  caliperStage.style.setProperty("--jaw-left", `${50 - jawGap / 2}%`);
  caliperStage.style.setProperty("--jaw-right", `${50 + jawGap / 2}%`);
  caliperStage.style.setProperty("--jaw-gap", `${jawGap}%`);
  updateComparison();
  updateLessonInstructions();
}

function setMeasurement(value) {
  startPressureTimer();
  const boundedValue = Math.min(maximumMeasurement, Math.max(minimumMeasurement, value));
  const steppedValue =
    Math.round((boundedValue - minimumMeasurement) / measurementStep) * measurementStep +
    minimumMeasurement;

  measurementControl.value = steppedValue.toFixed(1);
  updateMeasurement();
}

function setMeasurementFromPointer(event) {
  const bounds = caliperStage.getBoundingClientRect();
  if (!bounds.width) {
    return;
  }

  const position = (event.clientX - bounds.left) / bounds.width;
  const distanceFromCenter = Math.abs(position - 0.5) * 2;
  const measurementFraction = Math.min(distanceFromCenter / (jawTravelPercent / 100), 1);
  setMeasurement(
    minimumMeasurement + measurementFraction * (maximumMeasurement - minimumMeasurement),
  );
}

function handleMeasurementKeydown(event) {
  const currentMeasurement = Number(measurementControl.value);
  const fineStep = measurementStep;
  const coarseStep = measurementStep * 10;
  let nextMeasurement;

  switch (event.key) {
    case "ArrowRight":
    case "ArrowUp":
      nextMeasurement = currentMeasurement + fineStep;
      break;
    case "ArrowLeft":
    case "ArrowDown":
      nextMeasurement = currentMeasurement - fineStep;
      break;
    case "PageUp":
      nextMeasurement = currentMeasurement + coarseStep;
      break;
    case "PageDown":
      nextMeasurement = currentMeasurement - coarseStep;
      break;
    case "Home":
      nextMeasurement = minimumMeasurement;
      break;
    case "End":
      nextMeasurement = maximumMeasurement;
      break;
    default:
      return;
  }

  event.preventDefault();
  setMeasurement(nextMeasurement);
}

function isTextEntryTarget(target) {
  return (
    target instanceof Element &&
    target.closest('input[type="text"], textarea, [contenteditable="true"]') !== null
  );
}

function handleGameShortcuts(event) {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }

  if (event.key === "Escape" && isPaused) {
    event.preventDefault();
    resumeGame();
    return;
  }

  const key = event.key.toLowerCase();
  const aDialogIsOpen =
    pauseDialog.open || levelCompletionDialog.open || levelTwoResultDialog.open;
  if (
    key === "r" &&
    (aDialogIsOpen || !isTextEntryTarget(event.target))
  ) {
    event.preventDefault();
    restartCurrentLevel();
    return;
  }

  if (key !== "p" || levelCompletionDialog.open || levelTwoResultDialog.open) {
    return;
  }
  if (pauseDialog.open || !isTextEntryTarget(event.target)) {
    event.preventDefault();
    if (isPaused) {
      resumeGame();
    } else {
      pauseGame();
    }
  }
}

function handlePointerDown(event) {
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    !(event.target instanceof Element) ||
    event.target.closest(".sorting-area")
  ) {
    return;
  }

  startPressureTimer();
  caliperStage.setPointerCapture(event.pointerId);
  caliperStage.classList.add("is-dragging");
  setMeasurementFromPointer(event);
}

function handlePointerMove(event) {
  if (caliperStage.hasPointerCapture(event.pointerId)) {
    setMeasurementFromPointer(event);
  }
}

function handlePointerEnd(event) {
  if (!caliperStage.hasPointerCapture(event.pointerId)) {
    return;
  }

  caliperStage.releasePointerCapture(event.pointerId);
  caliperStage.classList.remove("is-dragging");
}

const levelTwoLaneControllers = ["A", "B"].map((laneLetter) => {
  const laneTemplate = levelTwoLaneTemplate.content.firstElementChild;
  if (!(laneTemplate instanceof HTMLElement)) {
    throw new Error("The Level 2 lane template is missing its lane markup.");
  }

  const laneRoot = laneTemplate.cloneNode(true);
  if (!(laneRoot instanceof HTMLElement)) {
    throw new Error(`Could not create Level 2 lane ${laneLetter}.`);
  }

  levelTwoLanesContainer.append(laneRoot);
  return createLevelTwoLane(laneRoot, laneLetter);
});
const levelTwoCaliperStages = [
  ...levelTwoLanesContainer.querySelectorAll(".caliper-stage"),
];

measurementControl.addEventListener("input", () => {
  startPressureTimer();
  updateMeasurement();
});
partWidthControl.addEventListener("input", updatePartWidth);
toleranceControl.addEventListener("input", updateTolerance);
generatePartButton.addEventListener("click", generatePart);
lessonPartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    loadLessonPart(Number(button.dataset.lessonPart));
  });
});
sortPartButton.addEventListener("click", sortPart);
continueFreePlayButton.addEventListener("click", continueToFreePlay);
restartLevelButton.addEventListener("click", restartCurrentLevel);
enterLevelTwoButton.addEventListener("click", enterLevelTwo);
levelTwoEntryButton.addEventListener("click", enterLevelTwo);
returnLevelOneButton.addEventListener("click", returnToLevelOne);
restartLevelTwoButton.addEventListener("click", () => {
  levelTwoResultDialog.close();
  enterLevelTwo();
});
returnLevelOneFromResultButton.addEventListener("click", () => {
  levelTwoResultDialog.close();
  returnToLevelOne();
});
levelTwoResultDialog.addEventListener("cancel", (event) => event.preventDefault());
pauseGameButton.addEventListener("click", () => {
  if (isPaused) {
    resumeGame();
  } else {
    pauseGame();
  }
});
restartGameButton.addEventListener("click", restartCurrentLevel);
resumeGameButton.addEventListener("click", resumeGame);
restartFromPauseButton.addEventListener("click", restartCurrentLevel);
pauseDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  resumeGame();
});
document.addEventListener("keydown", handleGameShortcuts);
measurementControl.addEventListener("keydown", handleMeasurementKeydown);
caliperStage.addEventListener("pointerdown", handlePointerDown);
caliperStage.addEventListener("pointermove", handlePointerMove);
caliperStage.addEventListener("pointerup", handlePointerEnd);
caliperStage.addEventListener("pointercancel", handlePointerEnd);
updatePartWidth();
updateMeasurement();
updateLessonInstructions();
updateLessonCompletionProgress();
