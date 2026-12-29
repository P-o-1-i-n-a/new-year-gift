const TAU = Math.PI * 2;
const COLORS = [326, 342, 286, 302, 42, 315];
const MAX_PARTICLES = 160;
const MAX_ROCKETS = 2;
const FRAME_INTERVAL = 1000 / 30;

function random(min, max) {
  return min + Math.random() * (max - min);
}

export function startFireworks(canvas, { onEnvelopeReady } = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    console.error("[FIREWORKS] Canvas element not found.");
    return { stop() {} };
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    console.error("[FIREWORKS] Could not create a 2D canvas context.");
    return { stop() {} };
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let lastFrame = 0;
  let elapsed = 0;
  let lastLaunch = -1;
  let stopped = false;
  let envelopeTimer = 0;

  const particles = [];
  const rockets = [];
  const stars = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    for (let index = 0; index < 26; index += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: random(0.5, 1.2),
        alpha: random(0.12, 0.42),
        phase: random(0, TAU)
      });
    }
  }

  function burst(x, y, hue, requestedCount = 28) {
    const count = Math.min(requestedCount, MAX_PARTICLES - particles.length);
    if (count <= 0) return;

    const offset = random(0, TAU);
    for (let index = 0; index < count; index += 1) {
      const angle = offset + (index / count) * TAU + random(-0.035, 0.035);
      const speed = random(48, 145);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: random(0.9, 1.55),
        maxLife: 1.55,
        size: random(1.2, 2.4),
        hue: hue + random(-15, 15)
      });
    }
  }

  function launchRocket() {
    if (rockets.length >= MAX_ROCKETS) return;
    rockets.push({
      x: random(width * 0.16, width * 0.84),
      y: height + 8,
      targetY: random(height * 0.18, height * 0.47),
      speed: random(245, 330),
      hue: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
  }

  function drawStars(now) {
    for (const star of stars) {
      const twinkle = 0.72 + Math.sin(now * 0.001 + star.phase) * 0.28;
      ctx.globalAlpha = star.alpha * twinkle;
      ctx.fillStyle = "#f8eaff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawRockets(delta) {
    for (let index = rockets.length - 1; index >= 0; index -= 1) {
      const rocket = rockets[index];
      const previousY = rocket.y;
      rocket.y -= rocket.speed * delta;

      ctx.strokeStyle = `hsla(${rocket.hue}, 100%, 78%, .58)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rocket.x, previousY);
      ctx.lineTo(rocket.x, rocket.y);
      ctx.stroke();

      ctx.fillStyle = `hsl(${rocket.hue}, 100%, 88%)`;
      ctx.beginPath();
      ctx.arc(rocket.x, rocket.y, 2.1, 0, TAU);
      ctx.fill();

      if (rocket.y <= rocket.targetY) {
        burst(rocket.x, rocket.y, rocket.hue, 25);
        rockets.splice(index, 1);
      }
    }
  }

  function drawParticles(delta) {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= delta;

      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }

      particle.vx *= Math.pow(0.984, delta * 30);
      particle.vy = particle.vy * Math.pow(0.985, delta * 30) + 32 * delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;

      ctx.globalAlpha = Math.min(1, particle.life / 0.45);
      ctx.fillStyle = `hsl(${particle.hue}, 100%, 76%)`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function draw(now) {
    if (stopped || document.hidden) {
      raf = 0;
      return;
    }

    if (now - lastFrame < FRAME_INTERVAL) {
      raf = requestAnimationFrame(draw);
      return;
    }

    const delta = Math.min(0.05, (now - (lastFrame || now)) / 1000);
    lastFrame = now;
    elapsed += delta;

    ctx.clearRect(0, 0, width, height);
    drawStars(now);

    if (elapsed < 4.4 && elapsed - lastLaunch >= 0.82) {
      launchRocket();
      lastLaunch = elapsed;
    }

    drawRockets(delta);
    drawParticles(delta);
    raf = requestAnimationFrame(draw);
  }

  function resume() {
    if (stopped || raf || document.hidden) return;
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

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(envelopeTimer);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", handleVisibility);
    particles.length = 0;
    rockets.length = 0;
    stars.length = 0;
    ctx.clearRect(0, 0, width, height);
  }

  function finish() {
    if (stopped) return;
    stop();
    console.log("[FIREWORKS] Fireworks finished; revealing the envelope.");
    if (typeof onEnvelopeReady === "function") onEnvelopeReady();
  }

  resize();
  burst(width * 0.5, height * 0.31, 322, 34);
  burst(width * 0.25, height * 0.38, 285, 26);
  burst(width * 0.75, height * 0.34, 342, 26);
  resume();

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);

  envelopeTimer = window.setTimeout(finish, 5200);
  console.log("[FIREWORKS] Lightweight animation started.");

  return { stop };
}
