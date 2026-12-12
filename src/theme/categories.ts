import { LineArtName } from '@/components/ui/LineArt';
import { tokens } from '@/theme/tokens';
import { ReelCategory } from '@/types/reel';

interface CollectionMeta {
  /** Folder name shown under the frosted folder. */
  title: string;
  /** Short name used inside the folder tag. */
  tag: string;
  /** Singular label for a single save ("Recipe", "Place"…). */
  singular: string;
  /** Two line drawings peeking out of the folder. */
  thumbs: [
    { art: LineArtName; color: string },
    { art: LineArtName; color: string },
  ];
  /** Main drawing used in save-card wells and detail headers. */
  art: LineArtName;
  emptyTitle: string;
}

export const COLLECTION_ORDER: ReelCategory[] = ['recipe', 'place', 'itinerary', 'course'];

export const COLLECTION_META: Record<ReelCategory, CollectionMeta> = {
  recipe: {
    title: 'Food & recipes',
    tag: 'Recipes',
    singular: 'Recipe',
    thumbs: [
      { art: 'bowl', color: tokens.colors.tomato },
      { art: 'plate', color: tokens.colors.tomato },
    ],
    art: 'bowl',
    emptyTitle: 'Not in your scrapbook yet.',
  },
  place: {
    title: 'Places to go',
    tag: 'Places',
    singular: 'Place',
    thumbs: [
      { art: 'cup', color: tokens.colors.cobalt },
      { art: 'house', color: tokens.colors.cobalt },
    ],
    art: 'cup',
    emptyTitle: 'Your next adventure starts with a pin.',
  },
  itinerary: {
    title: 'Trips',
    tag: 'Trip',
    singular: 'Trip',
    thumbs: [
      { art: 'torii', color: tokens.colors.tomato },
      { art: 'plane', color: tokens.colors.ink },
    ],
    art: 'torii',
    emptyTitle: 'Your next adventure starts with a pin.',
  },
  course: {
    title: 'Courses & skills',
    tag: 'Ideas',
    singular: 'Course',
    thumbs: [
      { art: 'plant', color: tokens.colors.sage },
      { art: 'book', color: tokens.colors.ink },
    ],
    art: 'book',
    emptyTitle: 'Not in your scrapbook yet.',
  },
};

/** Line art drawn in each save-card well, keeping one colour per drawing. */
export function wellArt(category: ReelCategory): { art: LineArtName; color: string } {
  const meta = COLLECTION_META[category];
  if (category === 'course') return { art: 'book', color: tokens.colors.ink };
  return { art: meta.art, color: tokens.colors.category[category].accent };
}
