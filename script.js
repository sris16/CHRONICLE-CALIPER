"use strict";

const measurementControl = document.getElementById("measurement-control");
const measurementReadout = document.getElementById("measurement-readout");
const caliperStage = document.getElementById("caliper-stage");

if (
  !(measurementControl instanceof HTMLInputElement) ||
  !(measurementReadout instanceof HTMLOutputElement) ||
  !(caliperStage instanceof HTMLElement)
) {
  throw new Error("The caliper measurement controls are missing from the page.");
}

function updateMeasurement() {
  const measurement = Number(measurementControl.value);
  const jawTravel = (measurement / Number(measurementControl.max)) * 74;

  measurementReadout.value = measurement.toFixed(1);
  measurementControl.setAttribute("aria-valuetext", `${measurement.toFixed(1)} millimeters`);
  caliperStage.style.setProperty("--jaw-position", `${jawTravel}%`);
}

measurementControl.addEventListener("input", updateMeasurement);
updateMeasurement();
