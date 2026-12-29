
const TAU = Math.PI * 2;
const COLORS = [326, 342, 286, 302, 42, 315];
const FRAME_INTERVAL = 1000 / 30;
const MAX_PARTICLES_DESKTOP = 150;
const MAX_PARTICLES_MOBILE = 95;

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
    console.error("[FIREWORKS] Could not create a 2D context.");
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

  const particleLimit = () =>
    window.innerWidth < 600
      ? MAX_PARTICLES_MOBILE
      : MAX_PARTICLES_DESKTOP;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.2);

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;

    const count = window.innerWidth < 600 ? 14 : 22;

    for (let index = 0; index < count; index += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: random(0.5, 1.15),
        a: random(0.12, 0.38),
        phase: random(0, TAU)
      });
    }
  }

  function burst(x, y, hue, requested = 24) {
    const count = Math.min(
      requested,
      particleLimit() - particles.length
    );

    if (count <= 0) return;

    const offset = random(0, TAU);

    for (let index = 0; index < count; index += 1) {
      const angle =
        offset +
        (index / count) * TAU +
        random(-0.025, 0.025);

      const speed = random(45, 130);

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: random(0.85, 1.45),
        size: random(1.1, 2.2),
        hue: hue + random(-14, 14)
      });
    }
  }

  function launchRocket() {
    if (rockets.length >= 2) return;

    rockets.push({
      x: random(width * 0.15, width * 0.85),
      y: height + 6,
      targetY: random(height * 0.18, height * 0.48),
      speed: random(230, 315),
      hue: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
  }

  function drawStars(now) {
    for (const star of stars) {
      ctx.globalAlpha =
        star.a * (0.7 + Math.sin(now * 0.001 + star.phase) * 0.3);

      ctx.fillStyle = "#f8eaff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, TAU);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  function drawRockets(delta) {
    for (let index = rockets.length - 1; index >= 0; index -= 1) {
      const rocket = rockets[index];
      const oldY = rocket.y;

      rocket.y -= rocket.speed * delta;

      ctx.strokeStyle = `hsla(${rocket.hue}, 100%, 78%, .58)`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rocket.x, oldY);
      ctx.lineTo(rocket.x, rocket.y);
      ctx.stroke();

      ctx.fillStyle = `hsl(${rocket.hue}, 100%, 88%)`;
      ctx.beginPath();
      ctx.arc(rocket.x, rocket.y, 2, 0, TAU);
      ctx.fill();

      if (rocket.y <= rocket.targetY) {
        burst(
          rocket.x,
          rocket.y,
          rocket.hue,
          window.innerWidth < 600 ? 18 : 25
        );

        rockets.splice(index, 1);
      }
    }
  }

  function drawParticles(delta) {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const p = particles[index];

      p.life -= delta;

      if (p.life <= 0) {
        particles.splice(index, 1);
        continue;
      }

      p.vx *= Math.pow(0.984, delta * 30);
      p.vy =
        p.vy * Math.pow(0.985, delta * 30) +
        30 * delta;

      p.x += p.vx * delta;
      p.y += p.vy * delta;

      ctx.globalAlpha = Math.min(1, p.life / 0.42);
      ctx.fillStyle = `hsl(${p.hue}, 100%, 76%)`;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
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

    const delta = Math.min(
      0.05,
      (now - (lastFrame || now)) / 1000
    );

    lastFrame = now;
    elapsed += delta;

    ctx.clearRect(0, 0, width, height);

    drawStars(now);

    if (elapsed < 4.1 && elapsed - lastLaunch >= 0.78) {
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

  function onVisibilityChange() {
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
    document.removeEventListener(
      "visibilitychange",
      onVisibilityChange
    );

    particles.length = 0;
    rockets.length = 0;
    stars.length = 0;

    ctx.clearRect(0, 0, width, height);
  }

  function finish() {
    if (stopped) return;

    stop();

    console.info("[FIREWORKS] Complete. Revealing the envelope.");

    if (typeof onEnvelopeReady === "function") {
      onEnvelopeReady();
    }
  }

  resize();

  burst(
    width * 0.5,
    height * 0.31,
    322,
    window.innerWidth < 600 ? 22 : 30
  );

  burst(
    width * 0.25,
    height * 0.38,
    285,
    window.innerWidth < 600 ? 16 : 22
  );

  burst(
    width * 0.75,
    height * 0.34,
    342,
    window.innerWidth < 600 ? 16 : 22
  );

  resume();

  window.addEventListener("resize", resize, { passive: true });

  document.addEventListener(
    "visibilitychange",
    onVisibilityChange
  );

  envelopeTimer = window.setTimeout(finish, 5200);

  console.info("[FIREWORKS] Started.");

  return { stop };
}
