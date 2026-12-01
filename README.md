# Secret Santa Duck Chalkboard Visualizer

A hand-drawn, skribbl.io-inspired chalkboard visualizer for running live Secret Santa gift presentations with your group.

## Features
- **Chalkboard & Holiday Imprint**: Dark green chalkboard theme with subtle, high-transparency holiday & rubber duck doodles (snowflakes, pine tree, presents, Santa hat, menorah, wrapping paper, snow drifts).
- **4 Custom Hand-Drawn Pastel Rubber Ducks**: Every participant gets a rubber duck avatar across 4 distinct hand-drawn shapes (`Baseball Cap Duck`, `Beanie Duck`, `Shades Duck`, and `Sweater Duck`) and 8 pastel colors.
- **Chalkboard Spinner Wheel**: Smooth physics-based wheel with synthesized peg ticks and bouncy pointer to randomly choose who starts each tree/component — or pick manually at any time.
- **Live Directed Graph & Loop Detection**: Type or select who each person got a gift for; arrows draw automatically with `Rough.js` hand-drawn curves, automatically follow the chain, celebrate closed loops with confetti & chimes, and track all connected components.
- **Presentation Controls**: Full Undo/Redo (`Cmd/Ctrl+Z`), click arrows to fix misclicks, drag ducks freely with `Auto-Arrange`, pan/zoom/fit canvas, `localStorage` auto-save, and high-res **PNG** & **SVG** export.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Deployment
Build the static site (`dist/`):
```bash
npm run build
```

You can deploy the generated `dist/` folder directly to any static host:
- **Vercel / Netlify / Cloudflare Pages**: Connect the repository with build command `npm run build` and output directory `dist`.
- **GitHub Pages**: Uses `base: './'` in `vite.config.ts` so it works cleanly from any subpath.
