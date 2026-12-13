# Prompts for Devin — run one at a time

## Prompt 1 — Set up + Home
Build a mobile-first web prototype of **Seer** (React + Vite + TypeScript + Tailwind) in this repo, shown in a 390 px phone frame and deployed to a preview URL.

The design kit is in `/design`. Follow it exactly:
- Copy `design/components/*` into `src/components/` and import `design/theme.css` in `src/main.tsx`. Use `design/tailwind.config.js`.
- Render `<RisoDefs />` once at the app root.
- `design/DESIGN.md` is the spec. `design/reference/*.html` are the approved screens — open them in a browser; they run with their real motion. Match them closely.
- Use `logo/favicon-64.png` as the favicon.

For this task, build only: the floating bottom nav, Splash (DESIGN.md 4.1) and Home (4.2, match `reference/home.html`), including the papercut 3D map, frosted collage folders and riso "Recently saved" cards. The logo eyes must blink and glance (`SeerLogo` does this by default).

Use hard-coded mock data in `src/mock.ts`. No backend. Don't invent colours, fonts or components; if something isn't specified, use the closest token and note it in the PR.

## Prompt 2 — Save flow + reading screen
Using the same kit, add the save flow:
- **Paste a link** sheet (DESIGN.md 4.3, `reference/save.html`), opened by the + button and the Home save bar.
- **Reading screen** (4.4, `reference/reading-recipe.html` and `reference/reading-trip.html`): live status bar, swaying card stack, the looking-around eye, floating riso stickers, twinkling sparkles, ticking checklist, and the reveal ("it's a recipe!" / "it's a 5-day trip!").

Drive the reading steps from a mock async function that resolves each step after ~1.1 s, so it can later be swapped for the real AI pipeline. Add a dev toggle to choose a recipe link or a travel link. Respect `prefers-reduced-motion`.

## Prompt 3 — Content filling in
Add the two result screens that fill in progressively (DESIGN.md 4.5 and 4.6):
- **Recipe** (`reference/recipe-fill.html`): skeleton shimmer → title → chips → each ingredient drops into the see-through grocery bag while its card pops in below and the total counts up → price note → steps → "Add all to shopping list". Copy the bag's SVG path, mask and layers from the reference.
- **Trip** (`reference/trip-fill.html`): pins drop onto the papercut map one by one with the dotted route growing, stop rows replace skeletons, budget fills in, then "Save trip".

Model the content as a stream of events (`title`, `chips`, `ingredient`, `price`, `steps`, `done` / `pin`, `stop`, `budget`, `done`) emitted by a mock generator at the beat timings in the spec, so the UI animates whatever arrives. Wire: Reading → "See your recipe/trip" → these screens → back to Home.
