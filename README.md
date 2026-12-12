# Seer

Mobile app (Expo / React Native + Web) that turns shared Instagram and TikTok reels into structured, actionable cards by category — recipes (with UAE/AED delivery pricing), courses & skills, places (restaurants & hotels), and day-by-day itineraries — powered by Oriane and Supabase.

## Architecture (Designer Handoff Ready)
- `src/theme/tokens.ts` — Single source of truth for colors, spacing, typography, and radii.
- `src/types/reel.ts` — Typed schemas for all 4 reel categories.
- `src/hooks/` & `src/data/` — State and data hooks decoupled from UI screens.
- `src/components/` — Reusable wireframe primitives (`MobileFrame`, `ReelCard`, `CategoryBadge`, `StateView`).
- `app/` — Thin Expo Router screens (`(tabs)/index`, `(tabs)/add`, `(tabs)/map`, `reel/[id]`).

## Getting Started
```bash
nvm use
npm install
npm run web      # Run in browser (renders in mobile frame on desktop)
npm run start    # Run with Expo Go on iOS / Android
npm run typecheck
```
