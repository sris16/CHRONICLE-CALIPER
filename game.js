// G1153 - CHRONICLE CALIPER
// Main game JavaScript

const canvas = document.getElementById("game");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 600;

const pixelRatio = window.devicePixelRatio || 1;

canvas.width = GAME_WIDTH * pixelRatio;
canvas.height = GAME_HEIGHT * pixelRatio;

const ctx = canvas.getContext("2d");

ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);


const mainButton = document.getElementById("main-button");

// PHASE 17 - LEVEL 2 BUTTON
document.getElementById("level2-button").addEventListener("click", () => {
  startLevel(2);
});

const screen = document.getElementById("screen");
const title = document.getElementById("panel-title");
const message = document.getElementById("panel-copy");

let level = 1;
let score = 0;
let timeLeft = 90;
let timer = null;
let gameRunning = false;
let jawPosition = 50;
let currentPiece = 0;
let lane = 0;
let mirrorAngle = 0;

// PHASE 24 - VISUAL FLASH EFFECT
  let flashEffect = 0;

// PHASE 23 - SOUND EFFECTS
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(frequency, duration) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.frequency.value = frequency;
  oscillator.type = "sine";

  gain.gain.value = 0.1;

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

// PHASE 13 - COMBO VARIABLES
let combo = 0;
let comboBonus = 0;

// PHASE 27 - HIGH SCORE SYSTEM
let highScore = Number(localStorage.getItem("chronicleHighScore")) || 0;

// PHASE 21 - PAUSE SYSTEM 
let isPaused = false;

// ADD THESE TWO LINES 
let sortMessage = "";
let sortMessageColor = "#176b36";
let tutorialMessage = "";

const level1Pieces = [
  { target: 30, width: 30 },
  { target: 45, width: 45 },
  { target: 60, width: 60 },
  { target: 35, width: 35 },
  { target: 70, width: 70 },
  { target: 50, width: 50 },
  { target: 25, width: 25 },
  { target: 80, width: 80 },
  { target: 40, width: 40 },
  { target: 65, width: 65 }
];

const level2Pieces = [
  { target: 25, width: 25, lane: 0 },
  { target: 40, width: 40, lane: 1 },
  { target: 55, width: 55, lane: 0 },
  { target: 65, width: 65, lane: 1 },
  { target: 35, width: 35, lane: 0 },
  { target: 75, width: 75, lane: 1 },
  { target: 45, width: 45, lane: 0 },
  { target: 60, width: 60, lane: 1 },
  { target: 30, width: 30, lane: 1 },
  { target: 80, width: 80, lane: 0 },
  { target: 50, width: 50, lane: 1 },
  { target: 70, width: 70, lane: 0 }
];



let pieces = level1Pieces;

 function showPanel(heading, text, buttonText, action) {
  title.textContent = heading;
  message.textContent = text;
  mainButton.textContent = buttonText;
  mainButton.onclick =  action;
    
  

  screen.classList.remove("hidden");
}


function startLevel(selectedLevel) {
  level = selectedLevel;
  score = 0;
  currentPiece = 0;
  lane = 0;
  mirrorAngle = 0;
  jawPosition = 50;
  timeLeft = level === 1 ? 90 : 120;
  pieces = level === 1 ? level1Pieces : level2Pieces;

  
  // PHASE 15 - LEVEL 1 TUTORIAL
if (level === 1) {
  tutorialMessage = "Adjust measurement using A/D";
} else {
  tutorialMessage = "Use W/S to change lanes";
}

  gameRunning = true;
  isPaused = false;
  screen.classList.add("hidden");
  clearInterval(timer);
  timer = setInterval(() => {
    if (!gameRunning || isPaused) return;

    timeLeft--; 

    drawGame();

    if (timeLeft <= 0) {
      endLevel(false);
    }
  }, 1000);

  drawGame();
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

 // PHASE 03 - ANCIENT WORKSHOP ENVIRONMENT

  // Main parchment background
  const background = ctx.createLinearGradient(
    0, 0, canvas.width, canvas.height
  );

  background.addColorStop(0, "#ead8ae");
  background.addColorStop(0.5, "#d9bd88");
  background.addColorStop(1, "#b9915c");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative workshop grid
  ctx.strokeStyle = "rgba(91, 65, 35, 0.15)";
  ctx.lineWidth = 1;

  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Outer decorative border
  ctx.strokeStyle = "#8b5a24";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // Inner decorative border
  ctx.strokeStyle = "#b77b32";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Title
  ctx.fillStyle = "#f5d88b";
  ctx.font = "bold 28px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("CHRONICLE CALIPER", 450, 45);

  // HUD
  ctx.font = "18px Arial";
  ctx.fillStyle = "white";
  ctx.textAlign = "left";
 // PHASE 11 - IMPROVED SCORING HUD

ctx.fillStyle = "#fff4d8";
ctx.font = "bold 18px Georgia";
ctx.fillText("Level: " + level, 30, 85);

ctx.fillStyle = "#176b36";
ctx.fillText("Score: " + score, 30, 115);
// PHASE 27 - HIGH SCORE DISPLAY
ctx.fillStyle = "#8b5a24";
ctx.font = "bold 18px Georgia";
ctx.fillText("High Score: " + highScore, 30, 240);

ctx.fillStyle = "#fff4d8";
ctx.font = "16px Arial";
// PHASE 12 - COUNTDOWN TIMER

ctx.font = "bold 18px Arial";
ctx.textAlign = "left";

if (timeLeft > 10) {
  ctx.fillStyle = "#176b36";
} else {
  ctx.fillStyle = "#b22222";
}

ctx.fillText("Time: " + timeLeft + "s", 30, 145);

if (timeLeft <= 10) {
  ctx.fillStyle = "#b22222";
  ctx.font = "bold 15px Arial";
  ctx.fillText("HURRY UP!", 30, 230);
}


ctx.fillText(
  "Completed: " + currentPiece + "/" + pieces.length,
  30,
  175
);

// PHASE 28 - LEVEL PROGRESS BAR

const progress = currentPiece / pieces.length;

ctx.fillStyle = "#5b4936";
ctx.fillRect(30, 270, 200, 15);

ctx.fillStyle = "#176b36";
ctx.fillRect(30, 270, 200 * progress, 15);

ctx.strokeStyle = "#8b5a24";
ctx.lineWidth = 2;
ctx.strokeRect(30, 270, 200, 15);

ctx.fillStyle = "#292016";
ctx.font = "bold 13px Arial";
ctx.textAlign = "left";
ctx.fillText("LEVEL PROGRESS", 30, 260);

// PHASE 13 - COMBO DISPLAY
ctx.fillStyle = "#8b5a24";
ctx.font = "bold 18px Georgia";
ctx.textAlign = "left";
ctx.fillText("Combo: x" + combo, 30, 200);


// PHASE 16 - CHALLENGE WARNING
if (level === 1 && pieces.length - currentPiece <= 3) {
  ctx.fillStyle = "#a32929";
  ctx.font = "bold 18px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("FINAL CHALLENGE!", 450, 250);

}


  // Target information
  const piece = pieces[currentPiece];

  if (piece) {
    ctx.fillStyle = "#f5d88b";
    ctx.font = "20px Arial";
    ctx.fillText("Target Width: " + piece.target, 620, 85);
    ctx.fillText("Piece: " + (currentPiece + 1) + "/" + pieces.length, 620, 115);
  }

// PHASE 04 - ANCIENT WORKSHOP TABLE

// Main wooden table
const tableGradient = ctx.createLinearGradient(180, 220, 180, 400);
tableGradient.addColorStop(0, "#8b5a2b");
tableGradient.addColorStop(1, "#4a2d1b");

ctx.fillStyle = tableGradient;
ctx.fillRect(180, 220, 540, 180);

// Table border
ctx.strokeStyle = "#e4bd75";
ctx.lineWidth = 5;
ctx.strokeRect(180, 220, 540, 180);

// Wooden table lines
ctx.strokeStyle = "rgba(240, 195, 120, 0.35)";
ctx.lineWidth = 2;

for (let y = 245; y < 400; y += 35) {
  ctx.beginPath();
  ctx.moveTo(190, y);
  ctx.lineTo(710, y);
  ctx.stroke();
}

// Decorative corner circles
ctx.fillStyle = "#f5d88b";

ctx.beginPath();
ctx.arc(195, 235, 5, 0, Math.PI * 2);
ctx.fill();

ctx.beginPath();
ctx.arc(705, 235, 5, 0, Math.PI * 2);
ctx.fill();

ctx.beginPath();
ctx.arc(195, 385, 5, 0, Math.PI * 2);
ctx.fill();

ctx.beginPath();
ctx.arc(705, 385, 5, 0, Math.PI * 2);
ctx.fill();

 // PHASE 09 - IMPROVED LANE SYSTEM

if (level === 2) {

  // Lane 1 background
  ctx.fillStyle = lane === 0 ? "#b77b32" : "#5b4936";
  ctx.fillRect(270, 175, 130, 35);

  // Lane 2 background
  ctx.fillStyle = lane === 1 ? "#b77b32" : "#5b4936";
  ctx.fillRect(420, 175, 130, 35);

  // Lane borders
  ctx.strokeStyle = "#f5d88b";
  ctx.lineWidth = 2;
  ctx.strokeRect(270, 175, 130, 35);
  ctx.strokeRect(420, 175, 130, 35);

  // Lane labels
  ctx.fillStyle = "#fff4d8";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";

  ctx.fillText("LANE 1", 335, 198);
  ctx.fillText("LANE 2", 485, 198);

  // Mirror display
  ctx.save();
  ctx.translate(650, 170);
  ctx.rotate(mirrorAngle);

  ctx.fillStyle = "#9bd9e8";
  ctx.fillRect(-45, -5, 90, 10);

  ctx.restore();
} 

 // PHASE 05 - ANTIQUE BRASS CALIPER

// Main caliper body
const brassGradient = ctx.createLinearGradient(
  300, 285, 300, 300
);

brassGradient.addColorStop(0, "#fff0a6");
brassGradient.addColorStop(0.5, "#c28a35");
brassGradient.addColorStop(1, "#80501d");

ctx.fillStyle = brassGradient;
ctx.fillRect(300, 285, 300, 15);

// Caliper body outline
ctx.strokeStyle = "#5e391b";
ctx.lineWidth = 2;
ctx.strokeRect(300, 285, 300, 15);

// Measurement scale markings
ctx.strokeStyle = "#fff0a6";
ctx.lineWidth = 1;

for (let i = 0; i <= 30; i++) {
  const x = 300 + i * 10;

  ctx.beginPath();
  ctx.moveTo(x, 285);
  ctx.lineTo(x, i % 5 === 0 ? 275 : 280);
  ctx.stroke();
}

// Left jaw
ctx.fillStyle = "#d9b66f";
ctx.fillRect(300, 270, 15, 80);

ctx.strokeStyle = "#70451e";
ctx.strokeRect(300, 270, 15, 80);

// Right jaw
const rightJawX = 300 + jawPosition * 3;

ctx.fillStyle = "#d9b66f";
ctx.fillRect(rightJawX, 270, 15, 80);

ctx.strokeStyle = "#70451e";
ctx.strokeRect(rightJawX, 270, 15, 80);


// PHASE 06 - MEASUREMENT DISPLAY

// Measurement panel
ctx.fillStyle = "#ead8ae";
ctx.fillRect(300, 415, 300, 48);

ctx.strokeStyle = "#8b5a24";
ctx.lineWidth = 3;
ctx.strokeRect(300, 415, 300, 48);

// Measurement value
ctx.fillStyle = "#292016";
ctx.font = "bold 20px Georgia";
ctx.textAlign = "center";
ctx.fillText("Measurement: " + jawPosition, 450, 445);

// Measurement accuracy
if (piece) {
  const difference = Math.abs(jawPosition - piece.target);

  ctx.font = "15px Arial";

  if (difference <= 3) {
    ctx.fillStyle = "#176b36";
    ctx.fillText("Accurate Measurement!", 450, 485);
  } else {
    ctx.fillStyle = "#8b2929";
    ctx.fillText("Adjust the Caliper", 450, 485);
  }
}

 // PHASE 07 - ANCIENT MANUSCRIPT PIECE

if (piece) {
  const pieceGradient = ctx.createLinearGradient(
    330, 320, 330, 350
  );

  pieceGradient.addColorStop(0, "#f5d88b");
  pieceGradient.addColorStop(0.5, "#d99a52");
  pieceGradient.addColorStop(1, "#9b642e");

  // Piece shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.fillRect(334, 324, piece.width * 2, 30);

  // Main piece
  ctx.fillStyle = pieceGradient;
  ctx.fillRect(330, 320, piece.width * 2, 30);

  // Piece border
  ctx.strokeStyle = "#70451e";
  ctx.lineWidth = 2;
  ctx.strokeRect(330, 320, piece.width * 2, 30);

  // Decorative markings
  ctx.strokeStyle = "#fff0a6";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(340, 325);
  ctx.lineTo(340, 345);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(350, 325);
  ctx.lineTo(350, 345);
  ctx.stroke();
}

// PHASE 15 - TUTORIAL MESSAGE
ctx.fillStyle = "#176b36";
ctx.font = "bold 16px Arial";
ctx.textAlign = "center";

ctx.fillText(sortMessage, 450, 570);

  // Instructions
  ctx.fillStyle = "#f5d88b";
  ctx.font = "16px Arial";
  ctx.fillText(
    "A / LEFT: Decrease    D / RIGHT: Increase    SPACE: Sort",
    450,
    520
  );

 if (level === 2) {
  ctx.fillText("W / S: Change Lane    M: Rotate Mirror", 450, 550);
}

// PHASE 24 - VISUAL FLASH EFFECT
if (flashEffect > 0) {
  ctx.fillStyle = flashEffect === 2
    ? "rgba(255, 0, 0, 0.35)"
    : "rgba(255, 255, 255, 0.35)";

  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  flashEffect = 0;
} // END OF IF STATEMENT 

}  // END OF drawGame()


// PHASE 13 - COMBO SYSTEM

function sortPiece() {
  if (!gameRunning) return;

  const piece = pieces[currentPiece];
  if (!piece) return;

  const correctWidth = Math.abs(jawPosition - piece.target) <= 3;
  const correctLane = level === 1 || lane === piece.lane;

  if (correctWidth && correctLane) {

    // PHASE 24 - TRIGGER FLASH
     flashEffect = 1;

    // PHASE 23 - CORRECT SORT SOUND
    playSound(800, 0.15);

   // PHASE 19 - ADVANCED SCORING
combo++;

if (combo >= 5) {
  comboBonus = 10;
} else if (combo >= 3) {
  comboBonus = 5;
} else {
  comboBonus = 0;
}

score += 10 + comboBonus;
if (score > highScore) {
  highScore = score;
  localStorage.setItem("chronicleHighScore", highScore);
}

    sortMessage = combo >= 3
      ? "COMBO x" + combo + "! +" + (10 + comboBonus) + " POINTS"
      : "CORRECT! +10 POINTS";

    sortMessageColor = "#176b36";

    currentPiece++;

    if (currentPiece >= pieces.length) {
      drawGame();
      // PHASE 29 - LEVEL COMPLETION CELEBRATION
       sortMessage = "LEVEL COMPLETED!";
      sortMessageColor = "#176b36";
      flashEffect = 1;
      endLevel(true);
      return;
    }

    jawPosition = 50;

} else {

  score = Math.max(0, score - 2);

  // PHASE 25 - WRONG ANSWER RED FLASH 
   flashEffect =2;
   
  // PHASE 23 - WRONG SORT SOUND
    playSound(200, 0.25);

  combo = 0;
  comboBonus = 0;

  if (!correctWidth) {
    sortMessage = "WRONG MEASUREMENT! -2 POINTS";
  } else {
    sortMessage = "WRONG LANE! CHANGE LANE!";
  }

  sortMessageColor = "#a32929";
}

drawGame();
}
function endLevel(won) {
  gameRunning = false;
  clearInterval(timer);

  if (won && level === 1) {

    // PHASE 20 - LEVEL COMPLETION CELEBRATION
sortMessage = "LEVEL COMPLETED! CONGRATULATIONS!";
sortMessageColor = "#176b36";

    showPanel(
      "LEVEL 1 COMPLETE!",
      "Well done! You scored " + score + " points.",
      "Start Level 2",
      () => startLevel(2)
    );
  } else if (won) {
   showPanel(
  "CHRONICLE CALIPER - COMPLETED!",
  "Congratulations! You have completed both levels!",
  "Play Again",
  () => startLevel(1)
);
  } else {
  sortMessage = "GAME OVER!";
  sortMessageColor = "#b22222";

  showPanel(
    "GAME OVER!",
    "Time is over! Your final score: " + score,
    "Try Again",
    () => startLevel(level)
  );
}
}

// PHASE 10 - IMPROVED GAME CONTROLS
document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  // PHASE 22 - RESTART LEVEL
if (key === "r" && gameRunning) {
  startLevel(level);
  return;
}

  // PHASE 21 - PAUSE AND RESUME
  if (key === "p" && gameRunning) {
    isPaused = !isPaused;

    sortMessage = isPaused ? "GAME PAUSED" : "GAME RESUMED";

    drawGame();
    return;
  }

  if (!gameRunning || isPaused) return;

  // Prevent page scrolling
  if (
    key === "arrowleft" ||
    key === "arrowright" ||
    key === " "
  ) {
    event.preventDefault();
  }

  // Decrease measurement
  if (key === "arrowleft" || key === "a") {
    jawPosition = Math.max(10, jawPosition - 1);
  }

  // Increase measurement
  if (key === "arrowright" || key === "d") {
    jawPosition = Math.min(100, jawPosition + 1);
  }

  // Sort piece
  if (key === " ") {
    sortPiece();
    return;
  }

  // Level 2 controls
  if (level === 2) {
    if (key === "w") lane = 0;
    if (key === "s") lane = 1;

    if (key === "m") {
      mirrorAngle += Math.PI / 4;
    }
  }

  drawGame();
});

// Initial screen
drawGame();

showPanel(
  "CHRONICLE CALIPER",
  "Measure and sort the manuscript pieces before time runs out!",
  "Start Level 1",
  () => startLevel(1)
);