
import { initClock } from "./clock.js?v=20261229-2";
import { startFireworks } from "./fireworks.js?v=20261229-5";
import { initLetter } from "./letter.js?v=20261229-2";
import { MovingHeart } from "./heart.js?v=20261229-2";
import { LOVE_PHRASES } from "./phrases.js?v=20261229-2";

const clockScene = document.querySelector("#clockScene");
const fireworksScene = document.querySelector("#fireworksScene");
const letterScene = document.querySelector("#letterScene");
const heartScene = document.querySelector("#heartScene");
const fireworksCanvas = document.querySelector("#fireworksCanvas");
const fireworksCopy = document.querySelector("#fireworksCopy");
const envelopeReveal = document.querySelector("#envelopeReveal");
const envelope = document.querySelector("#envelope");
const openLetterButton = document.querySelector("#openLetterButton");
const heartTransition = document.querySelector("#heartTransition");
const transitionParticles = document.querySelector("#transitionParticles");
const transitionWords = document.querySelector("#transitionWords");
const heartCanvas = document.querySelector("#heartCanvas");
const heartFinaleCaption = document.querySelector("#heartFinaleCaption");

let clockController = null;
let fireworksController = null;
let letterController = null;
let heartInstance = null;

let envelopeReady = false;
let fireworksStarted = false;
let letterOpening = false;
let heartTransitionStarted = false;

const timers = new Set();

function later(callback, delay) {
  const timer = window.setTimeout(() => {
    timers.delete(timer);
    callback();
  }, delay);

  timers.add(timer);
  return timer;
}

function showScene(targetScene) {
  [clockScene, fireworksScene, letterScene, heartScene].forEach((scene) => {
    if (scene) {
      scene.classList.toggle("is-active", scene === targetScene);
    }
  });
}

function beginFireworks() {
  if (fireworksStarted) return;

  fireworksStarted = true;

  console.info("[STORY] Clock complete. Switching to fireworks.");

  showScene(fireworksScene);

  if (fireworksCopy) {
    later(() => {
      fireworksCopy.classList.add("is-visible");
    }, 350);
  }

  if (!(fireworksCanvas instanceof HTMLCanvasElement)) {
    console.error("[STORY] Fireworks canvas is missing.");
    later(revealEnvelope, 900);
    return;
  }

  try {
    fireworksController = startFireworks(fireworksCanvas, {
      onEnvelopeReady: revealEnvelope
    });
  } catch (error) {
    console.error("[STORY] Could not start fireworks:", error);
    later(revealEnvelope, 900);
  }
}

// =====================================
// ENVELOPE
// =====================================

function revealEnvelope() {
  if (envelopeReady) return;

  envelopeReady = true;

  fireworksController?.stop();
  fireworksCopy?.classList.remove("is-visible");

  if (envelopeReveal) {
    envelopeReveal.classList.add("is-visible");
    envelopeReveal.setAttribute("aria-hidden", "false");
  }

  if (openLetterButton) {
    openLetterButton.disabled = false;
  }

  console.info("[STORY] Envelope revealed.", {
    envelopeReady,
    buttonExists: Boolean(openLetterButton),
    buttonDisabled: openLetterButton?.disabled,
    envelopeVisible: envelopeReveal?.classList.contains("is-visible")
  });
}

// =====================================
// OPEN LETTER
// =====================================

function openLetter(event) {
  const envelopeVisible =
    envelopeReveal?.classList.contains("is-visible") ?? false;

  console.info("[LETTER] Click handler reached:", {
    trusted: event?.isTrusted,
    envelopeReady,
    envelopeVisible,
    letterOpening,
    buttonDisabled: openLetterButton?.disabled
  });

  if (letterOpening) {
    console.warn("[LETTER] Already opening.");
    return;
  }

  // Synchronize JavaScript state with the actual visible envelope.
  if (!envelopeReady && !envelopeVisible) {
    console.error("[LETTER] Cannot open: envelope is not visible.");
    return;
  }

  envelopeReady = true;
  letterOpening = true;

  if (openLetterButton) {
    openLetterButton.disabled = true;
  }

  envelope?.classList.add("is-opening");
  fireworksController?.stop();

  console.info("[LETTER] Opening animation started.");

  later(() => {
    if (!letterScene) {
      console.error("[LETTER] Letter scene is missing.");
      letterOpening = false;
      return;
    }

    showScene(letterScene);

    try {
      letterController?.reset();
    } catch (error) {
      console.error("[LETTER] Could not reset letter:", error);
    }

    letterOpening = false;

    console.info("[LETTER] Letter opened successfully.");
  }, 820);
}

// Register only one click handler.
// Browsers automatically generate click events for normal touch taps.
if (openLetterButton) {
  openLetterButton.disabled = true;

  openLetterButton.addEventListener("click", (event) => {
    event.preventDefault();
    openLetter(event);
  });

  console.info("[LETTER] Button click handler registered.");
} else {
  console.error("[LETTER] Open letter button was not found.");
}

// =====================================
// HEART TRANSITION
// =====================================

function createHeartParticles() {
  if (!transitionParticles) return;

  transitionParticles.replaceChildren();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const count = reducedMotion ? 18 : 76;
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;

  const scale = Math.min(
    window.innerWidth * 0.015,
    window.innerHeight * 0.017,
    9.5
  );

  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;

    const heartX = 16 * Math.pow(Math.sin(angle), 3);

    const heartY =
      13 * Math.cos(angle) -
      5 * Math.cos(2 * angle) -
      2 * Math.cos(3 * angle) -
      Math.cos(4 * angle);

    const targetX = centerX + heartX * scale;
    const targetY = centerY - heartY * scale;

    const startX =
      centerX +
      (Math.random() - 0.5) *
      Math.min(390, window.innerWidth * 0.76);

    const startY =
      centerY +
      (Math.random() - 0.5) *
      Math.min(250, window.innerHeight * 0.48);

    const particle = document.createElement("span");

    particle.className = "transition-particle";
    particle.style.left = `${startX}px`;
    particle.style.top = `${startY}px`;

    particle.style.setProperty("--dx", `${targetX - startX}px`);
    particle.style.setProperty("--dy", `${targetY - startY}px`);
    particle.style.setProperty("--delay", `${Math.random() * 0.32}s`);
    particle.style.setProperty("--size", `${2 + Math.random() * 2.5}px`);
    particle.style.setProperty("--hue", `${300 + Math.random() * 55}`);

    transitionParticles.append(particle);
  }
}

function beginHeartTransition() {
  if (heartTransitionStarted) return;

  heartTransitionStarted = true;

  showScene(null);

  heartTransition?.classList.add("is-active");
  heartTransition?.setAttribute("aria-hidden", "false");

  createHeartParticles();

  later(() => {
    heartTransition?.classList.add("show-words");
  }, 300);

  later(() => {
    showScene(heartScene);

    if (heartCanvas instanceof HTMLCanvasElement && !heartInstance) {
      try {
        heartInstance = new MovingHeart(heartCanvas, LOVE_PHRASES);
        heartInstance.start();

        console.info("[STORY] Existing MovingHeart animation started.");
      } catch (error) {
        console.error("[STORY] Could not start the heart animation:", error);
      }
    }

    heartFinaleCaption?.classList.add("is-visible");
  }, 2350);

  later(() => {
    heartTransition?.classList.remove("show-words", "is-active");

    heartTransition?.setAttribute("aria-hidden", "true");
    transitionParticles?.replaceChildren();
  }, 3150);
}

// =====================================
// INITIALIZATION
// =====================================

if (!clockScene || !fireworksScene || !letterScene || !heartScene) {
  console.error("[STORY] One or more scenes are missing in index.html.");
}

clockController = initClock({
  onMidnight: beginFireworks
});

letterController = initLetter({
  onComplete: beginHeartTransition
});

console.info("[STORY] New Year experience initialized.");

// =====================================
// CLEANUP
// =====================================

window.addEventListener(
  "pagehide",
  () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();

    clockController?.stop();
    fireworksController?.stop();
    letterController?.destroy();
    heartInstance?.stop();
  },
  { once: true }
);

// =====================================
// BACKGROUND MUSIC
// =====================================

const backgroundMusic = document.querySelector("#backgroundMusic");
const musicToggleButton = document.querySelector("#musicToggle");
const musicToggleLabel = document.querySelector("#musicToggleLabel");
const startCountdownButton = document.querySelector("#startCountdown");

if (backgroundMusic && musicToggleButton) {

  function updateMusicButton() {
    const isPlaying =
      !backgroundMusic.paused && !backgroundMusic.muted;

    musicToggleButton.setAttribute(
      "aria-pressed",
      String(isPlaying)
    );

    musicToggleButton.setAttribute(
      "aria-label",
      isPlaying ? "Turn music off" : "Turn music on"
    );

    if (musicToggleLabel) {
      musicToggleLabel.textContent = isPlaying
        ? "Music on"
        : "Music off";
    }
  }

  async function playBackgroundMusic() {
    try {
      backgroundMusic.volume = 0.22;

      await backgroundMusic.play();

      updateMusicButton();

      console.log("[MUSIC] Background music started.");
    } catch (error) {
      console.warn("[MUSIC] Playback could not start:", error);
      updateMusicButton();
    }
  }

  async function toggleBackgroundMusic() {
    if (backgroundMusic.paused || backgroundMusic.muted) {
      backgroundMusic.muted = false;
      await playBackgroundMusic();
    } else {
      backgroundMusic.pause();
      updateMusicButton();
    }
  }

  startCountdownButton?.addEventListener(
    "click",
    playBackgroundMusic,
    { once: true }
  );

  musicToggleButton.addEventListener(
    "click",
    toggleBackgroundMusic
  );

  backgroundMusic.addEventListener("play", updateMusicButton);
  backgroundMusic.addEventListener("pause", updateMusicButton);

  updateMusicButton();
}
