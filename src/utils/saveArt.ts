import type { RisoArt } from '@/components/ui/riso/art';
import type { ReelCategory, ReelItem } from '@/types/reel';

type Rule = [RegExp, RisoArt];

const FOOD: Rule[] = [
  [/green ?beans?|haricot|broccoli|asparagus|spinach|kale|zucchini|courgette|veg(gie|etable)s?|salad|greens|okra|peas\b|edamame/i, 'greens'],
  [/cake|cookie|brownie|dessert|muffin|cupcake|pie\b|tart\b|chocolate|pastry|croissant|donut|baking|banana bread|cheesecake|tiramisu/i, 'cake'],
  [/burger|sandwich|wrap\b|taco|burrito|toast|bagel|shawarma|pizza|hot ?dog/i, 'burger'],
  [/ramen|noodle|udon|pho\b|rice|curry|biryani|soup|stew|dal\b|daal|bowl|poke|congee|risotto|chili\b/i, 'bowl'],
  [/pasta|spaghetti|penne|rigatoni|lasagn|linguine|fettuccine|tagliatelle|orzo|gnocchi|carbonara|bolognese|mac (and|&|n) cheese/i, 'pasta'],
  [/coffee|latte|espresso|matcha|cappuccino|caf[eé]\b|brunch/i, 'coffee'],
];

const TRAVEL: Rule[] = [
  [/japan|tokyo|kyoto|osaka|nara|hokkaido|fuji/i, 'torii'],
  [/beach|island|bali|maldives|phuket|thailand|zanzibar|seychelles|mauritius|coast|lagoon|resort/i, 'palm'],
  [/dubai|abu dhabi|uae|emirates|sharjah|doha|riyadh|skyline|new york|nyc|city break|singapore|hong kong/i, 'skyline'],
];

const LEARN: Rule[] = [
  [/books?\b|novel|reading list|book ?recs?|booktok|bookstagram|must[- ]reads?|reads? of|author|paperback|kindle|audiobook|memoir|fiction/i, 'books'],
  [/garden|plant|yoga|wellness|mindful|meditat|habit|skincare|self[- ]care/i, 'plant'],
  [/code|coding|python|javascript|ai\b|design|figma|excel|data|course|tutorial|udemy|coursera|bootcamp|learn/i, 'laptop'],
];

const PLACE: Rule[] = [
  [/hotel|resort|staycation|stay\b|airbnb|villa|suite/i, 'bed'],
  [/coffee|caf[eé]|latte|matcha|bakery|brunch/i, 'coffee'],
];

const DEFAULTS: Record<ReelCategory, RisoArt> = {
  recipe: 'pot',
  place: 'plate',
  itinerary: 'suitcase',
  course: 'laptop',
};

function rulesFor(category: ReelCategory): Rule[] {
  switch (category) {
    case 'recipe':
      return FOOD;
    case 'itinerary':
      return TRAVEL;
    case 'course':
      return LEARN;
    case 'place':
      return [...PLACE, ...FOOD, ...TRAVEL];
  }
}

const match = (rules: Rule[], text: string) => rules.find(([re]) => re.test(text))?.[1];

/** Picks the riso print that best fits what a save is about. The title wins over the rest of the text. */
export function artForText(title: string, category: ReelCategory, body = ''): RisoArt {
  const rules = rulesFor(category);
  return match(rules, title) ?? match(rules, body) ?? DEFAULTS[category];
}

/** Everything Seer knows about a save, as one searchable string. */
function corpus(reel: ReelItem): string {
  const d = reel.details;
  const o = reel.orianeData;
  const parts: (string | null | undefined)[] = [reel.summary, o?.caption, o?.locationName, o?.locationCity, o?.transcript?.slice(0, 400)];
  parts.push(...(o?.hashtags ?? []), ...(o?.visualTags ?? []));
  if (d.kind === 'recipe') parts.push(...d.ingredients.map((i) => i.name));
  if (d.kind === 'itinerary') parts.push(d.destination, ...d.stops.map((s) => s.area));
  if (d.kind === 'place') parts.push(d.placeName, d.area, d.city, d.placeKind === 'hotel' ? 'hotel' : '');
  if (d.kind === 'course') parts.push(d.topic, ...d.courses.map((c) => c.title), ...d.keyTakeaways);
  return parts.filter(Boolean).join(' ');
}

export function artForReel(reel: ReelItem): RisoArt {
  const d = reel.details;
  const title = d.kind === 'itinerary' ? `${reel.title} ${d.destination}` : reel.title;
  return artForText(title, reel.category, corpus(reel));
}
