import type { RisoArt } from '@/components/ui/riso/art';
import type { ReelCategory, ReelItem, ResourceMediaType } from '@/types/reel';

type Rule = [RegExp, RisoArt];

const FOOD: Rule[] = [
  [/sushi|maki|sashimi|nigiri|onigiri|poke bowl/i, 'sushi'],
  [/pizza|calzone|flatbread|manakish|man'?oushe/i, 'pizza'],
  [/taco|burrito|quesadilla|nacho|enchilada|fajita|mexican/i, 'taco'],
  [/salmon|shrimp|prawn|seafood|fish\b|fish |cod\b|tuna|sea ?bass|lobster|crab|mussel|calamari|scallop/i, 'seafood'],
  [/soup|stew|broth|chowder|bisque|lentil soup|harira|minestrone|gazpacho/i, 'soup'],
  [/pancake|waffle|french toast|crepe|crêpe/i, 'pancakes'],
  [/\beggs?\b|omelet|omelette|shakshuka|frittata|benedict|scrambled|breakfast/i, 'egg'],
  [/smoothie|juice|lemonade|mocktail|cocktail|milkshake|shake\b|drink|iced tea|boba|bubble tea|spritz/i, 'drink'],
  [/coffee|latte|espresso|matcha|cappuccino|caf[eé]\b|brunch/i, 'coffee'],
  [/cookie|biscuit|biscotti/i, 'cookie'],
  [/sourdough|focaccia|\bbread\b|baguette|loaf|brioche|bun\b|buns\b|pita|naan|bagel/i, 'bread'],
  [/cake|brownie|dessert|muffin|cupcake|pie\b|tart\b|chocolate|pastry|croissant|donut|baking|cheesecake|tiramisu|kunafa|baklava/i, 'cake'],
  [/burger|sandwich|wrap\b|toast|shawarma|hot ?dog|panini|sub\b/i, 'burger'],
  [/salad|slaw|tabbouleh|fattoush|caesar|grain bowl|buddha bowl/i, 'salad'],
  [/ramen|noodle|udon|pho\b|rice|curry|biryani|dal\b|daal|bowl|congee|risotto|stir[- ]?fry|fried rice|chili\b/i, 'bowl'],
  [/pasta|spaghetti|penne|rigatoni|lasagn|linguine|fettuccine|tagliatelle|orzo|gnocchi|carbonara|bolognese|mac (and|&|n) cheese/i, 'pasta'],
  [/green ?beans?|haricot|broccoli|asparagus|spinach|kale|zucchini|courgette|veg(gie|etable)s?|greens|okra|peas\b|edamame|sprouts/i, 'greens'],
];

const TRAVEL: Rule[] = [
  [/japan|tokyo|kyoto|osaka|nara|hokkaido|fuji/i, 'torii'],
  [/beach|island|bali|maldives|phuket|thailand|zanzibar|seychelles|mauritius|coast|lagoon|resort/i, 'palm'],
  [/dubai|abu dhabi|uae|emirates|sharjah|doha|riyadh|skyline|new york|nyc|city break|singapore|hong kong/i, 'skyline'],
];

const LEARN: Rule[] = [
  [/podcast|episode|\bep\.? ?\d|spotify|apple podcasts|listen(ing)? to|interview with|pod\b/i, 'mic'],
  [/books?\b|novel|reading list|book ?recs?|booktok|bookstagram|must[- ]reads?|reads? of|author|paperback|kindle|audiobook|memoir|fiction/i, 'books'],
  [/garden|plant|yoga|wellness|mindful|meditat|habit|skincare|self[- ]care/i, 'plant'],
  [/code|coding|python|javascript|ai\b|design|figma|excel|data|course|tutorial|udemy|coursera|bootcamp|learn/i, 'laptop'],
];

const PLACE: Rule[] = [
  [/hotel|resort|staycation|stay\b|airbnb|villa|suite/i, 'bed'],
  [/coffee|caf[eé]|latte|matcha|brunch/i, 'coffee'],
  [/bakery|boulangerie/i, 'bread'],
];

export const RESOURCE_ART: Record<ResourceMediaType, RisoArt> = {
  podcast: 'mic',
  book: 'books',
  youtube: 'laptop',
  substack: 'laptop',
  article: 'laptop',
};

const DEFAULTS: Record<ReelCategory, RisoArt> = {
  recipe: 'pot',
  place: 'plate',
  itinerary: 'suitcase',
  course: 'laptop',
  resource: 'books',
  inspiration: 'plant',
  other: 'plant',
};

function rulesFor(category: ReelCategory): Rule[] {
  switch (category) {
    case 'recipe':
      return FOOD;
    case 'itinerary':
      return TRAVEL;
    case 'course':
    case 'resource':
      return LEARN;
    case 'inspiration':
    case 'other':
      return [...LEARN, ...FOOD, ...TRAVEL];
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
  if (d.kind === 'resource') parts.push(d.topic, ...d.resources.map((r) => r.title), ...d.tags);
  return parts.filter(Boolean).join(' ');
}

export function artForReel(reel: ReelItem): RisoArt {
  const d = reel.details;
  const title = d.kind === 'itinerary' ? `${reel.title} ${d.destination}` : reel.title;
  if (d.kind === 'resource') {
    const byType = RESOURCE_ART[d.mediaType];
    return d.mediaType === 'podcast' || d.mediaType === 'book' ? byType : match(LEARN, title) ?? byType;
  }
  return artForText(title, reel.category, corpus(reel));
}

/** Podcasts and book lists live in the course collection but read differently. */
export function courseKind(reel: ReelItem): { label: string; items: string; empty: string } | null {
  if (reel.details.kind !== 'course') return null;
  const art = artForReel(reel);
  if (art === 'mic') return { label: 'Podcast', items: 'Episodes', empty: 'No episode links were found yet. Check the original caption.' };
  if (art === 'books') return { label: 'Reading list', items: 'Books', empty: 'No book titles were found yet. Check the original caption.' };
  return null;
}
