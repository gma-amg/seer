# Changelog

## 2.2.0 — matches the shipped app

**Copy**
- Save bar helper is now "Works with Instagram reels and TikToks". Dropped "upload a screenshot", YouTube and websites (the reader doesn't support them yet).
- Onboarding 01 · Save: "Paste an Instagram reel or a TikTok." (was "…or any link").
- "Seer is reading" said once per screen at most:
  - Reading headline: "Just a few seconds…" (was "Reading your save…" + "Usually about 10 seconds").
  - Paste sheet: "Ready to save", "Watches the video, listens to the audio and reads the caption…", "Sorted for you".
  - Processing card title while reading: "New Instagram save" / "New TikTok save".
- Reveal headlines for every type (place, podcast, reading list, inspiration, saved it!) and the Needs your input / Failed copy.
- Analyze steps: "Watching the reel", "Working out what it is", "Adding the useful bits".

**Illustration**
- Riso set grows from 4 to 28 prints (all in `art/`, tile colours in `tokens.riso.tiles`), including green beans, mic (podcasts), books (reading lists), skyline, salad, soup, pizza, sushi, taco, pancakes, egg, bread, drink, cookie, seafood.
- New rule: the print is picked from the save's content, not just its collection.
- 17 ingredient drawings for the grocery bag.

**Components**
- Outlined secondary button (white, 1.5 px border, soft shadow, icon + label) so Cancel / Keep browsing read as buttons.
- Choice chips, back circle, check circle.
- Processing card statuses: READING… / READY / NEEDS YOU / COULDN'T READ.

**Screens**
- 4.7 Needs your input and Failed are designed.
- 4.8 Saved recipe detail: live UAE prices, search, Shop · N store links, and the real see-through grocery bag (ticked items drop in) instead of a frosted summary card.
- New: 4.9 Onboarding (`ONBOARDING.md`), 4.10 Resource, Inspiration/Other, Place, Must-try dishes, Plan a day and Analyze in the kit style, 4.11 entry/exit rules (back circle everywhere).

Layouts for onboarding were inspired by patterns on Mobbin (DICE, Orb Social) and the Popcorn identity.

## 2.1.0
Soft white + riso prints, moving logo, save / reading / fill-in references.
