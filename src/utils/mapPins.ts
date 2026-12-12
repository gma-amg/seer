import { ReelCategory, ReelItem } from '@/types/reel';

export interface MapPin {
  id: string;
  reelId: string;
  title: string;
  subtitle: string;
  category: Extract<ReelCategory, 'place' | 'itinerary'>;
  kindLabel: string;
  priceLabel: string;
  latitude: number;
  longitude: number;
}

export function extractMapPins(reels: ReelItem[]): MapPin[] {
  const pins: MapPin[] = [];

  for (const reel of reels) {
    if (reel.details.kind === 'place') {
      const p = reel.details;
      if (p.latitude == null || p.longitude == null) continue;
      const kindLabel =
        p.placeKind === 'restaurant'
          ? 'Restaurant'
          : p.placeKind === 'hotel'
            ? 'Hotel'
            : 'Place';
      const priceLabel = p.averageSpendAed
        ? `~AED ${p.averageSpendAed}/person`
        : p.nightlyRateAed
          ? `from AED ${p.nightlyRateAed}/night`
          : p.city;

      pins.push({
        id: `pin-${reel.id}`,
        reelId: reel.id,
        title: p.placeName,
        subtitle: `${p.area}, ${p.city}`,
        category: 'place',
        kindLabel,
        priceLabel,
        latitude: p.latitude,
        longitude: p.longitude,
      });
    } else if (reel.details.kind === 'itinerary') {
      for (const stop of reel.details.stops) {
        if (stop.latitude == null || stop.longitude == null) continue;
        pins.push({
          id: `pin-${reel.id}-${stop.id}`,
          reelId: reel.id,
          title: stop.title,
          subtitle: `${stop.area} · ${stop.timeSlot}`,
          category: 'itinerary',
          kindLabel: `Day ${stop.day} Stop`,
          priceLabel:
            stop.estimatedAed > 0 ? `~AED ${stop.estimatedAed}` : 'Free',
          latitude: stop.latitude,
          longitude: stop.longitude,
        });
      }
    }
  }

  return pins;
}
