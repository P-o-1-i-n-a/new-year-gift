# The Last Night of 2026

A small, self-contained New Year experience built with HTML, CSS and JavaScript modules.

## Run locally

1. Open this folder in VS Code.
2. Open `index.html` with the Live Server extension.
3. The browser address should begin with `http://127.0.0.1:` or `http://localhost:`. Do not open the HTML file using a `file://` address because the project uses JavaScript modules.
4. Press **Start the countdown** to test the sequence. The twelve strikes are shortened for testing; they do not wait for real midnight.

## Scene sequence

1. The clock scene: subtle snowfall and twelve visual strikes. The short hour hand stays at 12 while the long minute hand completes one turn.
2. Fireworks: a restrained pink / violet / warm-gold display, then a sealed envelope.
3. Letter: four pages with simple page transitions.
4. Heart transition: a small number of light particles gather into a heart outline.
5. The existing MovingHeart animation starts in the final scene.

## Files

- `js/heart.js` and `js/phrases.js` are copied from the supplied project files; their contents are unchanged.
- `js/main.js` coordinates the scenes and starts the heart only at the end.
- `js/clock.js`, `js/fireworks.js` and `js/letter.js` implement the preceding scenes.
- CSS is separated by scene in the `css` folder.

## Performance choices

- No external libraries or network-loaded assets.
- Snow is limited to a small number of particles and 30 FPS.
- Fireworks are capped at 160 active particles and 30 FPS.
- Canvas device-pixel ratio is capped at 1.25 for the new clock and fireworks effects.
- The letter uses CSS opacity/transform transitions rather than a 3D rendering library.
- Inactive scenes do not run their animation loops.

The supplied heart animation is intentionally preserved as requested. It is started only after the letter is completed.
