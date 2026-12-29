const TAU = Math.PI * 2;

// A small, lightweight snowfall used only on the clock screen.
function createSnow(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let running = true;
  let lastFrame = 0;
  const flakes = [];
  const frameInterval = 1000 / 30;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(42, Math.max(20, Math.floor((width * height) / 24000)));
    flakes.length = 0;

    for (let i = 0; i < count; i += 1) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.25,
        speed: 13 + Math.random() * 20,
        drift: (Math.random() - 0.5) * 9,
        alpha: 0.22 + Math.random() * 0.42,
        phase: Math.random() * TAU
      });
    }
  }

  function draw(now) {
    if (!running || document.hidden) {
      raf = 0;
      return;
    }

    if (now - lastFrame < frameInterval) {
      raf = requestAnimationFrame(draw);
      return;
    }

    const delta = Math.min(0.05, (now - (lastFrame || now)) / 1000);
    lastFrame = now;
    ctx.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.x += (flake.drift + Math.sin(now * 0.00045 + flake.phase) * 4) * delta;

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

  function handleVisibility() {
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
  document.addEventListener("visibilitychange", handleVisibility);

  return function stopSnow() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", handleVisibility);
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
    console.error("[CLOCK] Required clock elements are missing.");
    return { start() {}, stop() {} };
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

  // The short hour hand stays at 12. The long minute hand makes one full turn.
  hourHand.style.transform = "translateX(-50%) rotate(0deg)";
  minuteHand.style.transform = "translateX(-50%) rotate(0deg)";

  const stopSnow = createSnow(canvas);
  const timers = [];
  let started = false;
  let completed = false;

  function schedule(callback, delay) {
    const timer = window.setTimeout(callback, delay);
    timers.push(timer);
  }

  function strike(index) {
    if (completed) return;

    // Keep the short hand fixed at 12 for all twelve strikes.
    hourHand.style.transform = "translateX(-50%) rotate(0deg)";

    // Move the long hand 30 degrees on each strike; strike 12 lands at 12.
    minuteHand.style.transform = `translateX(-50%) rotate(${index * 30}deg)`;

    content?.classList.remove("is-striking");
    if (content) {
      void content.offsetWidth;
      content.classList.add("is-striking");
    }

    console.log(`[CLOCK] Strike ${index}/12`);
  }

  function start() {
    if (started || completed) return;
    started = true;
    startButton.disabled = true;
    startButton.hidden = true;

    console.log("[CLOCK] Countdown started.");

    const firstStrikeDelay = 350;
    const strikeInterval = 560;

    for (let index = 1; index <= 12; index += 1) {
      schedule(() => strike(index), firstStrikeDelay + (index - 1) * strikeInterval);
    }

    const finishDelay = firstStrikeDelay + 11 * strikeInterval + 720;
    schedule(() => {
      if (completed) return;
      completed = true;
      content?.classList.remove("is-striking");
      stopSnow();
      console.log("[CLOCK] Midnight reached.");

      if (typeof onMidnight === "function") {
        onMidnight();
      } else {
        console.error("[CLOCK] onMidnight callback was not provided.");
      }
    }, finishDelay);
  }

  
  function handlePointerUp(event) {
    if (event.pointerType === "touch") {
      event.preventDefault();
      start();
    }
  }

  function handleTouchEnd(event) {
    event.preventDefault();
    start();
  }

  // Register button interactions.
  startButton.addEventListener("click", start);
  startButton.addEventListener("pointerup", handlePointerUp);
  startButton.addEventListener("touchend", handleTouchEnd, {
    passive: false
  });

  return {
    start,

    stop() {
      if (!completed) {
        completed = true;

        timers.forEach((timer) => window.clearTimeout(timer));
        stopSnow();
      }

      // Remove all event listeners.
      startButton.removeEventListener("click", start);
      startButton.removeEventListener("pointerup", handlePointerUp);
      startButton.removeEventListener("touchend", handleTouchEnd);
    }
  };
}
