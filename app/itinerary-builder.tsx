import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle, kit } from '@/components/details/Kit';
import { StateView } from '@/components/StateView';
import { PressScale, PrimaryButton } from '@/components/ui/Buttons';
import { RisoTile } from '@/components/ui/Riso';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { useReelsStore } from '@/context/ReelsContext';
import { useSaveFlow } from '@/context/SaveFlowContext';
import { tokens } from '@/theme/tokens';
import { ItineraryStop, PlaceDetails, ReelItem } from '@/types/reel';
import { artForReel } from '@/utils/saveArt';

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function orderPlacesNearestNeighbor(
  places: (ReelItem & { details: PlaceDetails })[],
): (ReelItem & { details: PlaceDetails })[] {
  if (places.length <= 2) return places;
  // Prefer starting with a breakfast/coffee spot if one is selected
  const startIdx = places.findIndex((p) => {
    const am = (p.orianeData?.googlePlace?.amenities ?? []).map((a) =>
      a.toLowerCase(),
    );
    return am.includes('breakfast') || am.includes('coffee');
  });
  const remaining = [...places];
  const ordered = [remaining.splice(startIdx >= 0 ? startIdx : 0, 1)[0]];

  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1].details;
    if (last.latitude == null || last.longitude == null) {
      ordered.push(remaining.shift()!);
      continue;
    }
    let bestIdx = 0;
    let bestDist = Infinity;
    remaining.forEach((candidate, idx) => {
      const c = candidate.details;
      if (c.latitude == null || c.longitude == null) return;
      const d = haversineKm(
        { lat: last.latitude!, lng: last.longitude! },
        { lat: c.latitude, lng: c.longitude },
      );
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }
  return ordered;
}

const TIME_SLOTS = [
  '10:00 AM',
  '1:00 PM',
  '4:00 PM',
  '7:30 PM',
  '9:30 PM',
];

export default function AutoItineraryBuilderScreen() {
  const router = useRouter();
  const { openSave } = useSaveFlow();
  const { reels, addReel } = useReelsStore();

  const savedPlaces = useMemo(
    () =>
      reels.filter(
        (r): r is ReelItem & { details: PlaceDetails } =>
          r.details.kind === 'place',
      ),
    [reels],
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    savedPlaces.slice(0, 2).map((p) => p.id),
  );

  const togglePlace = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const selectedPlaces = useMemo(
    () => savedPlaces.filter((p) => selectedIds.includes(p.id)),
    [savedPlaces, selectedIds],
  );

  const orderedPreview = useMemo(
    () => orderPlacesNearestNeighbor(selectedPlaces),
    [selectedPlaces],
  );

  const handleBuildItinerary = () => {
    if (orderedPreview.length < 2) return;
    const city = orderedPreview[0].details.city || 'Dubai';
    const stops: ItineraryStop[] = orderedPreview.map((p, idx) => {
      const gp = p.orianeData?.googlePlace;
      const openHint =
        gp?.openNow === true
          ? 'Open now'
          : gp?.weekdayHours?.[0]
            ? gp.weekdayHours[0]
            : p.summary;
      return {
        id: `auto-stop-${idx}-${Date.now()}`,
        day: 1,
        timeSlot: TIME_SLOTS[idx] ?? `Stop ${idx + 1}`,
        title: p.details.placeName,
        area: p.details.area,
        note: openHint,
        estimatedAed: p.details.averageSpendAed ?? p.details.nightlyRateAed ?? 0,
        latitude: gp?.latitude ?? p.details.latitude,
        longitude: gp?.longitude ?? p.details.longitude,
      };
    });
    const totalAed = stops.reduce((sum, s) => sum + s.estimatedAed, 0);
    const id = `reel-auto-itin-${Date.now()}`;
    const newItinerary: ReelItem = {
      id,
      title: `${city} Day Plan (${stops.length} Saved Spots)`,
      summary: `Auto-ordered route across ${orderedPreview
        .map((p) => p.details.placeName)
        .join(' → ')} by GPS proximity.`,
      category: 'itinerary',
      platform: 'instagram',
      creatorHandle: '@seer-builder',
      sourceUrl: orderedPreview[0].sourceUrl,
      isDemoSeed: true,
      savedAt: new Date().toISOString(),
      orianeIndexed: true,
      highlightMeta: `1 day · ${stops.length} stops${
        totalAed > 0 ? ` · ~AED ${totalAed}` : ''
      }`,
      details: {
        kind: 'itinerary',
        destination: city,
        daysCount: 1,
        estimatedBudgetAed: totalAed,
        stops,
      },
    };
    addReel(newItinerary);
    router.replace(`/reel/${id}?fresh=1`);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <ScreenHeader
          showBack
          eyebrow="Auto-itinerary"
          title="Plan a day"
          caption="Pick 2 or more saved places. Seer orders them by distance, with breakfast and coffee spots first."
        />

        {savedPlaces.length < 2 ? (
          <StateView
            variant="empty"
            title="Save 2 places first."
            description="Save a couple of restaurant, café or hotel reels and Seer will build the route."
            actionLabel="Save a link"
            onAction={() => openSave()}
          />
        ) : (
          <>
            <View style={kit.section}>
              <View style={styles.headRow}>
                <SectionHeader title="Pick places" style={styles.headTitle} />
                <Tag label={`${selectedIds.length} picked`} size="md" />
              </View>
              <View style={styles.places}>
                {savedPlaces.map((place) => {
                  const checked = selectedIds.includes(place.id);
                  const gp = place.orianeData?.googlePlace;
                  return (
                    <PressScale
                      key={place.id}
                      style={[styles.placeRow, checked && styles.placeRowOn]}
                      onPress={() => togglePlace(place.id)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                      accessibilityLabel={place.details.placeName}
                    >
                      <RisoTile art={artForReel(place)} width={48} height={48} style={styles.placeArt} />
                      <View style={kit.flex}>
                        <Text style={styles.placeName} numberOfLines={1}>
                          {place.details.placeName}
                        </Text>
                        <Text style={kit.caption} numberOfLines={1}>
                          {[place.details.area, place.details.city].filter(Boolean).join(', ')}
                          {gp?.rating ? ` · ★ ${gp.rating.toFixed(1)}` : ''}
                          {gp?.openNow === true ? ' · Open now' : ''}
                        </Text>
                      </View>
                      <CheckCircle done={checked} />
                    </PressScale>
                  );
                })}
              </View>
            </View>

            <View style={kit.section}>
              <SectionHeader title="Your day" />
              {orderedPreview.length >= 2 ? (
                <>
                  <View style={kit.card}>
                    {orderedPreview.map((p, idx) => (
                      <View key={p.id} style={[styles.stopRow, idx > 0 && kit.hairlineTop]}>
                        <View style={styles.stopRail}>
                          <View style={styles.stopDot}>
                            <Text style={styles.stopDotText}>{idx + 1}</Text>
                          </View>
                        </View>
                        <View style={kit.flex}>
                          <Text style={styles.stopTime}>{TIME_SLOTS[idx] ?? `Stop ${idx + 1}`}</Text>
                          <Text style={styles.placeName}>{p.details.placeName}</Text>
                          {p.details.area ? <Text style={kit.caption}>{p.details.area}</Text> : null}
                        </View>
                      </View>
                    ))}
                  </View>
                  <PrimaryButton
                    label="Save day plan"
                    icon="check"
                    onPress={handleBuildItinerary}
                    style={styles.cta}
                  />
                </>
              ) : (
                <Text style={kit.helper}>Pick at least 2 places to see the route.</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 140 },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  headTitle: { marginBottom: 0 },
  places: { gap: 10 },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    paddingRight: 14,
    borderRadius: tokens.radius.card,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
  },
  placeRowOn: { borderColor: tokens.colors.ink, boxShadow: tokens.shadow.thumb },
  placeArt: { borderRadius: tokens.radius.thumb, overflow: 'hidden' },
  placeName: { ...tokens.typography.cardTitle, fontSize: 15, lineHeight: 20, color: tokens.colors.ink },
  stopRow: { flexDirection: 'row', gap: 14, paddingVertical: 12 },
  stopRail: { width: 28, alignItems: 'center' },
  stopDot: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: tokens.colors.tomato,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopDotText: { fontFamily: tokens.fonts.uiBold, fontSize: 13, color: tokens.colors.white },
  stopTime: { ...tokens.typography.micro, color: tokens.colors.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  cta: { marginTop: 16 },
});
