export type ReelCategory =
  | 'recipe'
  | 'course'
  | 'resource'
  | 'place'
  | 'itinerary'
  | 'inspiration'
  | 'other';

export type ResourceMediaType =
  | 'book'
  | 'podcast'
  | 'youtube'
  | 'substack'
  | 'article';

export const RESOURCE_TYPE_LABELS: Record<ResourceMediaType, string> = {
  book: 'Book',
  podcast: 'Podcast',
  youtube: 'YouTube',
  substack: 'Substack',
  article: 'Article',
};

export type ReelPlatform = 'instagram' | 'tiktok';

export type PlaceKind = 'restaurant' | 'hotel' | 'attraction';

export interface LiveGroceryOffer {
  store: string;
  productTitle: string;
  priceAed: number;
  url: string;
}

export interface IngredientItem {
  name: string;
  quantity: string;
  estimatedAed: number;
  liveOffers?: LiveGroceryOffer[];
  deliveryLinks: {
    app: 'Talabat' | 'Noon Minutes' | 'Instashop' | 'Careem Quik';
    estimatedAed?: number;
    url: string;
  }[];
}

export interface RecipeDetails {
  kind: 'recipe';
  prepMinutes: number;
  servings: number;
  estimatedTotalAed: number;
  ingredients: IngredientItem[];
  steps: string[];
}

export interface CourseEntry {
  title: string;
  provider: string;
  audience: string;
  duration: string;
  costLabel: string;
  url: string;
}

export interface CourseDetails {
  kind: 'course';
  topic: string;
  courses: CourseEntry[];
  keyTakeaways: string[];
}

export interface PlaceDetails {
  kind: 'place';
  placeKind: PlaceKind;
  placeName: string;
  area: string;
  city: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl: string;
  // Restaurant-specific
  averageSpendAed?: number;
  menuHighlights?: { item: string; priceAed: number }[];
  // Hotel-specific
  nightlyRateAed?: number;
  bookingLinks?: {
    provider: 'Booking.com' | 'Agoda';
    priceAed: number;
    availabilityNote: string;
    url: string;
  }[];
}

export interface ItineraryStop {
  id: string;
  day: number;
  timeSlot: string;
  title: string;
  area: string;
  note: string;
  estimatedAed: number;
  latitude?: number;
  longitude?: number;
}

export interface ItineraryDetails {
  kind: 'itinerary';
  destination: string;
  daysCount: number;
  estimatedBudgetAed: number;
  stops: ItineraryStop[];
}

export interface InspirationDetails {
  kind: 'inspiration';
  quote?: string;
  theme: string;
  takeaways: string[];
  tags: string[];
}

export interface ResourceEntry {
  id: string;
  title: string;
  creator: string;
  mediaType: ResourceMediaType;
  note?: string;
  url: string;
}

export interface ResourceDetails {
  kind: 'resource';
  mediaType: ResourceMediaType;
  topic: string;
  resources: ResourceEntry[];
  keyTakeaways: string[];
  tags: string[];
}

export interface OtherDetails {
  kind: 'other';
  keyPoints: string[];
  tags: string[];
}

export type ReelDetails =
  | RecipeDetails
  | CourseDetails
  | ResourceDetails
  | PlaceDetails
  | ItineraryDetails
  | InspirationDetails
  | OtherDetails;

export interface MustTryDish {
  id: string;
  reelId: string;
  placeName: string;
  city: string;
  dishName: string;
  priceLabel: string;
  tried: boolean;
  addedAt: string;
}

export interface OrianeComment {
  text: string;
  author: string | null;
  likesCount: number | null;
}

export interface AIReelInsights {
  category: ReelCategory;
  title?: string;
  summary?: string;
  placeKind?: PlaceKind | null;
  placeQuery?: string | null;
  quote?: string | null;
  theme?: string | null;
  takeaways?: string[];
  ingredients?: { name: string; quantity: string; estimatedAed: number }[];
  steps?: string[];
  menuItems?: ExtractedMenuItem[];
  courses?: CourseEntry[];
  resourceType?: ResourceMediaType | null;
  resources?: {
    title: string;
    creator?: string;
    mediaType?: ResourceMediaType;
    note?: string;
    url?: string;
  }[];
  stops?: {
    day: number;
    timeSlot: string;
    title: string;
    area: string;
    note: string;
    estimatedAed: number;
  }[];
  commentHighlights?: string[];
}

export interface ExtractedPromo {
  summary: string;
  code?: string;
  validWindow?: string;
}

export interface ExtractedMenuItem {
  name: string;
  priceLabel: string;
}

export interface ExtractedInsights {
  promos: ExtractedPromo[];
  menuItems: ExtractedMenuItem[];
  openingHours: string[];
  transit?: string;
  exactAddress?: string;
  taggedBrands: string[];
}

export interface GooglePlaceData {
  placeId: string | null;
  name: string;
  formattedAddress: string | null;
  latitude?: number;
  longitude?: number;
  rating: number | null;
  userRatingCount: number | null;
  priceLevel: string | null;
  openNow: boolean | null;
  weekdayHours: string[];
  phoneNumber: string | null;
  websiteUrl: string | null;
  googleMapsUrl: string | null;
  primaryType: string | null;
  editorialSummary: string | null;
  photos?: string[];
  photoAttributions?: string[];
  amenities?: string[];
  reservable?: boolean;
  topReview: {
    author: string;
    rating: number | null;
    text: string;
  } | null;
}

export interface OrianeMetadata {
  orianeId: string | null;
  source: 'oriane_search' | 'oriane_acquire';
  platformId: string;
  platformType: string | null;
  profileDisplayName: string | null;
  profilePictureUrl: string | null;
  profileVerified: boolean;
  profileFollowersCount: number | null;
  durationSeconds: number | null;
  caption: string | null;
  thumbnailMediaUrl: string | null;
  publishedAt: string | null;
  viewsCount: number | null;
  likesCount: number | null;
  commentsCount: number | null;
  hashtags: string[];
  mentions: string[];
  transcript: string | null;
  onScreenText: string[];
  visualTags: string[];
  locationName: string | null;
  locationCity: string | null;
  locationCompleteAddress: string | null;
  popularComments?: OrianeComment[];
  frames?: string[];
  extracted: ExtractedInsights;
  aiInsights?: AIReelInsights | null;
  googlePlace?: GooglePlaceData | null;
}

export interface ReelItem {
  id: string;
  title: string;
  summary: string;
  category: ReelCategory;
  platform: ReelPlatform;
  creatorHandle: string;
  sourceUrl: string;
  /** True for pre-seeded wireframe demo items whose sourceUrl is a placeholder. */
  isDemoSeed?: boolean;
  savedAt: string;
  orianeIndexed: boolean;
  /** Short badge metric displayed on the Vault card (e.g. "AED 58 est.", "4 stops") */
  highlightMeta: string;
  orianeData?: OrianeMetadata;
  details: ReelDetails;
}

export const CATEGORY_LABELS: Record<ReelCategory, string> = {
  recipe: 'Recipe',
  course: 'Courses',
  resource: 'Resources',
  place: 'Place',
  itinerary: 'Itinerary',
  inspiration: 'Inspiration',
  other: 'Other',
};

export const CATEGORY_FILTER_OPTIONS: {
  key: 'all' | ReelCategory;
  label: string;
}[] = [
  { key: 'all', label: 'All' },
  { key: 'recipe', label: 'Recipes' },
  { key: 'course', label: 'Courses' },
  { key: 'resource', label: 'Resources' },
  { key: 'place', label: 'Places' },
  { key: 'itinerary', label: 'Itineraries' },
  { key: 'inspiration', label: 'Inspiration' },
  { key: 'other', label: 'Other' },
];
