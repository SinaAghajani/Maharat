let gameScore = 0;
let gameAttempts = 0;
let gameStarted = false;

const movingBall = document.getElementById("movingBall");
const gameArena = document.getElementById("gameArena");
const hitBallButton = document.getElementById("hitBallButton");

function startSportGame() {
  gameScore = 0;
  gameAttempts = 0;
  gameStarted = false;

  document.getElementById("gameScore").textContent = "۰";
  document.getElementById("gameAttempt").textContent = "۰ / ۵";
  document.getElementById("gameLives").textContent = "🏐 🏐 🏐 🏐 🏐";

  document.getElementById("gameControls").classList.remove("hidden");
  document.getElementById("gameResult").classList.add("hidden");

  document.getElementById("gameMessage").textContent =
    "وقتی توپ وارد منطقه سبز شد، ضربه بزن!";

  document.getElementById("arenaInstruction").textContent =
    "برای شروع آماده‌ای؟";

  movingBall.style.animation = "none";
  movingBall.style.left = "5%";
  gameArena.classList.remove("success", "miss");

  hitBallButton.disabled = false;
  hitBallButton.textContent = "شروع بازی";

  showSection(gameSection);
}

function launchBall() {
  movingBall.style.animation = "none";
  movingBall.style.left = "5%";

  void movingBall.offsetWidth;

  movingBall.style.animation = "ballMove 2.2s linear infinite";
  movingBall.style.animationPlayState = "running";
}

function updateGameScore() {
  document.getElementById("gameScore").textContent = faNumber(gameScore);

  document.getElementById("gameAttempt").textContent =
    `${faNumber(gameAttempts)} / ۵`;

  document.getElementById("gameLives").textContent = Array.from(
    { length: 5 },
    (_, i) => (i < gameAttempts ? "✖️" : "🏐"),
  ).join(" ");
}

function finishSportGame() {
  gameStarted = false;

  movingBall.style.animationPlayState = "paused";
  document.getElementById("gameControls").classList.add("hidden");

  const percentage = Math.round((gameScore / 5) * 100);

  document.getElementById("gameResult").classList.remove("hidden");

  document.getElementById("gameResultTitle").textContent =
    gameScore >= 4
      ? "قهرمان واقعی! 🏆"
      : gameScore >= 2
        ? "آفرین! تلاش خوبی بود 👏"
        : "دوباره تلاش کن! 💪";

  document.getElementById("gameResultText").textContent =
    `از ۵ فرصت، ${faNumber(gameScore)} ضربه موفق داشتی. ${faNumber(percentage)} درصد موفقیت!`;

  document.getElementById("arenaInstruction").textContent =
    "بازی به پایان رسید!";

  window.dispatchEvent(
    new CustomEvent("sport-game-finished", {
      detail: { score: gameScore, attempts: gameAttempts },
    }),
  );
}

hitBallButton.addEventListener("click", () => {
  if (!gameStarted) {
    gameStarted = true;
    hitBallButton.textContent = "🏐 ضربه بزن!";
    document.getElementById("arenaInstruction").textContent =
      "توپ را در منطقه سبز هدف بگیر!";
    launchBall();
    return;
  }

  const ballRect = movingBall.getBoundingClientRect();
  const targetRect = document
    .querySelector(".target-zone")
    .getBoundingClientRect();

  const ballCenter = ballRect.left + ballRect.width / 2;
  const ballY = ballRect.top + ballRect.height / 2;

  const success =
    ballCenter >= targetRect.left &&
    ballCenter <= targetRect.right &&
    ballY >= targetRect.top &&
    ballY <= targetRect.bottom;

  movingBall.style.animationPlayState = "paused";

  gameAttempts++;

  if (success) {
    gameScore++;
    gameArena.classList.add("success");
    document.getElementById("gameMessage").textContent =
      "🎉 آفرین! ضربه موفق بود!";
  } else {
    gameArena.classList.add("miss");
    document.getElementById("gameMessage").textContent =
      "این بار نشد! برای فرصت بعدی آماده شو.";
  }

  updateGameScore();

  hitBallButton.disabled = true;

  if (gameAttempts >= 5) {
    setTimeout(finishSportGame, 900);
  } else {
    setTimeout(() => {
      gameArena.classList.remove("success", "miss");

      movingBall.style.left = "5%";
      launchBall();

      hitBallButton.disabled = false;
    }, 850);
  }
});

document.getElementById("continueToQuiz").addEventListener("click", () => {
  window.dispatchEvent(new Event("start-skill-quiz"));
});

document.getElementById("gameBackButton").addEventListener("click", () => {
  showSection(lessonSection);
});

window.startSportGame = startSportGame;
