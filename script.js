"use strict";

const measurementControl = document.getElementById("measurement-control");
const measurementReadout = document.getElementById("measurement-readout");
const caliperStage = document.getElementById("caliper-stage");
const jawTravelPercent = 76;

if (
  !(measurementControl instanceof HTMLInputElement) ||
  !(measurementReadout instanceof HTMLOutputElement) ||
  !(caliperStage instanceof HTMLElement)
) {
  throw new Error("The caliper measurement controls are missing from the page.");
}

const minimumMeasurement = Number(measurementControl.min);
const maximumMeasurement = Number(measurementControl.max);
const measurementStep = Number(measurementControl.step);

function updateMeasurement() {
  const measurement = Number(measurementControl.value);
  const jawGap =
    ((measurement - minimumMeasurement) / (maximumMeasurement - minimumMeasurement)) *
    jawTravelPercent;
  const jawLeft = 50 - jawGap / 2;
  const jawRight = 50 + jawGap / 2;

  measurementReadout.value = measurement.toFixed(1);
  measurementControl.setAttribute("aria-valuetext", `${measurement.toFixed(1)} millimeters`);
  caliperStage.style.setProperty("--jaw-left", `${jawLeft}%`);
  caliperStage.style.setProperty("--jaw-right", `${jawRight}%`);
  caliperStage.style.setProperty("--jaw-gap", `${jawGap}%`);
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
measurementControl.addEventListener("keydown", handleMeasurementKeydown);
caliperStage.addEventListener("pointerdown", handlePointerDown);
caliperStage.addEventListener("pointermove", handlePointerMove);
caliperStage.addEventListener("pointerup", handlePointerEnd);
caliperStage.addEventListener("pointercancel", handlePointerEnd);
updateMeasurement();
