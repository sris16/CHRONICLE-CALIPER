"use strict";

const canvas = document.getElementById("game-canvas");
const gameStatus = document.getElementById("game-status");

if (!(canvas instanceof HTMLCanvasElement) || !(gameStatus instanceof HTMLElement)) {
  throw new Error("The game canvas or status element is missing from the page.");
}

const context = canvas.getContext("2d");

if (!context) {
  gameStatus.textContent = "Canvas unavailable";
  throw new Error("A 2D canvas context could not be created.");
}

function drawScene(width, height) {
  const horizon = height * 0.67;
  const centerX = width / 2;

  const sky = context.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#ead8af");
  sky.addColorStop(1, "#c99a62");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "rgb(255 244 203 / 55%)";
  context.beginPath();
  context.arc(width * 0.78, height * 0.24, Math.min(width, height) * 0.09, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#9b7049";
  context.beginPath();
  context.moveTo(0, horizon);
  context.lineTo(width * 0.18, horizon - height * 0.12);
  context.lineTo(width * 0.34, horizon);
  context.lineTo(width * 0.52, horizon - height * 0.18);
  context.lineTo(width * 0.72, horizon);
  context.lineTo(width * 0.88, horizon - height * 0.1);
  context.lineTo(width, horizon);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  const ground = context.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, "#bd955e");
  ground.addColorStop(1, "#86613e");
  context.fillStyle = ground;
  context.fillRect(0, horizon, width, height - horizon);

  context.strokeStyle = "rgb(76 48 29 / 25%)";
  context.lineWidth = 1;
  for (let index = 1; index <= 7; index += 1) {
    const progress = index / 8;
    const y = horizon + (height - horizon) * progress * progress;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  for (let index = -6; index <= 6; index += 1) {
    context.beginPath();
    context.moveTo(centerX, horizon);
    context.lineTo(centerX + (width / 7) * index, height);
    context.stroke();
  }

  const playerY = height * 0.76;
  context.fillStyle = "rgb(57 37 24 / 32%)";
  context.beginPath();
  context.ellipse(centerX, playerY + height * 0.055, width * 0.055, height * 0.018, 0, 0, Math.PI * 2);
  context.fill();

  context.shadowColor = "#f5d47c";
  context.shadowBlur = 14;
  context.fillStyle = "#f0cf79";
  context.beginPath();
  context.arc(centerX, playerY, Math.min(width, height) * 0.028, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  context.strokeStyle = "#654327";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#6b472c";
  context.beginPath();
  context.arc(centerX, playerY, Math.min(width, height) * 0.012, 0, Math.PI * 2);
  context.fill();
}

function renderScene() {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) {
    return;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawScene(bounds.width, bounds.height);
}

window.addEventListener("resize", renderScene);
renderScene();
