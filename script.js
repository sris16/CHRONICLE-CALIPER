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
  const jawGap = (measurement / Number(measurementControl.max)) * 76;
  const jawLeft = 50 - jawGap / 2;
  const jawRight = 50 + jawGap / 2;

  measurementReadout.value = measurement.toFixed(1);
  measurementControl.setAttribute("aria-valuetext", `${measurement.toFixed(1)} millimeters`);
  caliperStage.style.setProperty("--jaw-left", `${jawLeft}%`);
  caliperStage.style.setProperty("--jaw-right", `${jawRight}%`);
  caliperStage.style.setProperty("--jaw-gap", `${jawGap}%`);
}

measurementControl.addEventListener("input", updateMeasurement);
updateMeasurement();
