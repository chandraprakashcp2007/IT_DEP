# KIOT Futureverse

An interactive technology adventure by the Department of Information Technology,
Knowledge Institute of Technology (KIOT), Salem. Students enter their name, play
five game worlds (25 levels), earn badges and download a personalised certificate.

Built with React, TypeScript, Vite, Three.js, Framer Motion and jsPDF. It is a
**fully static site**: there is no backend, database or API key.

## Run locally

```bash
npm ci
npm run dev          # development server
npm run build        # production build -> dist/
npm run preview      # serve dist/ on http://localhost:4173 with production security headers
```

## Tests

```bash
npm run typecheck
npm run test         # unit tests: game content is solvable, scoring, name validation, certificate IDs
npm run test:e2e     # Playwright: full student journey, certificate PDF, logout, mobile layout
BASE_URL=https://your-site.example npm run test:e2e   # run the same journey against a deployment
```

## Event configuration (no rebuild needed)

Edit `public/event-config.json` (or `event-config.json` on the deployed site) to set
the event date, HOD name, logo path and optional intro video. Unknown keys and
wrong types are ignored; anything omitted falls back to the defaults in
`src/config/event.ts`.

## Deployment

Deployed as static files on Cloudflare Pages (free plan).

- Build command: `npm run build`
- Output directory: `dist`
- `public/_headers` sets the Content Security Policy, security headers and long-term
  caching for hashed assets. `vite preview` reads the same file so tests run under
  the production policy.

## Data & privacy

- The only personal data collected is the student's name, used for the welcome
  screen and certificate. It is validated (letters, spaces, `.`, `'`, `-`; 2–40 characters).
- Progress, badges and certificates are stored in the browser's `localStorage`
  **on that device only**. Nothing is sent to a server, so there is no central
  leaderboard or record of participants.
- Certificates are generated in the browser and say so ("Not server-verified").
