# Eye Exercises

A web app featuring a short set of eye exercises. This project is an independent variation of [Blimb.org](https://blimb.org/): it builds on the idea of a visual exercise tool with a moving dot, while offering its own interface and workout flow.

## Features

- Interface available in Russian and English.
- Options to enable or disable sound and adjust the dot's size, color, and speed.
- A preparation screen with guidance on positioning yourself in front of the screen.
- Eight workout stages: relaxation, vertical and horizontal eye movements, blinking, diagonal and circular movements, and a final palming exercise.
- Timers, an overall progress indicator, pause, skip-step, and exit controls.
- Canvas-based animation rendering.

## Technologies

- JavaScript (ES modules)
- Vite
- HTML and CSS

## Getting Started

Make sure Node.js and npm are installed.

```bash
npm install
npm run dev
```

Vite will print the local server URL in the terminal.

## Build

```bash
npm run build
```

The generated static files will be placed in the `dist/` directory. To preview the production build locally, run:

```bash
npm run preview
```

## Tests

Run the built-in Node.js test suite with:

```bash
npm test
```

## Controls During a Workout

- **Pause** — pause or resume the workout. You can also press `Space`.
- Switching to another browser tab automatically pauses the workout; resume it manually when you return.
- **Skip step** — move to the next stage.
- **Exit** — return to the settings. You can also press `Escape`.

> This app is intended for short breaks and does not replace professional advice or medical guidance.
