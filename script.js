"use strict";

const measurementControl = document.getElementById("measurement-control");
const measurementReadout = document.getElementById("measurement-readout");
const partWidthControl = document.getElementById("part-width-control");
const toleranceControl = document.getElementById("tolerance-control");
const generatePartButton = document.getElementById("generate-part");
const measuredPart = document.getElementById("measured-part");
const partKind = document.getElementById("part-kind");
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
  !(measuredPart instanceof HTMLElement) ||
  !(partKind instanceof HTMLElement) ||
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
const minimumGeneratedWidthTenths = 50;
const maximumGeneratedWidthTenths = 950;

function getMeasurementFraction(measurement) {
  return (measurement - minimumMeasurement) / (maximumMeasurement - minimumMeasurement);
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
    comparisonStatus.textContent = "Within tolerance — correctly aligned";
    comparisonStatus.dataset.state = "match";
  } else if (difference > 0) {
    comparisonStatus.textContent = `Out of tolerance — jaws are ${difference.toFixed(1)} mm too wide`;
    comparisonStatus.dataset.state = "wide";
  } else {
    comparisonStatus.textContent = `Out of tolerance — jaws are ${Math.abs(difference).toFixed(1)} mm too narrow`;
    comparisonStatus.dataset.state = "narrow";
  }
}

function updatePartWidth() {
  const partWidth = partWidthControl.valueAsNumber;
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
}

function updateTolerance() {
  updateComparison();
}

function animatePartArrival() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const travelDistance = caliperStage.clientWidth + measuredPart.getBoundingClientRect().width;
  measuredPart.animate(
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
}

function generatePart() {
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

  partWidthControl.value = generatedWidth.toFixed(1);
  measuredPart.dataset.material = appearance.material;
  measuredPart.dataset.shape = appearance.shape;
  partKind.textContent = appearance.label;
  updatePartWidth();
  animatePartArrival();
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
}

function setMeasurement(value) {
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

function handlePointerDown(event) {
  if (!event.isPrimary || event.button !== 0) {
    return;
  }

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

measurementControl.addEventListener("input", updateMeasurement);
partWidthControl.addEventListener("input", updatePartWidth);
toleranceControl.addEventListener("input", updateTolerance);
generatePartButton.addEventListener("click", generatePart);
measurementControl.addEventListener("keydown", handleMeasurementKeydown);
caliperStage.addEventListener("pointerdown", handlePointerDown);
caliperStage.addEventListener("pointermove", handlePointerMove);
caliperStage.addEventListener("pointerup", handlePointerEnd);
caliperStage.addEventListener("pointercancel", handlePointerEnd);
updatePartWidth();
updateMeasurement();
