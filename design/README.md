# Seer design kit — for Devin

Hand this whole folder to Devin with the prompt below. Everything Devin needs for the visual side is here.

| File | What it is |
|---|---|
| DESIGN.md | The design spec (v2.2: soft white, riso prints, moving logo): colours, type, components, screen layouts, motion |
| CHANGELOG.md | What changed in each version (2.2 matches the shipped app) |
| COPY.md | Every user-facing string, by screen, plus the voice rules |
| ONBOARDING.md | Onboarding script, voice guide and motion table |
| reference/*.html | The approved screens, running with their motion: home, save, reading-recipe, recipe-fill, reading-trip, trip-fill. Open in a browser and match them. |
| tokens.json | All design tokens (source of truth) |
| theme.css | CSS variables, fonts, base classes, eye animations, dark mode |
| tailwind.config.js | Tailwind theme that reads the CSS variables |
| components/EyeE.tsx | The eye-e mark as a React component (with blink/glance) |
| components/SeerLogo.tsx | The "seer" wordmark — eyes blink and glance by default |
| components/Riso.tsx | Riso-print filters (`RisoDefs`) and illustrations (`RisoTile`: pasta, coffee, torii, plant) |
| components/Collage.tsx | Folder collage pieces: PrintCard, StickyNote, TicketStub, Stamp, PaintChips |
| art/ | The 28 riso illustrations as standalone SVGs |
| logo/ | SVG marks, animated mark + animated logo preview, 1024 px app icons, favicon |

## How to use with Devin
Give Devin the kit (repo `/design` folder or attached zip), then run the three prompts below **one at a time**, reviewing each pull request before the next. The prompts are in `PROMPTS.md`.
