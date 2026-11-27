const courses = [
  {
    name: "Informática",
    id: "informatica",
    icon: "💻"
  },
  {
    name: "Contabilidade",
    id: "contabilidade",
    icon: "📊"
  },
  {
    name: "Agropecuária",
    id: "agropecuaria",
    icon: "🌱"
  },
  {
    name: "Finanças",
    id: "financas",
    icon: "💰"
  },
  {
    name: "Administração",
    id: "administracao",
    icon: "📋"
  }
];

const selectionScreen = document.querySelector("#selectionScreen");
const raceScreen = document.querySelector("#raceScreen");
const resultScreen = document.querySelector("#resultScreen");

const courseButtons = document.querySelectorAll(".course-button");
const selectedCourseText = document.querySelector("#selectedCourseText");
const startButton = document.querySelector("#startButton");
const restartButton = document.querySelector("#restartButton");

const supportText = document.querySelector("#supportText");
const countdown = document.querySelector("#countdown");
const resultTitle = document.querySelector("#resultTitle");
const resultMessage = document.querySelector("#resultMessage");

const confettiCanvas = document.querySelector("#confettiCanvas");
const confettiContext = confettiCanvas.getContext("2d");

let selectedCourse = null;
let raceInterval = null;
let confettiAnimation = null;

courseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    courseButtons.forEach((item) => {
      item.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedCourse = button.dataset.course;

    selectedCourseText.textContent =
      `Você está torcendo por ${selectedCourse}!`;

    startButton.disabled = false;
  });
});

startButton.addEventListener("click", startRace);
restartButton.addEventListener("click", resetGame);

async function startRace() {
  if (!selectedCourse) {
    return;
  }

  startButton.disabled = true;
  selectionScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  raceScreen.classList.remove("hidden");

  supportText.textContent =
    `Sua torcida: ${selectedCourse}. Boa sorte!`;

  resetCars();

  countdown.textContent = "3";
  await wait(800);

  countdown.textContent = "2";
  await wait(800);

  countdown.textContent = "1";
  await wait(800);

  countdown.textContent = "JÁ!";
  await wait(500);

  runRace();
}

function runRace() {
  // Sorteia o campeão antes da largada.
  // Cada curso possui a mesma chance de vencer.
  const winnerIndex = Math.floor(Math.random() * courses.length);
  const winner = courses[winnerIndex];

  const positions = courses.map(() => 0);
  const track = document.querySelector(".track");
  const finishLine = document.querySelector(".finish-line");

  const trackRectangle = track.getBoundingClientRect();
  const finishRectangle = finishLine.getBoundingClientRect();

  const finishPosition =
    finishRectangle.left - trackRectangle.left - 74;

  const raceStartTime = performance.now();
  const baseDuration = 6500 + Math.random() * 1500;

  countdown.textContent = "🏎️";

  raceInterval = window.setInterval(() => {
    const elapsedTime = performance.now() - raceStartTime;
    const progress = Math.min(elapsedTime / baseDuration, 1);

    courses.forEach((course, index) => {
      const car = document.querySelector(`#car-${course.id}`);

      let targetProgress;

      if (index === winnerIndex) {
        targetProgress = progress;
      } else {
        const distanceBehind = 0.07 + Math.random() * 0.12;
        targetProgress = Math.max(
          0,
          progress - distanceBehind * progress
        );
      }

      const randomMovement =
        progress < 0.88 ? Math.random() * 15 - 5 : 0;

      positions[index] = Math.max(
        positions[index],
        finishPosition * targetProgress + randomMovement
      );

      const maximumPosition =
        index === winnerIndex
          ? finishPosition
          : finishPosition - 25 - Math.random() * 55;

      positions[index] = Math.min(
        positions[index],
        maximumPosition
      );

      car.style.left = `${positions[index]}px`;
    });

    if (progress >= 1) {
      window.clearInterval(raceInterval);

      const winnerCar = document.querySelector(
        `#car-${winner.id}`
      );

      winnerCar.style.left = `${finishPosition}px`;

      window.setTimeout(() => {
        showResult(winner);
      }, 700);
    }
  }, 100);
}

function showResult(winner) {
  raceScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  resultTitle.textContent =
    `${winner.icon} ${winner.name} venceu!`;

  if (winner.name === selectedCourse) {
    resultMessage.textContent =
      "Parabéns! O curso escolhido por você ganhou a corrida!";
  } else {
    resultMessage.textContent =
      `${selectedCourse} deu o seu melhor. Tente novamente!`;
  }

  startConfetti();
}

function resetGame() {
  window.clearInterval(raceInterval);
  window.cancelAnimationFrame(confettiAnimation);

  confettiContext.clearRect(
    0,
    0,
    confettiCanvas.width,
    confettiCanvas.height
  );

  selectedCourse = null;

  courseButtons.forEach((button) => {
    button.classList.remove("selected");
  });

  selectedCourseText.textContent =
    "Nenhum curso selecionado.";

  startButton.disabled = true;

  resetCars();

  resultScreen.classList.add("hidden");
  raceScreen.classList.add("hidden");
  selectionScreen.classList.remove("hidden");
}

function resetCars() {
  courses.forEach((course) => {
    const car = document.querySelector(`#car-${course.id}`);
    car.style.left = "15px";
  });
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function startConfetti() {
  const rectangle = resultScreen.getBoundingClientRect();

  confettiCanvas.width = rectangle.width;
  confettiCanvas.height = rectangle.height;

  const colors = [
    "#ffd43b",
    "#22d3ee",
    "#ef4444",
    "#22c55e",
    "#a855f7",
    "#ffffff",
    "#f97316"
  ];

  const pieces = Array.from({ length: 180 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: Math.random() * -confettiCanvas.height,
    width: 5 + Math.random() * 9,
    height: 8 + Math.random() * 13,
    speed: 2 + Math.random() * 5,
    rotation: Math.random() * Math.PI,
    rotationSpeed: Math.random() * 0.2 - 0.1,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  function animateConfetti() {
    confettiContext.clearRect(
      0,
      0,
      confettiCanvas.width,
      confettiCanvas.height
    );

    pieces.forEach((piece) => {
      piece.y += piece.speed;
      piece.x += Math.sin(piece.y * 0.02) * 1.4;
      piece.rotation += piece.rotationSpeed;

      if (piece.y > confettiCanvas.height + 20) {
        piece.y = -20;
        piece.x = Math.random() * confettiCanvas.width;
      }

      confettiContext.save();
      confettiContext.translate(piece.x, piece.y);
      confettiContext.rotate(piece.rotation);
      confettiContext.fillStyle = piece.color;

      confettiContext.fillRect(
        -piece.width / 2,
        -piece.height / 2,
        piece.width,
        piece.height
      );

      confettiContext.restore();
    });

    confettiAnimation =
      window.requestAnimationFrame(animateConfetti);
  }

  animateConfetti();
}