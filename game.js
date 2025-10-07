//vars + consts
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const sprite = new Image();
let x = 0;
let y = 160;
let gY = 200;
let gX = 0;
let lastTimestamp = 0;
let vY = 0;
let vX = 0;
let levelData;
let progressData;
let hasWon = false;
let touching = false;

//code starts here

//collision check
function collisions() {
  if (!levelData || !levelData.obstacles) return;

  levelData.obstacles.forEach((ob) => {
    //hit check
    if (x < ob.x + ob.w && x + 16 > ob.x && y < ob.y + ob.h && y + 16 > ob.y) {
      // collision happend
      x = 0;
      y = 0;
      vX = 0;
      vY = 0;
    }
  });
}

//fetch progress.dat

fetch("prog.dat")
  .then((res) => res.json())
  .then((data) => {
    progressData = data;
    console.log("progress loaded:", progressData);
    loadLevel(progressData.currentLevel);
  });

//sprite code
{
  sprite.src = "sprite.png";
}

//gravity func
function gravity(timestamp) {
  const deltaTime = timestamp - lastTimestamp;
  vY = vY + 0.5;
  y = y + vY;
}

//fetch level
function loadLevel(levelNumber) {
  hasWon = false;
  fetch(`level${levelNumber}.dat`)
    .then((res) => res.json())
    .then((data) => {
      levelData = data;
      console.log("Level loaded:", levelData);
      window.requestAnimationFrame(gameLoop);
    });
}

// win func
function win() {
  if (hasWon === false) {
    const wingui = document.getElementById("wingui");
    wingui.hidden;
    if (!levelData) return;
    if (
      x >= levelData.goal.x - 8 &&
      x <= levelData.goal.x + 8 &&
      y >= levelData.goal.y - 8 &&
      y <= levelData.goal.y + 8
    ) {
      console.log("YOU WIN!");
      hasWon = true;
      // move to next level
      progressData.currentLevel++;
      localStorage.setItem("progress", JSON.stringify(progressData));
    }
    if (hasWon === true) {
      loadLevel(progressData.currentLevel);
    }
  }
}

//game loop func
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTimestamp;
  lastTimestamp = timestamp;
  ctx.clearRect(0, 0, 1366, 768);
  ctx.fillRect(gX, gY, 1366, 768);
  ctx.drawImage(sprite, x, y, 16, 16);

  //load leveldata
  if (levelData) {
    ctx.fillStyle = "red";
    ctx.fillRect(levelData.goal.x, levelData.goal.y, 16, 16);
    ctx.fillStyle = "black"; // reset back to black
    //load obstacles
    if (levelData.obstacles) {
      ctx.fillStyle = "gray";
      levelData.obstacles.forEach((ob) => {
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      });
      ctx.fillStyle = "black"; // reset
    }
  }
  //  //  //  //  //  //  //  //  //  //  //  //  //  //  // //  //  //  //  //

  if (y <= gY - 16) {
    gravity();
  }
  if (y >= gY - 16) {
    y = gY - 16;
    vY = 0;
  }
  x = x + vX;
  vX *= 0.9;
  win();
  collisions();
  window.requestAnimationFrame(gameLoop);
}

function fly() {
  console.log("this worked");
  while (true) {
    vY = vY - 1;
    console.log("this probably worked too");
  }
}

//  //  //  //  //  //  //  //  //  //  //  //  //  //  // //  //  //  //  //

// game controls

document.onkeydown = function (input) {
  if (input.key === "s") {
    y = y + 5;
  }

  if (input.key === "d") {
    vX = vX + 1;
  }

  if (input.key === "f") {
    fly();
  }

  if (input.key === "w") {
    if (y >= gY - 16) {
      vY = -8;
    }
  }

  if (input.key === "a") {
    vX = vX - 1;
  }
};
