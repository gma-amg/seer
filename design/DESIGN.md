# Seer — design spec for build (v2.2, soft white + riso prints)

> v2.2 brings the spec in line with the shipped app: copy edits, the full riso set, the save/reading states, kit-styled detail screens and onboarding. See `CHANGELOG.md`; every user-facing string is in `COPY.md`.

Seer is a personal scrapbook app: users save Instagram reels and TikToks (YouTube and websites are not supported yet), and Seer turns them into recipes, map pins and trips. The look is **minimal, soft and premium**: a warm white page, frosted translucent folders with colour glowing through, and an editorial serif. Personality comes from the blinking eye-e logo, **risograph-style prints** and **collage pieces** (sticky notes, ticket stubs, stamps, paint chips) — things that look made and collected by a person, never generated.

**Reference:** open `reference/home.html` in a browser — it is the approved Home screen (v2.1) with the moving logo, riso prints and collage folders. Match it closely.
**Source of truth:** `tokens.json`, `theme.css`, `tailwind.config.js`, `components/`, `logo/`. Never invent colours or fonts.

---

## 1. Foundations

### Colour
| Token | Value | Use |
|---|---|---|
| bg | #FAFAF7 | Page background (soft warm white) |
| surface1 | #FFFFFF | Cards, save bar, sheets |
| surface2 | #F3F0EB | Image wells, quiet fills |
| hairline | #ECE8E2 | 1 px borders on cards, buttons, nav |
| glass | rgba(255,255,255,.55) + blur 14 | Frosted folder fronts |
| glassNav | rgba(255,255,255,.72) + blur 18 | Floating nav |
| ink | #2B211D | All text and icons |
| muted | #6E6259 | Secondary text |
| tomato | #D8452B | **Only** save actions: the round + button, "Save" CTAs |
| cobalt | #2F4DB0 | Links, handwritten notes, place line art |
| sage | #6F9A6B | Plants line art, success |
| butterTint | #FBEDC0 | "READING…" tag on the processing card |

Folder tints (back panel): recipe #F6E3DE · place #E3E8F6 · trip #F8EDC9 · other #E2F0F1.
Glow blobs behind frosted fronts (blur 22): recipe blush + butter · place #8EA2E0 + sky · trip butter + blush · other sky + #B5D3A8.

Rules: about 85% white, 12% ink, 3% colour. Tomato appears once or twice per screen. No grain, no gradients, no dark backgrounds.

### Type
| Style | Font | Size/line | Weight |
|---|---|---|---|
| displayXL (page title) | Fraunces, SOFT 100, opsz 144 | 34/38, tracking −2.5% | 400 |
| section | Fraunces | 24/28, tracking −2% | 400 |
| title (folder, card) | Fraunces | 18/22 | 400 |
| body | DM Sans | 16/24 | 400 |
| card title | DM Sans | 14/19 | 500 |
| small | DM Sans | 13–14/18–20 | 400 |
| caption | DM Sans | 12/16 | 400, muted |
| tag | DM Sans | 11/14 | 500 |
| hand | Caveat Brush | 21 | cobalt, one note per screen max |

Light weights are the premium move: Fraunces stays at 400, DM Sans mostly 400–500. Bold (700) only for numbers on map clusters.

### Layout
- Mobile first, width 390, side margin 20, 8 px grid, 36 px between sections.
- Radius: cards and folders 20, map 24, thumbnails 10, buttons and tags pill.
- Borders not shadows: cards get a 1 px hairline and at most `shadow-soft`.
- Touch targets ≥ 44 px.

---

## 2. Logo
- Wordmark `<SeerLogo size={32} />` (Fraunces 600 + two eye-e's) in the header. Eye white is pure #FFFFFF.
- **The eyes move.** `SeerLogo` animates by default: both eyes blink together every 4.5 s and the pupils glance left (toward the "s") then slightly right on a 7 s loop. Keyframes `seerBlink` / `seerGlance` are in `theme.css`. Preview: `logo/seer-logo-animated.html`; standalone animated mark: `logo/seer-eye-e-animated.svg`.
- Mark `<EyeE scan />` for loading states: the pupil reads like a person — across one line, drops to the next, snaps back, blinks — on a 2.4 s loop. Show it at 56 px or larger so the motion is visible.
- Reduced motion: all eye animation stops; the static logo is shown.
- App icons in `logo/`. Don't add lashes, recolour outside the colourways, rotate or stretch.

---

## 3. Components

**Header** — logo left; right: two 44 px white circle buttons with hairline border (search icon; profile initial in Fraunces).

**Save bar** — one white pill: hairline border, `shadow-soft`, padding 6/6/6/20. Borderless input (16 px, placeholder "Paste a link you love…") + 52 px round tomato button with a white "+" (`aria-label="Save it"`). Below, 13 px muted helper: "Works with Instagram reels and TikToks". No link. Only name inputs the reader actually supports. A cobalt Caveat note "start here" with a thin hand-drawn arrow sits above the bar, right side, rotated −5°.

**Map card** — the "papercut 3D" map. 230 tall, radius 24, hairline border, background #F4F1EC.
- Map layer tilted in 3D: `transform: perspective(700px) rotateX(30deg) rotateZ(-6deg)`, oversized so it fills the card.
- City blocks are raised paper tiles: top colour blush #F6E1D8 / #F1D2C6, park #E3EEDC, sand #FBEDC0, each with a darker side copy 5 px below (#DDB9AA, #D3A595, #BFD4B4, #E3CB82) for thickness, hand-cut edges (`seerRough`), a soft drop shadow (`seerLift`), and print grain over everything. Streets are the white gaps between blocks.
- The creek is a 32 px periwinkle (#9DB3EA) band with a faint cobalt edge and a dotted white centre line.
- Landmark **stickers** stay upright on top of the tilted map: riso-style Burj Khalifa, abra boat, palm tree, coffee cup — each with a 7 px white die-cut edge and a drop shadow.
- **Pins**: teardrop pins in the category colour with a white ring and a small line icon; a black tag label in uppercase (10 px bold, tracking .06em) beside it ("THE LITTLE CAFE"). Saved dishes appear as a **scalloped photo pin** (tomato scallop frame around the riso print or real photo) with a black pill label.
- Caption: frosted white pill bottom-left, "Dubai · 23 places · 3 trips".
- Tilt and stickers only — keep pins and labels flat and readable.

**Frosted folder** (the signature component) — 2-column grid, gap 18/12, height 180:
1. Back panel: folder tint, radius 20, top 26, with a 58×18 tab at top-left.
2. Two collage pieces peeking above (see §3b): on the left a `PrintCard` (92×100, rotated −5 to −7°, number pill "01"…); on the right one object that fits the collection — `StickyNote` (food), `TicketStub` (places), `Stamp` (trips), `PaintChips` (home). Rotated +7 to +9°.
3. Two glow blobs (72 px and 58 px, blur 22) in the lower half.
4. Front panel: top 100 of a 180 px folder, `glass`, white 1 px border, `shadow-folder`. Inside, bottom-left: a `.tag` with the category name. Optional thin paper-clip line on the top-right edge.
5. Under the folder: name in Fraunces 18/22, count in caption ("32 saves").

**Save card** (Recently saved) — 168 wide, white, hairline, radius 20, like a recipe card.
- Top: full-bleed `RisoTile` 128 tall (or the real saved thumbnail when available).
- Over the image: number pill top-left (white, 10 px bold, tracking .08em: "01", "02"; "NEW" for a fresh save) and a 26 px white heart button top-right.
- Body (padding 12/12/14, gap 6): small tinted tag (9 px bold, tracking .12em, uppercase) e.g. "RECIPE · 20 MIN" on #FCE4E8 / #A3263A, "CAFE · AL QUOZ" on #E3EEFB / cobalt; title in Fraunces 18/22; caption "Instagram · est. AED 18.50".
- Processing card ("building your save", first in the row): tile #ECE8E2 with grain, a soft paper circle and `<EyeE scan />` 46 px. Status tag: "READING…" on butterTint → "READY" (#E3F0E1 / #2E6B3A, the eye is replaced by the save's riso print) · "NEEDS YOU" or "COULDN'T READ" (#FCE4E8 / #A3263A). While reading, the title is "New Instagram save" / "New TikTok save" (not "Reading…" again); once read it shows the real title.

**Floating nav** — 20 px from sides, 28 above the bottom, 64 tall, pill, `glassNav` + hairline + `shadow-nav`. Items: Home (active: ink pill, white icon + label), Map, round tomato + (52 px, no border), Library, Profile. Icons 21 px, stroke 1.6.

### 3b. Illustration: riso prints + collage
**Riso prints** (`components/Riso.tsx`, `art/*.svg`) — the look of a risograph or lino print:
- Bold flat shapes, 3–5 inks from `tokens.riso.inks`, on a bright tile colour (pasta pink #F6A6B8, coffee sky #9CC7F0, torii butter #F5CE5A, plant sage #CFE3C8).
- Hand-cut edges: every shape group uses the `seerRough` displacement filter.
- Print texture: `seerGrain` (dark speckle, multiply, 45%) + `seerSpeck` (white speckle, 50%) over the whole tile.
- One off-register shadow per piece where it helps (e.g. the plate's red echo).
- Prints sit in a 3 px white border with radius 10 like a photo print.
- Render `<RisoDefs />` once at the app root. Add new art by drawing simple filled shapes in a 160×120 box — no outlines, no gradients, no detail smaller than 3 px.
- **The set (28 prints, `art/*.svg`, tile colours in `tokens.riso.tiles`):** food — pasta, greens (green beans), pot, bowl (noodles/curry), cake, burger, plate, salad, soup, pizza, sushi, taco, pancakes, egg (shakshuka, omelette), bread, drink (smoothies, coffee drinks, cocktails), cookie, seafood · places — coffee, bed (stays), palm · trips — torii, skyline, suitcase · learning — books (reading lists), mic (podcasts), laptop (courses) · other — plant.
- **The print must match the save.** Pick it from the title, caption, hashtags, transcript, ingredients and destination (green beans → greens, book recs → books, a podcast clip → mic, Dubai → skyline). Fall back to the collection's default only when nothing matches. A real thumbnail always wins over a print.
- **Ingredient drawings** (40×40, used in the grocery bag): tomato, spaghetti, oil, basil, beans, leaf, onion, garlic, egg, cheese, chili, lemon, grain, meat, fish, carrot, potato; anything else is a jar.

**Collage pieces** (`components/Collage.tsx`) — real-world objects that make a folder feel collected:
- `StickyNote` — #F7D774, Caveat Brush note in cocoa ("add burrata!!") and a doodled heart-with-arrow.
- `TicketStub` — tomato, uppercase name, hairline divider, price + area, scalloped tear.
- `Stamp` — white with perforated edge in the folder tint, small riso print, value in Fraunces tomato.
- `PaintChips` — white strip with three swatches and tiny labels.
Rules: always slightly rotated (±5–9°), always a soft drop shadow, never more than two pieces per folder.

**Thin line icons** stay for UI (nav, search, map pins): stroke 1.6, round caps, ink or category colour.

**Buttons** — primary: tomato pill, white text, weight 500 (save actions only). Ink pill: next-step actions ("See your recipe →", "Try again", "Save it" in Needs your input). Secondary / outlined: 56 tall white pill, 1.5 px border rgba(43,33,29,.18), shadow `0 2px 8px rgba(43,33,29,.08)`, DM Sans 15/500, optional 16 px line icon (Cancel ×, Keep browsing →) — it must read as a button, never as plain text. Choice chips: 40 tall pills with the same outline; selected = ink fill, white text. Round CTA: 52 px tomato circle. Back: 44 px white circle with hairline, top-left. Check circle: 24 px round, hairline ring → ink fill with white tick (ingredients, steps, books, must-try dishes). Text links: ink with underline.

**Empty states** — 64 px eye-e, Fraunces 24 title, one muted line, one button. "Your little world is waiting to be filled." · "Your next adventure starts with a pin." · "Not in your scrapbook yet." · "Nothing matches that." · "No must-try dishes yet." · "Save 2 places first." Full list in `COPY.md`.

---

## 4. Screens (sprint)

### 4.1 Splash
White background, `<SeerLogo size={88} />` (eyes moving) centred, cobalt Caveat "your saves, seen." beneath. Eyes blink once, then Home after 1.2 s.

### 4.2 Home — see `reference/home.html`
Order: header → "Good morning, Sara" (small muted) + title "Your little world, all in one place." → save bar → "Your world" + "See map" → map card → "Collections" + "See all" → 2×2 frosted folders (Food & recipes 32, Places to go 18, Tokyo trip 12, Home ideas 9) → "Recently saved" horizontal row (first card processing) → floating nav.

### 4.3 Paste a link — `reference/save.html`
Bottom sheet (top 268, radius 28 top, bg #FAFAF7) over the Home screen, which is blurred 2 px and dimmed with rgba(43,33,29,.28). Grabber 40×5. Fraunces 28 "Save something" + "Cancel" link.
- Link pill: white, **1.5 px ink border** while focused, clear (×) button.
- Before a link is recognised: muted hint "Works with Instagram reels and TikToks." (errors replace it, e.g. "Seer can read Instagram reels and TikToks for now.").
- **Detected card** (shows as soon as the URL is recognised): 74×92 thumbnail with a play badge; platform tag ("Instagram reel · 0:48", tinted pink for IG, sky for TikTok); the caption in quotes (15/20, 500) — "Ready to save" until Seer has read it; creator · likes (12, muted). The thumbnail is the riso print that matches the link once known.
- One line with a 34 px eye-e: "Watches the video, listens to the audio and reads the caption, then turns it into something you can use."
- "Save to" + dashed chip "Sorted for you".
- Dev only: a small "DEV · Recipe link · Travel link" toggle under the CTA loads the scripted demos.
- Primary tomato pill "Save it" (56 tall) → Reading screen.

### 4.4 Reading (thinking) — `reference/reading-recipe.html`, `reference/reading-trip.html`
The playful moment. Total ~5 s, then a reveal.
- **Live status bar** (top, like a Dynamic Island): #0E0B0A, attached to the top edge, radius 0 0 30 30, side insets 40. Row 1 (13 px, #9A928B): source "Instagram reel · 0:48" + percentage. Row 2 (17 px white, 500): a 22 px inverted eye-e whose pupil looks around + the current step. A 3 px butter progress bar underneath.
- **Stage:** a fanned stack of three cards that gently sway (±3–4°, 3.6 s): a riso print of the video frame with a coloured label strip on top (front), another riso frame (back left), a caption card with a waveform (back right). Behind them, a blurred glow in the category colour.
- **The eye** (84 px) above the stack: pupil darts to a new spot every ~420 ms while reading.
- **Floating stickers:** five 38–52 px riso circles with white 3 px borders and white line icons — recipe (tomato, pot), place (cobalt, cup), trip (butter, plane), learning (sky, book), location (sage, pin) — each floating ±9 px on a different 2.9–4.2 s loop. Four outlined sparkles twinkle; two small dots pulse.
- **Checklist** (4 rows, 32 tall): done = sage circle with white tick + detail text on the right ("0:48 watched", "voice found", "34 words", "4 ingredients"); active = ink ring with pulsing dot, label weight 500; pending = dashed circle at 45% opacity. Steps advance every ~1.1 s.
- **Title while reading:** Fraunces 30 "Just a few seconds…", no subline. Say "reading" once per screen at most: the live step already shows in the status bar and the checklist, so the headline must not repeat it.
- **Reveal:** the matching sticker scales to 1.35× while the others fade to 25%; the title swaps to handwritten Caveat Brush 44 px (32 px when longer than 20 characters) with a one-line summary; the bottom button becomes an ink pill. Headlines by type: "it's a recipe!" · "it's a 5-day trip!" · "it's a place to go!" / "it's a place to stay!" · "it's a podcast!" · "it's a reading list!" · "it's worth learning!" · "it's inspiration!" · "saved it!". Buttons: "See your recipe →" · "See your trip →" · "See the place →" · "See your save →".
- **While reading** the bottom shows two outlined buttons side by side: "× Cancel" and "Keep browsing →" (back to Home; the processing card keeps going there).
- Recipe steps: Watching the video → Listening to the audio → Reading the caption → Finding the recipe. Trip steps: Watching the video → Listening to the voiceover → Spotting places → Planning your days. Real (not yet classified) links: Watching the video → Listening to the audio → Reading the caption → Working out what it is.

### 4.5 Recipe fills in — `reference/recipe-fill.html`
Content appears piece by piece (~750 ms per beat) as the AI returns it. Everything not yet known is a **shimmering skeleton** (#EFECE6 → #F8F6F2, 1.4 s).
- Header: back · black status pill with a pulsing dot (butter while working, sage when ready): "Reading the recipe" → "Writing it down" → "Finding ingredients · 2 of 4" → "Checking prices" → "Ready" · heart.
- Beat 1: title "Tomato pasta" + source. Beat 2: chips (prep, cook, servings).
- **The grocery bag** (300×210, centred): a see-through frosted carrier bag. Rounded silhouette with two handle ears and rounded handle slots (exact path in the reference). Fill: white gradient 55% → 18% → 28%, backdrop blur 3 px; outline 1.4 px rgba(43,33,29,.16) + 2 px white highlight; a white rim line across the opening; faint side creases and a bottom fold; a soft shadow under it. Empty state: Caveat "filling your bag…".
- Beats 3–6: each ingredient **drops into the bag** (from −70 px, spring easing) as its riso drawing with a soft colour glow, and at the same moment its **item card** pops in below (white, radius 16: riso icon 44, name, price bold, quantity muted, small ×). The **total counts up** in Fraunces 32: "est. AED 5.50 → 11.50 → 14.50 → 18.50". The basil sprig pokes out of the top of the bag.
- Beat 7: price note "Carrefour · cheapest of 3 stores · updated 2 min ago". Beat 8: steps replace skeleton lines. Beat 9: the disabled "Finding prices…" bar becomes the tomato pill "Add all to shopping list".

### 4.6 Trip fills in — `reference/trip-fill.html`
Same skeleton and status-pill rules (~700 ms per beat).
- Title "5 days in Tokyo" + source; chips "5 days · N places · est. AED 3,900" where the count and price fill in live ("Finding places…", "Pricing…").
- **Papercut 3D map** (262 tall, same construction as the Home map) with Tokyo stickers floating gently: red tower, torii gate, ramen bowl, sakura.
- Numbered teardrop **pins drop in one by one** (from −26 px, spring): Day 1 stops in tomato, Day 2 in cobalt. A dotted ink route segment appears between each new pin and the last. Map caption counts "Pinning stops · 3 of 5".
- Day tabs (Day 1 active ink pill, others white). Day 1 title in Fraunces 18 "Exploring Asakusa & Shibuya"; stop rows (50 tall: numbered circle, name 15/500, category · cost muted, time right) replace skeleton rows one by one.
- Floating bottom bar (frosted pill): "Day 1 estimate" + Fraunces 18 amount ("—" → "AED 180–300…" → "AED 430–750"); "Planning…" becomes the tomato "Save trip".

### 4.7 Needs your input / Failed (on the Reading screen)
- **Needs your input** (Seer couldn't watch the video): reveal headline Caveat "help me out?" + "I couldn't watch this one. Tell me what it is and I'll file it." Below: a 52 px white input ("What is it? e.g. Garlicky green beans") and a row of choice chips (Recipe · Place · Trip · Course · Resource · Inspiration · Save). Ink pill "Save it", disabled until there is a title. The print is chosen from the typed title.
- **Failed:** headline "something went sideways." + the reason; ink "Try again" next to an outlined "Cancel".

### 4.8 Recipe detail (saved recipe)
The finished state of 4.5, reopened from the scrapbook. Order: riso header + title + chips → "Ingredients" with servings − / + → "Live UAE prices" tag + Refresh ("Checking UAE stores…" while loading, "est." when offline) → search field "Find an ingredient or search UAE apps" → ingredient rows (check circle, name + quantity, store · product, price right, underlined "Shop · N" that opens the per-store prices) → **the same see-through grocery bag as 4.5**: ticked ingredients drop in with the spring; empty state Caveat "tick an item to drop it in" → under the bag, centred: caption "Your shopping bag", Fraunces 32 total, "2/4 in the bag · AED 32.34 left to buy" → tomato "Add all to shopping list" (ticks everything, fills the bag, becomes "✓ Added to your list") → "Steps" as numbered rows you can tick ("Tap a step to tick it off.").

### 4.9 Onboarding
First launch, after the splash. Welcome + four steps (Save · Read · Sort · Use) built from the kit's motion. Full script, voice and motion table: `ONBOARDING.md`.

### 4.10 Other screens in the kit style
All use the header (44 px back circle, Fraunces title), white radius-20 cards with hairline, check circles and riso prints.
- **Resource (books / podcasts):** riso header (books or mic), a "Reading list" / "Podcast" tag, one white card listing each item with its print, check circle and an open-link button; "Key takeaways" bullets; "What people are saying".
- **Inspiration / Other:** the quote as a taped sticky note, "Key frames", "Key takeaways", #tags, "From the comments".
- **Place:** rating + open status, address, action pills (Google Maps, Call, Website, Reel), deals, "Must-Try & Menu" (always shown: menu dishes with "+ Must-Try" plus an "Add a must-try dish or item…" field), hours and the top review.
- **Must-try dishes:** grouped by place (print + name), check circles, × remove, "1/2 tried" tag. Empty: "No must-try dishes yet."
- **Plan a day:** "Pick places" cards with prints and check circles → numbered "Your day" route → tomato "Save day plan". Empty: "Save 2 places first."
- **Analyze (old Add flow):** same eye, checklist and states as 4.4 / 4.7 ("Just a few seconds…", "Couldn't read that one", "Help me out?").

### 4.11 Entry and exit
Every screen except the tabs has the back circle. Back returns to the previous screen; if the screen was opened directly, it goes to Home. Profile links to Must-try dishes, Plan a day and "Replay the intro".

## 5. Motion
Button press scale .97 (150 ms) · save card drops into folder with soft spring (250 ms) · eye-e reading loop 2.4 s while processing (pupil reads two lines left→right, snaps back, quick blink) · ready = wink + "got it!" stroke draw (600 ms) · ingredient check = thin strike line draws (200 ms) · reading screen: cards sway 3.6 s, stickers float 2.9–4.2 s, sparkles twinkle 1.8–2.3 s · fill-in beats 700–750 ms with spring easing cubic-bezier(.34,1.56,.64,1) · skeleton shimmer 1.4 s. Respect `prefers-reduced-motion`.

## 6. Don'ts
- No cream/paper backgrounds, no grain, no heavy shadows, no thick outlines.
- No smooth vector clip-art, 3D renders or AI imagery. Illustrations are riso prints or collage pieces. No emoji icons.
- Don't use tomato for anything except saving.
- Frosted glass only on folder fronts, the nav, map captions and the grocery bag. The shopping bag is always the carrier-bag drawing, never a frosted card.
- Don't repeat "Seer is reading" — once per screen at most.
- Don't promise inputs the app can't read (screenshots, YouTube, websites) until they work.
- No stock or AI imagery — real saved thumbnails replace line art when available, shown inside the same 20 px radius wells.
