.scene--fireworks {
  background:
    radial-gradient(ellipse at 50% 42%, rgba(91, 38, 126, .18), transparent 52%),
    linear-gradient(180deg, #07050f, #10091c 62%, #080611);
}
.fireworks-copy {
  position: absolute;
  z-index: 2;
  top: 12%;
  right: 1rem;
  left: 1rem;
  text-align: center;
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 750ms ease, transform 750ms ease;
}
.fireworks-copy.is-visible { opacity: 1; transform: translateY(0); }
.fireworks-title { font-size: clamp(2.5rem, 7vw, 5.6rem); }
.fireworks-copy .scene-subtitle { max-width: 680px; margin-inline: auto; }
.envelope-reveal {
  position: absolute;
  z-index: 3;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .2rem;
  padding: 9rem 1rem 2rem;
  visibility: hidden;
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 800ms ease, transform 800ms ease, visibility 800ms ease;
}
.envelope-reveal.is-visible { visibility: visible; opacity: 1; transform: translateY(0); }
.envelope-message {
  max-width: 90vw;
  margin: 0 0 1rem;
  color: #ead9f2;
  font-family: var(--serif);
  font-size: clamp(1.05rem, 2.5vw, 1.5rem);
  font-style: italic;
  line-height: 1.65;
  text-align: center;
  text-shadow: 0 0 16px rgba(220, 144, 255, .2);
}
.envelope-message span { color: #f2b5e5; }
.envelope-wrap {
  display: grid;
  width: min(76vw, 350px);
  height: clamp(155px, 27vh, 210px);
  margin-bottom: 1.1rem;
  perspective: 800px;
  place-items: center;
}
.envelope {
  position: relative;
  width: 100%;
  height: 72%;
  filter: drop-shadow(0 14px 24px rgba(193, 81, 175, .2));
  transform: translateY(12px) scale(.9);
  transition: transform 850ms cubic-bezier(.16,.8,.2,1);
}
.envelope-reveal.is-visible .envelope { transform: translateY(0) scale(1); }
.envelope-back, .envelope-front, .envelope-flap, .letter-peek { position: absolute; inset: 0; border-radius: 8px; }
.envelope-back { border: 1px solid rgba(255, 220, 255, .32); background: linear-gradient(135deg, #a66bb0, #6c4a91 65%, #533d78); }
.letter-peek { top: -18%; right: 8%; bottom: 14%; left: 8%; background: linear-gradient(145deg, #fff5fb, #ead7f0); box-shadow: 0 0 16px rgba(255, 212, 247, .14); transition: transform 650ms ease 200ms; }
.envelope-front { top: 34%; border: 1px solid rgba(255, 226, 255, .18); background: linear-gradient(145deg, #b47cbd, #805b9b); clip-path: polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%); }
.envelope-flap { z-index: 3; height: 64%; background: linear-gradient(145deg, #d3a0cf, #8e68a5); clip-path: polygon(0 0, 100% 0, 50% 100%); transform-origin: top center; transition: transform 650ms ease; backface-visibility: hidden; }
.wax-seal {
  position: absolute;
  z-index: 4;
  top: 53%;
  left: 50%;
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border: 1px solid rgba(255, 222, 244, .65);
  border-radius: 50%;
  color: #ffe4f5;
  background: radial-gradient(circle at 35% 30%, #f49bc9, #a94483 72%);
  box-shadow: 0 0 17px rgba(255, 112, 190, .38);
  font-family: var(--serif);
  font-size: 1.45rem;
  transform: translate(-50%, -50%);
  transition: opacity 250ms ease, transform 250ms ease;
}
.envelope.is-opening .envelope-flap { transform: rotateX(180deg); }
.envelope.is-opening .letter-peek { transform: translateY(-30%); }
.envelope.is-opening .wax-seal { opacity: 0; transform: translate(-50%, -50%) scale(.6); }
.envelope-reveal .button { min-width: 205px; }
@media (max-height: 680px) {
  .fireworks-copy { top: 6%; }
  .envelope-reveal { padding-top: 6.5rem; }
  .envelope-wrap { height: 150px; margin-bottom: .4rem; }
}
@media (max-width: 480px) {
  .fireworks-copy { top: 9%; }
  .envelope-reveal { padding-top: 8rem; }
}

/* ==================================
   MOBILE RESPONSIVE — FIREWORKS
================================== */

@media (max-width: 600px) {
  .fireworks-copy {
    top: calc(7% + env(safe-area-inset-top));
    left: 1rem;
    right: 1rem;
  }

  .fireworks-title {
    font-size: clamp(2.15rem, 9vw, 3.5rem);
    line-height: 1.12;
  }

  .fireworks-copy .scene-subtitle {
    max-width: 300px;
    font-size: 1rem;
    line-height: 1.5;
  }

  .envelope-reveal {
    padding: 7rem 1rem calc(1rem + env(safe-area-inset-bottom));
  }

  .envelope-wrap {
    width: min(82vw, 320px);
    height: clamp(145px, 25vh, 190px);
    margin-bottom: .8rem;
  }

  .envelope-message {
    font-size: clamp(1rem, 4vw, 1.2rem);
    line-height: 1.5;
  }

  .wax-seal {
    width: 36px;
    height: 36px;
    font-size: 1.2rem;
  }

  .envelope-reveal .button {
    min-width: 185px;
  }
}

@media (max-width: 600px) and (max-height: 700px) {
  .envelope-reveal {
    padding-top: 5.8rem;
  }

  .envelope-wrap {
    height: 135px;
    margin-bottom: .5rem;
  }
}

.envelope-reveal .button {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  position: relative;
  z-index: 5;
}

/* ==================================
   MOBILE BUTTON TOUCH FIX
================================== */

@media (max-width: 600px) {

  /* Keep decorative elements from intercepting touches */
  .fireworks-copy,
  .envelope-message,
  .envelope-wrap {
    pointer-events: none;
  }

  /* Keep the envelope layer above the fireworks */
  .envelope-reveal {
    position: absolute;
    inset: 0;
    z-index: 10;
    isolation: isolate;
    pointer-events: auto;
  }

  /* Make the button easy to tap */
  .envelope-reveal .button {
    position: absolute !important;

    left: 50%;
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));

    z-index: 100 !important;

    width: min(88vw, 340px);
    min-width: 0;
    min-height: 60px;

    padding: 0 24px;

    display: flex;
    align-items: center;
    justify-content: center;

    transform: translateX(-50%);

    pointer-events: auto !important;
    touch-action: manipulation;

    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  .envelope-reveal .button:hover:not(:disabled) {
    transform: translateX(-50%);
  }

  .envelope-reveal .button:disabled {
    pointer-events: none;
  }
}

/* Extra adjustment for short phone screens */
@media (max-width: 600px) and (max-height: 700px) {
  .envelope-reveal .button {
    bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  }

  .envelope-wrap {
    height: 125px;
  }
}
