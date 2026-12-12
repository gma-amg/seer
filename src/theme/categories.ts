import type { RisoArt } from '@/components/ui/riso/art';
import { ReelCategory, ReelItem } from '@/types/reel';

export type CollagePiece = 'sticky' | 'ticket' | 'stamp' | 'chips';

interface CollectionMeta {
  /** Folder name shown under the frosted folder. */
  title: string;
  /** Short name used inside the folder tag. */
  tag: string;
  /** Singular label for a single save ("Recipe", "Place"…). */
  singular: string;
  /** Riso print used for this collection (folder print, save cards, detail hero). */
  art: RisoArt;
  /** Number pill on the folder print. */
  printNum: string;
  /** Collage object peeking out next to the print. */
  piece: CollagePiece;
  emptyTitle: string;
}

export const COLLECTION_ORDER: ReelCategory[] = [
  'recipe',
  'place',
  'itinerary',
  'course',
  'resource',
  'inspiration',
  'other',
];

export const COLLECTION_META: Record<ReelCategory, CollectionMeta> = {
  recipe: {
    title: 'Food & recipes',
    tag: 'Recipes',
    singular: 'Recipe',
    art: 'pasta',
    printNum: '01',
    piece: 'sticky',
    emptyTitle: 'Not in your scrapbook yet.',
  },
  place: {
    title: 'Places to go',
    tag: 'Places',
    singular: 'Place',
    art: 'coffee',
    printNum: '02',
    piece: 'ticket',
    emptyTitle: 'Your next adventure starts with a pin.',
  },
  itinerary: {
    title: 'Trips',
    tag: 'Trip',
    singular: 'Trip',
    art: 'torii',
    printNum: '03',
    piece: 'stamp',
    emptyTitle: 'Your next adventure starts with a pin.',
  },
  course: {
    title: 'Courses & skills',
    tag: 'Courses',
    singular: 'Course',
    art: 'plant',
    printNum: '04',
    piece: 'chips',
    emptyTitle: 'Not in your scrapbook yet.',
  },
  resource: {
    title: 'Resources',
    tag: 'Resources',
    singular: 'Resource',
    art: 'plant',
    printNum: '05',
    piece: 'sticky',
    emptyTitle: 'Save books, podcasts, YouTube & Substack.',
  },
  inspiration: {
    title: 'Inspiration',
    tag: 'Inspo',
    singular: 'Inspiration',
    art: 'torii',
    printNum: '06',
    piece: 'stamp',
    emptyTitle: 'Quotes, mindset & fitness reels land here.',
  },
  other: {
    title: 'Other saves',
    tag: 'Other',
    singular: 'Save',
    art: 'coffee',
    printNum: '07',
    piece: 'chips',
    emptyTitle: 'General reels that do not fit another folder.',
  },
};

const PLACE_KIND_LABEL = { restaurant: 'Food', hotel: 'Stay', attraction: 'Spot' } as const;

/** Uppercase tag on save cards, e.g. "RECIPE · 20 MIN" or "FOOD · AL QUOZ". */
export function saveTagLabel(reel: ReelItem): string {
  const d = reel.details;
  switch (d.kind) {
    case 'recipe':
      return `Recipe · ${d.prepMinutes} min`;
    case 'place':
      return `${PLACE_KIND_LABEL[d.placeKind]} · ${d.area}`;
    case 'itinerary':
      return `Trip · ${d.daysCount} ${d.daysCount === 1 ? 'day' : 'days'}`;
    case 'course':
      return `Course · ${d.courses.length} picks`;
    case 'resource':
      return `${d.mediaType.toUpperCase()} · ${d.resources.length} ${d.resources.length === 1 ? 'item' : 'items'}`;
    case 'inspiration':
      return `Inspiration · ${d.theme || 'Mindset'}`;
    case 'other':
      return `Other · ${d.tags[0] || 'General'}`;
  }
}
