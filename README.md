# Island Hopping Nusantara — SSEAYP 2027 Gastrodiplomacy

Interactive 2D culinary booth games & printable collateral organized **one self-contained folder per island** (`island-hopping-<pulau>/`).

## Repository Structure

```text
AI-Agents-SSEAYP-2025/
├── .github/workflows/deploy-pages.yml   # Builds all island-hopping-* apps -> GitHub Pages
├── index.html                           # Nusantara Island Hub linking each island booth
└── island-hopping-sulawesi/             # Sulawesi Booth Package (Phaser 3 + TS + Vite)
    ├── index.html                       # Vite entry
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts                   # Outputs static bundle to ./play/
    ├── public/assets/                   # Illustrated maps, dishes, spices & 3D kitchen cookware
    ├── src/                             # Phaser scenes, audio engine, music & game state
    ├── play/                            # Compiled static web game served by GitHub Pages
    └── print-materials/                 # A5 booth poster, recipe cards & 16:9 slide
```

## Quick Start (Sulawesi)

```bash
cd island-hopping-sulawesi
npm install
npm run dev      # http://localhost:5173/
npm run build    # Typecheck + builds to ./play/
```

## Adding a New Island (`island-hopping-<pulau>/`)

1. Copy `island-hopping-sulawesi/` into `island-hopping-<pulau>/` (excluding `node_modules/` and `play/`).
2. Update `package.json`, `src/data/`, `public/assets/`, and `src/audio/` for the new island's dishes and regional music.
3. Run `npm install && npm run build` inside the new folder and add its card link in root [`index.html`](./index.html).
4. `.github/workflows/deploy-pages.yml` automatically discovers and builds every `island-hopping-*/` app on push to `main`.
