# Flip Book Time

A premium nighttime productivity clock, Pomodoro focus timer, and mechanical split-flap PWA built for deep focus.

## Tech Stack

- Vite + React + TypeScript + Tailwind CSS v4
- Framer Motion + Lucide React Icons
- Howler.js (offline-cached ambient soundscapes & UI sounds)
- Zustand + LocalStorage + IndexedDB persistence
- `vite-plugin-pwa` (offline support & standalone installability)
- `date-fns`

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Preview

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket (or use the Vercel CLI).
2. Import the project in [Vercel](https://vercel.com/new):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Or deploy directly from the terminal with Vercel CLI:
   ```bash
   npx vercel --prod
   ```
4. Ensure HTTPS is enabled (automatic on Vercel) so the Service Worker, PWA install prompt, and Screen Wake Lock API work across desktop and mobile devices.

