# Seer onboarding — content, voice and motion

Positioning: **Seer. A _new_ way to consume your content.**
People save reels, TikToks and links to "watch later" and never do. Seer reads them for you and turns them into things you can cook, book, visit and learn.

Screen layouts were inspired by onboarding patterns on [Mobbin](https://mobbin.com) (DICE, Orb Social) and the Popcorn identity system, rebuilt in Seer's riso + collage kit.

## Voice

Seer sounds like a friend with a great memory who's slightly smug about it.

| Do | Don't |
| --- | --- |
| Short sentences. One idea per line. | Feature lists, run-ons |
| "you" and plain verbs: save, read, cook, book, go | "leverage", "AI-powered", "extract", "algorithm" |
| Concrete examples: tomato pasta, Kulture House, Kyoto | Generic "content", "items", "assets" (except in the tagline) |
| Light confidence: "so you don't have to" | Hype, exclamation marks in body copy |
| Lowercase Caveat notes, one per screen: "got it!" | More than one hand note per screen |

Headlines are Fraunces, at most 6–7 words. Body is DM Sans, one or two lines, muted. Eyebrows are numbered `01 · SAVE` in tomato caps.

## Script

**Welcome**
- Note: "hi, i'm seer."
- Ticker: WATCH LESS · KEEP MORE · COOK IT · BOOK IT · GO THERE · LEARN IT
- Title: "Seer. A *new* way to consume your content."
- Body: "Stop saving things just to forget them. Seer reads every reel and link you keep and turns it into something you'll use."
- Buttons: **Get started** (primary) · **Browse first** (secondary, skips to Home)
- Footer: "No account needed to look around. Your saves stay yours."

**01 · Save** — "Save it once." / "Paste an Instagram reel or a TikTok. No folders to pick, no tags to type." / note: "that's the whole job."

**02 · Read** — "Seer watches, so you don't have to." / "It reads the caption, listens to the video and keeps the bit you saved it for." / checks: Watching the video · Finding the recipe · Pricing ingredients / note: "got it!"

**03 · Sort** — "It files itself." / "Recipes, places, trips and ideas land in their own folders, with prices, pins and steps pulled out." / sticky: "add burrata!!"

**04 · Use** — "Then actually use it." / "Cook it tonight, book it this weekend, find it in two taps." / chips: Cook tonight · 20 min, Book · Kulture House, Day 2 · Kyoto / note: "your saves, seen." / CTA: **Open my scrapbook**

Every step has **Back** and **Skip**.

## Motion (from the kit)

| Element | Motion |
| --- | --- |
| Riso prints, collage pieces | Drop into place with the soft spring (`tokens.motion.drop`), staggered 120 ms, settling from an extra ±8–12° |
| Welcome prints | Slow paper float, 6 px over 3.6 s, offset per print |
| Logo | Eyes glance (7 s loop) |
| Ticker tape | Tomato tape at −2°, scrolls at 40 px/s |
| 01 Save | Link types into the save bar, + turns into a sage check, a NEW print drops in |
| 02 Read | 88 px eye-e on the 2.4 s reading scan; checks tick every 700 ms; then wink + "got it!" |
| 03 Sort | Four numbered prints drop, then sticky / ticket / stamp / chips |
| 04 Use | Papercut map drops, action chips follow |
| Buttons | Press scale .97 (150 ms) |

With reduced motion on, everything renders in its final state and the eyes stay still.

## Behaviour

- Shown on first launch, after the splash. Finishing, skipping or "Browse first" marks it done (`src/utils/onboarding.ts`; localStorage on web, per launch on native until a storage package is added).
- Profile → "Replay the intro" shows it again.
