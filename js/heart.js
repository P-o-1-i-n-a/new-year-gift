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

function heartPath(ctx, centerX, centerY, width, height) {
  const w = width;
  const h = height;

  ctx.beginPath();
  ctx.moveTo(centerX, centerY - h * 0.17);

  ctx.bezierCurveTo(
    centerX - w * 0.02, centerY - h * 0.55,
    centerX - w * 0.52, centerY - h * 0.54,
    centerX - w * 0.5, centerY - h * 0.16
  );

  ctx.bezierCurveTo(
    centerX - w * 0.48, centerY + h * 0.12,
    centerX - w * 0.18, centerY + h * 0.36,
    centerX, centerY + h * 0.51
  );

  ctx.bezierCurveTo(
    centerX + w * 0.18, centerY + h * 0.36,
    centerX + w * 0.48, centerY + h * 0.12,
    centerX + w * 0.5, centerY - h * 0.16
  );

  ctx.bezierCurveTo(
    centerX + w * 0.52, centerY - h * 0.54,
    centerX + w * 0.02, centerY - h * 0.55,
    centerX, centerY - h * 0.17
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

    this.host = canvas.parentElement || document.body;
    this.layer = null;
    this.isRunning = false;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.centerX = 0;
    this.centerY = 0;
    this.heartWidth = 0;
    this.heartHeight = 0;

    this.handleResize = this.resize.bind(this);
  }

  start() {
    if (!this.ctx || this.isRunning) return;

    this.isRunning = true;

    this.layer = document.createElement("div");
    this.layer.className = "heart-flight-layer";
    this.layer.setAttribute("aria-hidden", "true");

    this.host.append(this.layer);

    window.addEventListener(
      "resize",
      this.handleResize,
      { passive: true }
    );

    this.resize();
  }

  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;

    window.removeEventListener("resize", this.handleResize);

    this.layer?.remove();
    this.layer = null;
  }

  resize() {
    if (!this.isRunning) return;

    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);

    this.dpr = Math.min(
      window.devicePixelRatio || 1,
      this.width <= 600 ? 1 : 1.5
    );

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    this.ctx.setTransform(
      this.dpr, 0,
      0, this.dpr,
      0, 0
    );

    this.centerX = this.width / 2;
    this.centerY = this.height / 2 + this.height * 0.01;

    this.heartWidth = Math.min(
      570,
      this.width * 0.88,
      (this.height * 0.76) / 0.92
    );

    this.heartHeight = this.heartWidth * 0.92;

    this.drawStaticHeart();
    this.createFlyingPhrases();
  }

  drawStaticHeart() {
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this.width, this.height);

    // Soft glow behind the heart.
    ctx.save();

    heartPath(
      ctx,
      this.centerX,
      this.centerY,
      this.heartWidth,
      this.heartHeight
    );

    ctx.shadowColor = "rgba(255, 91, 174, 0.55)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "rgba(190, 60, 150, 0.08)";
    ctx.fill();

    ctx.restore();

    // Draw the heart interior.
    ctx.save();

    heartPath(
      ctx,
      this.centerX,
      this.centerY,
      this.heartWidth,
      this.heartHeight
    );

    ctx.clip();

    const glow = ctx.createRadialGradient(
      this.centerX,
      this.centerY - this.heartHeight * 0.12,
      4,
      this.centerX,
      this.centerY,
      this.heartWidth * 0.62
    );

    glow.addColorStop(0, "rgba(255, 105, 184, 0.18)");
    glow.addColorStop(0.58, "rgba(160, 75, 220, 0.10)");
    glow.addColorStop(1, "rgba(30, 8, 40, 0.05)");

    ctx.fillStyle = glow;

    ctx.fillRect(
      this.centerX - this.heartWidth * 0.55,
      this.centerY - this.heartHeight * 0.58,
      this.heartWidth * 1.1,
      this.heartHeight * 1.16
    );

    // Text rows inside the heart.
    const fontSize = Math.max(
      8,
      Math.min(13, this.heartWidth * 0.023)
    );

    const rowGap = fontSize * 1.48;

    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = `700 ${fontSize}px "Segoe UI", Arial, sans-serif`;

    for (
      let y = -this.heartHeight * 0.44;
      y <= this.heartHeight * 0.45;
      y += rowGap
    ) {
      const separator = "   ✦   ";

      const tape =
        shuffle(this.phrases)
          .slice(0, Math.min(8, this.phrases.length))
          .join(separator) + separator;

      const tapeWidth = Math.max(
        1,
        ctx.measureText(tape).width
      );

      const gradient = ctx.createLinearGradient(
        this.centerX - this.heartWidth * 0.55,
        this.centerY + y,
        this.centerX + this.heartWidth * 0.55,
        this.centerY + y
      );

      gradient.addColorStop(0, "rgba(255, 135, 205, 0.96)");
      gradient.addColorStop(0.5, "rgba(224, 160, 255, 0.98)");
      gradient.addColorStop(1, "rgba(255, 112, 184, 0.96)");

      ctx.fillStyle = gradient;
      ctx.globalAlpha = 0.92;

      for (
        let x = this.centerX - tapeWidth * 1.5;
        x < this.width + tapeWidth;
        x += tapeWidth
      ) {
        ctx.fillText(tape, x, this.centerY + y);
      }
    }

    ctx.globalAlpha = 1;
    ctx.restore();

    // Heart outline.
    ctx.save();

    heartPath(
      ctx,
      this.centerX,
      this.centerY,
      this.heartWidth,
      this.heartHeight
    );

    const outline = ctx.createLinearGradient(
      this.centerX - this.heartWidth * 0.5,
      this.centerY - this.heartHeight * 0.35,
      this.centerX + this.heartWidth * 0.5,
      this.centerY + this.heartHeight * 0.35
    );

    outline.addColorStop(0, "rgba(255, 125, 196, 0.72)");
    outline.addColorStop(0.5, "rgba(205, 135, 255, 0.66)");
    outline.addColorStop(1, "rgba(255, 110, 178, 0.72)");

    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = "rgba(255, 108, 190, 0.55)";
    ctx.shadowBlur = 14;

    ctx.stroke();
    ctx.restore();
  }

  createFlyingPhrases() {
    if (!this.layer) return;

    this.layer.replaceChildren();

    const isMobile = this.width <= 600;
    const count = isMobile ? 8 : 14;

    const distance = Math.max(
      this.width,
      this.height
    ) * 0.68;

    for (let i = 0; i < count; i += 1) {
      const phrase = document.createElement("span");

      phrase.className = "heart-flight-phrase";

      phrase.textContent =
        this.phrases[
          Math.floor(Math.random() * this.phrases.length)
        ];

      const startX = randomBetween(
        -this.heartWidth * 0.34,
        this.heartWidth * 0.34
      );

      const startY = randomBetween(
        -this.heartHeight * 0.34,
        this.heartHeight * 0.34
      );

      const angle = randomBetween(0, Math.PI * 2);

      const endX = startX + Math.cos(angle) * distance;
      const endY = startY + Math.sin(angle) * distance;

      const duration = randomBetween(
        isMobile ? 2.2 : 2.5,
        isMobile ? 3.0 : 3.4
      );

      phrase.style.setProperty("--start-x", `${startX}px`);
      phrase.style.setProperty("--start-y", `${startY}px`);
      phrase.style.setProperty("--end-x", `${endX}px`);
      phrase.style.setProperty("--end-y", `${endY}px`);

      phrase.style.setProperty("--duration", `${duration}s`);

      phrase.style.setProperty(
        "--delay",
        `${-randomBetween(0, duration)}s`
      );

      phrase.style.setProperty(
        "--hue",
        `${randomBetween(305, 345)}`
      );

      phrase.style.fontSize = `${
        randomBetween(
          isMobile ? 12 : 14,
          isMobile ? 15 : 18
        )
      }px`;

      this.layer.append(phrase);
    }
  }
}
