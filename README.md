# Mohamed Amine Rahmani — Portfolio

Award-style personal portfolio built with **React + Vite + Framer Motion + Lucide**.

AI & Full-Stack Developer · YouCode–UM6P · Morocco · Available for PFE internship from February 2027.

## Run it

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

The `dist/` folder can be deployed as-is on Vercel, Netlify, GitHub Pages or any static host.

## Features

- Preloader with counter + curtain reveal
- Interactive neural-network canvas hero (mouse-reactive)
- Oversized editorial typography, outlined type, serif italic accents
- Custom cursor, magnetic buttons, film grain overlay
- Scroll-driven manifesto (word-by-word reveal) + animated counters
- Selected work with AI/Web filters and full case-study modals
- Skills bento grid, experience timeline, certifications, languages
- **EN / FR language toggle** (persisted) and **light / dark theme** (persisted)
- Downloadable CV (`public/Mohamed-Amine-Rahmani-CV.pdf`)
- Contact form → Google Sheet log + instant email via Apps Script
  (setup: `docs/contact-form-setup.md`; mailto fallback until configured),
  copy-email, live Morocco clock
- Fully responsive + `prefers-reduced-motion` support

## Edit your content

Everything lives in **`src/data.js`** — profile, EN/FR copy, projects, skills, journey.
Design tokens (colors, radius) are at the top of **`src/index.css`**.
