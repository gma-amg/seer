import { ReelCategory, ReelItem } from '@/types/reel';

export interface MapPin {
  id: string;
  reelId: string;
  title: string;
  subtitle: string;
  summary: string;
  creatorHandle: string;
  category: Extract<ReelCategory, 'place' | 'itinerary'>;
  kindLabel: string;
  priceLabel: string;
  latitude: number;
  longitude: number;
  thumbnailUrl?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  openNow?: boolean | null;
  amenities?: string[];
  promoSummary?: string | null;
  googleMapsUrl?: string | null;
}

export function extractMapPins(reels: ReelItem[]): MapPin[] {
  const pins: MapPin[] = [];

  for (const reel of reels) {
    if (reel.details.kind === 'place') {
      const p = reel.details;
      if (p.latitude == null || p.longitude == null) continue;
      const gp = reel.orianeData?.googlePlace;
      const kindLabel =
        gp?.primaryType ||
        (p.placeKind === 'restaurant'
          ? 'Restaurant'
          : p.placeKind === 'hotel'
            ? 'Hotel'
            : 'Place');
      const priceLabel = p.averageSpendAed
        ? `~AED ${p.averageSpendAed}/person`
        : p.nightlyRateAed
          ? `from AED ${p.nightlyRateAed}/night`
          : gp?.priceLevel || p.city;

      pins.push({
        id: `pin-${reel.id}`,
        reelId: reel.id,
        title: p.placeName,
        subtitle: gp?.formattedAddress || `${p.area}, ${p.city}`,
        summary: reel.summary,
        creatorHandle: reel.creatorHandle,
        category: 'place',
        kindLabel,
        priceLabel,
        latitude: p.latitude,
        longitude: p.longitude,
        thumbnailUrl:
          gp?.photos?.[0] ?? reel.orianeData?.thumbnailMediaUrl ?? null,
        rating: gp?.rating ?? null,
        reviewCount: gp?.userRatingCount ?? null,
        openNow: gp?.openNow ?? null,
        amenities: gp?.amenities ?? [],
        promoSummary: reel.orianeData?.extracted?.promos?.[0]?.summary ?? null,
        googleMapsUrl: gp?.googleMapsUrl || p.googleMapsUrl,
      });
    } else if (reel.details.kind === 'itinerary') {
      for (const stop of reel.details.stops) {
        if (stop.latitude == null || stop.longitude == null) continue;
        pins.push({
          id: `pin-${reel.id}-${stop.id}`,
          reelId: reel.id,
          title: stop.title,
          subtitle: `${stop.area} · ${stop.timeSlot}`,
          summary: stop.note,
          creatorHandle: reel.creatorHandle,
          category: 'itinerary',
          kindLabel: `Day ${stop.day} Stop`,
          priceLabel:
            stop.estimatedAed > 0 ? `~AED ${stop.estimatedAed}` : 'Free',
          latitude: stop.latitude,
          longitude: stop.longitude,
          thumbnailUrl: reel.orianeData?.thumbnailMediaUrl ?? null,
          googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${stop.latitude},${stop.longitude}`,
        });
      }
    }
  }

  return pins;
}
