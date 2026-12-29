
const TAU = Math.PI * 2;

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function smoothstep(edge0, edge1, value) {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function heartPath(ctx, centerX, centerY, width, height, scale = 1) {
  const w = width * scale;
  const h = height * scale;

  ctx.beginPath();
  ctx.moveTo(centerX, centerY - h * 0.17);

  ctx.bezierCurveTo(
    centerX - w * 0.02,
    centerY - h * 0.55,
    centerX - w * 0.52,
    centerY - h * 0.54,
    centerX - w * 0.5,
    centerY - h * 0.16
  );

  ctx.bezierCurveTo(
    centerX - w * 0.48,
    centerY + h * 0.12,
    centerX - w * 0.18,
    centerY + h * 0.36,
    centerX,
    centerY + h * 0.51
  );

  ctx.bezierCurveTo(
    centerX + w * 0.18,
    centerY + h * 0.36,
    centerX + w * 0.48,
    centerY + h * 0.12,
    centerX + w * 0.5,
    centerY - h * 0.16
  );

  ctx.bezierCurveTo(
    centerX + w * 0.52,
    centerY - h * 0.54,
    centerX + w * 0.02,
    centerY - h * 0.55,
    centerX,
    centerY - h * 0.17
  );

  ctx.closePath();
}

export class MovingHeart {
  constructor(canvas, phrases) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });

    this.phrases = Array.isArray(phrases) && phrases.length
      ? phrases
      : ["I love you", "Te amo", "Je t'aime"];

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.centerX = 0;
    this.centerY = 0;
    this.heartWidth = 0;
    this.heartHeight = 0;

    this.isMobile = window.matchMedia("(max-width: 700px)").matches;
    this.reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    this.rows = [];
    this.flyingPhrases = [];
    this.stars = [];
    this.sparkles = [];

    this.elapsed = 0;
    this.lastFrame = 0;
    this.animationId = null;

    this.isRunning = false;
    this.isPageVisible = !document.hidden;

    this.handleResize = this.resize.bind(this);
    this.handleVisibility = this.onVisibilityChange.bind(this);

    window.addEventListener("resize", this.handleResize, {
      passive: true
    });

    document.addEventListener(
      "visibilitychange",
      this.handleVisibility
    );
  }

  start() {
    if (!this.ctx || this.isRunning) return;

    this.isRunning = true;
    this.resize();

    this.lastFrame = performance.now();
    this.animate(this.lastFrame);
  }

  stop() {
    this.isRunning = false;

    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    window.removeEventListener("resize", this.handleResize);
    document.removeEventListener(
      "visibilitychange",
      this.handleVisibility
    );
  }

  onVisibilityChange() {
    this.isPageVisible = !document.hidden;

    if (
      this.isPageVisible &&
      this.isRunning &&
      this.animationId === null
    ) {
      this.lastFrame = performance.now();
      this.animate(this.lastFrame);
    } else if (
      !this.isPageVisible &&
      this.animationId !== null
    ) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  resize() {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);

    this.isMobile = window.matchMedia(
      "(max-width: 700px)"
    ).matches;

    // Lower resolution on phones, without limiting animation FPS.
    this.dpr = Math.min(
      window.devicePixelRatio || 1,
      this.isMobile ? 1 : 1.5
    );

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    this.ctx.setTransform(
      this.dpr,
      0,
      0,
      this.dpr,
      0,
      0
    );

    const availableHeight = this.height * 0.76;

    const size = Math.min(
      570,
      this.width * 0.86,
      availableHeight / 0.94
    );

    this.heartWidth = Math.max(210, size);
    this.heartHeight = this.heartWidth * 0.92;

    this.centerX = this.width / 2;
    this.centerY = this.height / 2 + this.height * 0.012;

    this.createRows();
    this.createFlyingPhrases();
    this.createBackgroundParticles();
  }

  createRows() {
    const fontSize = Math.max(
      9.5,
      Math.min(13.5, this.heartWidth * 0.023)
    );

    const rowGap = fontSize * (
      this.isMobile ? 1.65 : 1.42
    );

    const firstY = -this.heartHeight * 0.445;
    const lastY = this.heartHeight * 0.455;

    const rowCount = Math.ceil(
      (lastY - firstY) / rowGap
    );

    this.rows = Array.from({ length: rowCount }, (_, index) => {
      const separator = index % 4 === 0
        ? "   ✦   "
        : index % 4 === 1
          ? "   ·   "
          : index % 4 === 2
            ? "   ♥   "
            : "   ✧   ";

      const phraseCount = this.isMobile ? 6 : 9;

      const linePhrases = shuffle(this.phrases).slice(
        0,
        Math.min(phraseCount, this.phrases.length)
      );

      const tape = `${linePhrases.join(separator)}${separator}`;
      const fontWeight = index % 5 === 0 ? 700 : 600;

      this.ctx.font =
        `${fontWeight} ${fontSize}px "Segoe UI", "Arial", sans-serif`;

      const tapeWidth = Math.max(
        1,
        this.ctx.measureText(tape).width
      );

      return {
        y: firstY + index * rowGap,
        tape,
        tapeWidth,
        fontSize,
        fontWeight,
        offset: randomBetween(0, tapeWidth),
        phase: randomBetween(0, TAU),
        opacity: randomBetween(0.76, 0.94)
      };
    });
  }

  // Generate positions on a particular side and vertical zone.
  getRandomHeartPoint(side = 1, band = [-0.46, 0.46]) {
    const ctx = this.ctx;

    const sampleWidth = this.heartWidth * 0.94;
    const sampleHeight = this.heartHeight * 0.96;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    heartPath(ctx, 0, 0, sampleWidth, sampleHeight);

    const minY = band[0] * sampleHeight;
    const maxY = band[1] * sampleHeight;

    for (let attempt = 0; attempt < 500; attempt += 1) {
      const x = side * randomBetween(0, sampleWidth * 0.49);
      const y = randomBetween(minY, maxY);

      if (ctx.isPointInPath(x, y)) {
        ctx.restore();
        return { x, y };
      }
    }

    ctx.restore();

    return {
      x: side * sampleWidth * 0.12,
      y: (minY + maxY) / 2
    };
  }

  createFlyingPhrase(initial = false, side = 1, band = [-0.46, 0.46]) {
    const point = this.getRandomHeartPoint(side, band);

    const baseFontSize = Math.max(
      10,
      Math.min(13, this.heartWidth * 0.023)
    );

    return {
      x: point.x,
      y: point.y,

      side,
      band,

      z: initial ? randomBetween(0.05, 0.82) : 0,

      // Faster movement, particularly on mobile.
      speed: this.isMobile
        ? randomBetween(0.58, 0.78)
        : randomBetween(0.44, 0.64),

      phrase: this.phrases[
        Math.floor(Math.random() * this.phrases.length)
      ],

      fontSize: baseFontSize * randomBetween(0.88, 1.12),
      fontWeight: Math.random() > 0.28 ? 700 : 600,
      hue: randomBetween(302, 354),
      opacity: randomBetween(0.72, 1),
      phase: randomBetween(0, TAU),
      rotation: randomBetween(-0.035, 0.035)
    };
  }

  createFlyingPhrases() {
    // Every pair contains one phrase on each side.
    // Four vertical zones keep the whole heart populated.
    const bands = [
      [-0.47, -0.23],
      [-0.23, 0],
      [0, 0.23],
      [0.23, 0.46]
    ];

    const count = this.isMobile ? 28 : 52;

    this.flyingPhrases = Array.from(
      { length: count },
      (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const band = bands[Math.floor(index / 2) % bands.length];

        return this.createFlyingPhrase(true, side, band);
      }
    );
  }

  createBackgroundParticles() {
    const starCount = this.isMobile
      ? 22
      : 85;

    this.stars = Array.from(
      { length: starCount },
      () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: randomBetween(0.35, 1.45),
        phase: randomBetween(0, TAU),
        speed: randomBetween(0.35, 1.1),
        alpha: randomBetween(0.18, 0.65)
      })
    );

    const sparkleCount = this.isMobile ? 12 : 36;

    this.sparkles = Array.from(
      { length: sparkleCount },
      () => ({
        x: randomBetween(
          -this.heartWidth * 0.47,
          this.heartWidth * 0.47
        ),
        y: randomBetween(
          -this.heartHeight * 0.43,
          this.heartHeight * 0.44
        ),
        size: randomBetween(0.7, 2.0),
        phase: randomBetween(0, TAU),
        speed: randomBetween(0.7, 1.8)
      })
    );
  }

  // Use the browser's native animation timing for smoother motion.
  animate = (timestamp) => {
    if (!this.isRunning || !this.isPageVisible) return;

    const delta = Math.min(
      (timestamp - this.lastFrame) / 1000,
      0.05
    );

    this.lastFrame = timestamp;
    this.elapsed += delta;

    this.draw(this.elapsed, delta);

    this.animationId = requestAnimationFrame(this.animate);
  };

  draw(time, delta) {
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this.width, this.height);

    this.drawAtmosphere(time);
    this.drawStars(time);

    const pulseAmount = this.reduceMotion ? 0.004 : 0.014;

    const pulse =
      1 + Math.sin(time * 1.45) * pulseAmount;

    const centerY =
      this.centerY +
      Math.sin(time * 0.55) *
      (this.reduceMotion ? 1 : 2.5);

    heartPath(
      ctx,
      this.centerX,
      centerY,
      this.heartWidth,
      this.heartHeight,
      pulse
    );

    ctx.save();
    ctx.clip();

    this.drawHeartInterior(time, centerY);

    ctx.restore();

    this.drawHeartOutline(time, centerY, pulse);
    this.drawFlyingPhrases(time, delta, centerY);
  }

  drawAtmosphere(time) {
    const ctx = this.ctx;

    const radius =
      Math.max(this.heartWidth, this.heartHeight) * 0.88;

    const glow = ctx.createRadialGradient(
      this.centerX,
      this.centerY,
      8,
      this.centerX,
      this.centerY,
      radius
    );

    const shimmer = 0.5 + Math.sin(time * 0.34) * 0.5;

    glow.addColorStop(
      0,
      `rgba(246, 55, 151, ${0.105 + shimmer * 0.025})`
    );

    glow.addColorStop(0.48, "rgba(135, 56, 205, 0.065)");
    glow.addColorStop(1, "rgba(40, 13, 61, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    // Keep decorative orbit curves on desktop only.
    if (this.isMobile) return;

    ctx.save();

    ctx.translate(this.centerX, this.centerY);
    ctx.rotate(-0.2);

    ctx.strokeStyle = "rgba(232, 117, 207, 0.055)";
    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.ellipse(
      0, 0,
      this.heartWidth * 0.68,
      this.heartHeight * 0.68,
      0, 0, TAU
    );

    ctx.stroke();

    ctx.rotate(0.4);
    ctx.strokeStyle = "rgba(160, 111, 255, 0.045)";

    ctx.beginPath();

    ctx.ellipse(
      0, 0,
      this.heartWidth * 0.76,
      this.heartHeight * 0.58,
      0, 0, TAU
    );

    ctx.stroke();
    ctx.restore();
  }

  drawStars(time) {
    const ctx = this.ctx;

    for (const star of this.stars) {
      const twinkle =
        0.5 + Math.sin(time * star.speed + star.phase) * 0.5;

      const alpha =
        star.alpha * (0.35 + twinkle * 0.65);

      ctx.beginPath();

      ctx.fillStyle =
        `rgba(255, ${170 + Math.round(twinkle * 55)}, 225, ${alpha})`;

      ctx.arc(
        star.x,
        star.y,
        star.radius * (0.78 + twinkle * 0.32),
        0,
        TAU
      );

      ctx.fill();

      if (
        !this.isMobile &&
        twinkle > 0.9 &&
        star.radius > 1.05
      ) {
        ctx.strokeStyle =
          `rgba(255, 190, 232, ${alpha * 0.55})`;

        ctx.lineWidth = 0.65;

        ctx.beginPath();
        ctx.moveTo(star.x - 3.2, star.y);
        ctx.lineTo(star.x + 3.2, star.y);
        ctx.moveTo(star.x, star.y - 3.2);
        ctx.lineTo(star.x, star.y + 3.2);
        ctx.stroke();
      }
    }
  }

  drawHeartInterior(time, centerY) {
    const ctx = this.ctx;

    const innerGlow = ctx.createRadialGradient(
      this.centerX,
      centerY - this.heartHeight * 0.08,
      5,
      this.centerX,
      centerY,
      this.heartWidth * 0.63
    );

    innerGlow.addColorStop(0, "rgba(255, 105, 184, 0.13)");
    innerGlow.addColorStop(0.5, "rgba(160, 75, 220, 0.075)");
    innerGlow.addColorStop(1, "rgba(30, 8, 40, 0.12)");

    ctx.fillStyle = innerGlow;

    ctx.fillRect(
      this.centerX - this.heartWidth * 0.55,
      centerY - this.heartHeight * 0.58,
      this.heartWidth * 1.1,
      this.heartHeight * 1.16
    );

    this.drawHeartText(time, centerY);
    this.drawHeartSparkles(time);
  }

  drawHeartText(time, centerY) {
    const ctx = this.ctx;

    for (const row of this.rows) {
      const y =
        centerY +
        row.y +
        Math.sin(time * 0.32 + row.phase) * 0.7;

      const hue =
        326 + Math.sin(time * 0.19 + row.phase) * 18;

      ctx.save();

      ctx.font =
        `${row.fontWeight} ${row.fontSize}px "Segoe UI", "Arial", sans-serif`;

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.globalAlpha = row.opacity;

      // No expensive text shadows on phones.
      ctx.shadowBlur = this.isMobile ? 0 : 5;
      ctx.shadowColor = `hsla(${hue}, 100%, 68%, 0.42)`;

      if (this.isMobile) {
        ctx.fillStyle = `hsl(${hue}, 100%, 78%)`;
      } else {
        const gradient = ctx.createLinearGradient(
          this.centerX - this.heartWidth * 0.55,
          y,
          this.centerX + this.heartWidth * 0.55,
          y
        );

        gradient.addColorStop(0, `hsla(${hue + 6}, 100%, 73%, 0.98)`);
        gradient.addColorStop(0.5, `hsla(${hue - 30}, 100%, 80%, 0.98)`);
        gradient.addColorStop(1, `hsla(${hue + 24}, 100%, 76%, 0.98)`);

        ctx.fillStyle = gradient;
      }

      const startX =
        this.centerX - row.tapeWidth * 0.5 - row.offset;

      for (
        let x = startX - row.tapeWidth;
        x < this.width + row.tapeWidth;
        x += row.tapeWidth
      ) {
        ctx.fillText(row.tape, x, y);
      }

      ctx.restore();
    }
  }

  drawHeartSparkles(time) {
    const ctx = this.ctx;

    for (const sparkle of this.sparkles) {
      const twinkle =
        0.5 +
        Math.sin(time * sparkle.speed + sparkle.phase) * 0.5;

      if (twinkle < 0.77) continue;

      const alpha = (twinkle - 0.7) * 1.65;

      const x = this.centerX + sparkle.x;
      const y = this.centerY + sparkle.y;

      const size =
        sparkle.size * (0.7 + twinkle * 0.6);

      ctx.save();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffe0f4";
      ctx.shadowColor = "#ff78c4";
      ctx.shadowBlur = this.isMobile ? 0 : 9;

      ctx.beginPath();
      ctx.moveTo(x, y - size * 2.2);
      ctx.lineTo(x + size * 0.55, y);
      ctx.lineTo(x, y + size * 2.2);
      ctx.lineTo(x - size * 0.55, y);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  drawFlyingPhrases(time, delta, centerY) {
    const ctx = this.ctx;

    for (
      let index = 0;
      index < this.flyingPhrases.length;
      index += 1
    ) {
      let particle = this.flyingPhrases[index];

      particle.z +=
        delta *
        particle.speed *
        (this.reduceMotion ? 0.7 : 1);

      if (particle.z > 1.08) {
        particle = this.createFlyingPhrase(
          false,
          particle.side,
          particle.band
        );

        this.flyingPhrases[index] = particle;
      }

      const depth = particle.z;

      const perspective =
        1 + Math.pow(depth, 1.12) * 1.85;

      const drift =
        Math.sin(time * 0.72 + particle.phase) *
        (0.8 + depth * 2);

      const x =
        this.centerX + particle.x * perspective + drift;

      const y =
        centerY +
        particle.y * perspective +
        Math.cos(time * 0.62 + particle.phase) * 2;

      const fadeIn = smoothstep(0, 0.09, depth);
      const fadeOut = 1 - smoothstep(0.76, 1.08, depth);

      const alpha =
        fadeIn * fadeOut * particle.opacity * 0.94;

      if (alpha < 0.012) continue;

      if (
        x < -this.width * 0.45 ||
        x > this.width * 1.45 ||
        y < -this.height * 0.45 ||
        y > this.height * 1.45
      ) {
        continue;
      }

      const fontSize =
        particle.fontSize * (0.88 + depth * 1.55);

      const hue =
        particle.hue +
        Math.sin(time * 0.48 + particle.phase) * 13;

      ctx.save();

      ctx.translate(x, y);

      ctx.rotate(
        particle.rotation +
        Math.sin(time * 0.5 + particle.phase) * 0.018
      );

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font =
        `${particle.fontWeight} ${fontSize}px "Segoe UI", "Arial", sans-serif`;

      if (this.isMobile) {
        // Lightweight rendering on mobile.
        ctx.fillStyle = `hsl(${hue}, 100%, 82%)`;
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 0;
        ctx.fillText(particle.phrase, 0, 0);
      } else {
        const textWidth = Math.max(
          35,
          ctx.measureText(particle.phrase).width
        );

        const gradient = ctx.createLinearGradient(
          -textWidth * 0.5,
          0,
          textWidth * 0.5,
          0
        );

        gradient.addColorStop(0, `hsla(${hue - 17}, 100%, 78%, 1)`);
        gradient.addColorStop(0.52, `hsla(${hue + 5}, 100%, 88%, 1)`);
        gradient.addColorStop(1, `hsla(${hue + 23}, 100%, 75%, 1)`);

        ctx.fillStyle = gradient;

        ctx.globalAlpha = alpha * 0.13;
        ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.8)`;
        ctx.shadowBlur = 17 + depth * 12;
        ctx.fillText(particle.phrase, 0, 0);

        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 8 + depth * 13;
        ctx.fillText(particle.phrase, 0, 0);
      }

      ctx.restore();
    }
  }

  drawHeartOutline(time, centerY, pulse) {
    const ctx = this.ctx;

    const hue =
      326 + Math.sin(time * 0.22) * 15;

    ctx.save();

    heartPath(
      ctx,
      this.centerX,
      centerY,
      this.heartWidth,
      this.heartHeight,
      pulse * 1.012
    );

    ctx.strokeStyle = `hsla(${hue}, 100%, 67%, 0.12)`;
    ctx.lineWidth = this.isMobile ? 4 : 9;
    ctx.shadowColor = `hsla(${hue}, 100%, 66%, 0.5)`;
    ctx.shadowBlur = this.isMobile ? 2 : 28;

    ctx.stroke();
    ctx.restore();

    ctx.save();

    heartPath(
      ctx,
      this.centerX,
      centerY,
      this.heartWidth,
      this.heartHeight,
      pulse
    );

    const outline = ctx.createLinearGradient(
      this.centerX - this.heartWidth * 0.5,
      centerY - this.heartHeight * 0.35,
      this.centerX + this.heartWidth * 0.5,
      centerY + this.heartHeight * 0.35
    );

    outline.addColorStop(0, "rgba(255, 115, 190, 0.48)");
    outline.addColorStop(0.5, "rgba(205, 117, 255, 0.42)");
    outline.addColorStop(1, "rgba(255, 91, 157, 0.48)");

    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.15;
    ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.7)`;
    ctx.shadowBlur = this.isMobile ? 1 : 12;

    ctx.stroke();
    ctx.restore();
  }
}
