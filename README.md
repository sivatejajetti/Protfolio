# Teja Jetti — Portfolio

Editorial developer portfolio built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Recharts.

## Overview

- **Swiss Editorial Hero**: Asymmetrical layout featuring live IST clock, feathered studio portrait (`public/teja-hero.jpg`) in light mode, torn-paper cutout (`public/teja-hero-torn.png`) in dark mode, full-screen navigation overlay (`Ctrl/Cmd + K`), and dual-theme Light/Dark support.
- **Selected Work**: Numbered project index with sticky preview inspector and architectural case-study modals.
- **Graphify (`/graphify`)**: Interactive SVG dependency graph connecting projects to core capabilities alongside live GitHub telemetry.
- **Printable Resume (`/resume`)**: Clean A4 print-styled summary view synced with `src/data/portfolio.ts`.

## Customizing Content

All profile details, projects, skills, experience, and education live in [`src/data/portfolio.ts`](src/data/portfolio.ts).

To enable direct background contact form submissions without opening a mail client, copy `.env.example` to `.env` and set `VITE_WEB3FORMS_KEY` with a Web3Forms access key.

## Local Development

```bash
npm install
npm run dev
```

Build and verify:

```bash
npm run build
npm test
```

Live site: https://tejajetti.vercel.app/
