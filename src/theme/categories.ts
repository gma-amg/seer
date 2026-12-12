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

export const COLLECTION_ORDER: ReelCategory[] = ['recipe', 'place', 'itinerary', 'course'];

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
    title: 'Courses & ideas',
    tag: 'Ideas',
    singular: 'Course',
    art: 'plant',
    printNum: '04',
    piece: 'chips',
    emptyTitle: 'Not in your scrapbook yet.',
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
  }
}
