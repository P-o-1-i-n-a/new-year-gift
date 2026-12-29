const TAU = Math.PI * 2;
const FRAME_INTERVAL = 1000 / 30;

function createSnow(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let lastFrame = 0;
  let running = true;
  const flakes = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.2);

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(
      38,
      Math.max(18, Math.floor((width * height) / 26000))
    );

    flakes.length = 0;

    for (let i = 0; i < count; i += 1) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.2,
        speed: 13 + Math.random() * 18,
        drift: (Math.random() - 0.5) * 8,
        alpha: 0.2 + Math.random() * 0.4,
        phase: Math.random() * TAU
      });
    }
  }

  function draw(now) {
    if (!running || document.hidden) {
      raf = 0;
      return;
    }

    if (now - lastFrame < FRAME_INTERVAL) {
      raf = requestAnimationFrame(draw);
      return;
    }

    const delta = Math.min(
      0.05,
      (now - (lastFrame || now)) / 1000
    );

    lastFrame = now;

    ctx.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.y += flake.speed * delta;

      flake.x += (
        flake.drift +
        Math.sin(now * 0.00045 + flake.phase) * 3.5
      ) * delta;

      if (flake.y > height + 4) {
        flake.y = -4;
        flake.x = Math.random() * width;
      }

      if (flake.x < -4) flake.x = width + 4;
      if (flake.x > width + 4) flake.x = -4;

      ctx.globalAlpha = flake.alpha;
      ctx.fillStyle = "#f6eaff";

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, TAU);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  function resume() {
    if (!running || raf || document.hidden) return;

    lastFrame = 0;
    raf = requestAnimationFrame(draw);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      resume();
    }
  }

  resize();
  resume();

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  return function stopSnow() {
    if (!running) return;

    running = false;

    cancelAnimationFrame(raf);

    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);

    ctx.clearRect(0, 0, width, height);
  };
}

export function initClock({ onMidnight } = {}) {
  const canvas = document.querySelector("#clockCanvas");
  const content = document.querySelector(".clock-content");
  const startButton = document.querySelector("#startCountdown");
  const hourHand = document.querySelector("#hourHand");
  const minuteHand = document.querySelector("#minuteHand");
  const ticks = document.querySelector("#clockTicks");

  if (
    !(canvas instanceof HTMLCanvasElement) ||
    !startButton ||
    !hourHand ||
    !minuteHand ||
    !ticks
  ) {
    console.error("[CLOCK] Required elements are missing.");
    return {
      start() {},
      stop() {}
    };
  }

  // Draw 60 small marks around the clock face.
  ticks.replaceChildren();

  for (let index = 0; index < 60; index += 1) {
    const angle = (index / 60) * TAU;

    const mark = document.createElement("span");

    mark.className = `clock-tick${index % 5 === 0 ? " is-major" : ""}`;
    mark.style.left = `${50 + Math.sin(angle) * 44.5}%`;
    mark.style.top = `${50 - Math.cos(angle) * 44.5}%`;
    mark.style.transform = `translate(-50%, -50%) rotate(${index * 6}deg)`;

    ticks.append(mark);
  }

  // The short hour hand stays at 12.
  // The long minute hand completes one full turn.
  hourHand.style.transform = "translateX(-50%) rotate(0deg)";
  minuteHand.style.transform = "translateX(-50%) rotate(0deg)";

  const stopSnow = createSnow(canvas);

  const timerIds = [];

  let started = false;
  let finished = false;

  function schedule(callback, delay) {
    const id = window.setTimeout(callback, delay);
    timerIds.push(id);
  }

  function strike(index) {
    if (finished) return;

    hourHand.style.transform = "translateX(-50%) rotate(0deg)";

    minuteHand.style.transform =
      `translateX(-50%) rotate(${index * 30}deg)`;

    content?.classList.remove("is-striking");

    if (content) {
      void content.offsetWidth;
      content.classList.add("is-striking");
    }

    console.info(`[CLOCK] Strike ${index}/12`);
  }

  function start() {
    if (started || finished) return;

    started = true;

    startButton.disabled = true;
    startButton.hidden = true;

    console.info("[CLOCK] Countdown started.");

    const firstStrikeDelay = 350;
    const strikeInterval = 560;

    for (let index = 1; index <= 12; index += 1) {
      schedule(
        () => strike(index),
        firstStrikeDelay + (index - 1) * strikeInterval
      );
    }

    const finishDelay =
      firstStrikeDelay + 11 * strikeInterval + 850;

    schedule(() => {
      if (finished) return;

      finished = true;

      content?.classList.remove("is-striking");

      stopSnow();

      console.info("[CLOCK] Midnight reached.");

      if (typeof onMidnight === "function") {
        onMidnight();
      } else {
        console.error("[CLOCK] onMidnight callback was not supplied.");
      }
    }, finishDelay);
  }

  // The native click event works for mouse, keyboard and touch browsers.
  startButton.addEventListener("click", start);

  return {
    start,

    stop() {
      if (finished) return;

      finished = true;

      timerIds.forEach((id) => window.clearTimeout(id));

      stopSnow();

      startButton.removeEventListener("click", start);
    }
  };
}
