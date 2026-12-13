import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useSaveFlow } from '@/context/SaveFlowContext';
import { Ionicons } from '@expo/vector-icons';
import { StateView } from '@/components/StateView';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import { ItineraryStop, PlaceDetails, ReelItem } from '@/types/reel';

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
    <SafeAreaView style={styles.scroll} edges={['top']}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      <ScreenHeader
        showBack
        eyebrow="Auto-itinerary"
        title="Plan a day"
        caption="Pick 2 or more saved places. Seer orders them by distance and breakfast, coffee and dinner cues into a day plan."
      />

      {savedPlaces.length < 2 ? (
        <StateView
          variant="empty"
          title="Save at least 2 places first"
          description="Add restaurant, cafe, or hotel reels to your Vault to auto-build a route."
          actionLabel="Add Reel"
          onAction={() => openSave()}
        />
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              1. Select Saved Places ({selectedIds.length} selected)
            </Text>
            {savedPlaces.map((place) => {
              const checked = selectedIds.includes(place.id);
              const gp = place.orianeData?.googlePlace;
              return (
                <Pressable
                  key={place.id}
                  style={[styles.placeRow, checked && styles.placeRowSelected]}
                  onPress={() => togglePlace(place.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                >
                  <Ionicons
                    name={checked ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={
                      checked ? tokens.colors.accent : tokens.colors.textMuted
                    }
                  />
                  <View style={styles.placeBody}>
                    <Text style={styles.placeName}>
                      {place.details.placeName}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {place.details.city}
                      {gp?.rating ? ` · ★ ${gp.rating.toFixed(1)}` : ''}
                      {gp?.openNow === true ? ' · Open now' : ''}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {orderedPreview.length >= 2 ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                2. Optimized Route Preview
              </Text>
              {orderedPreview.map((p, idx) => (
                <View key={p.id} style={styles.previewRow}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{idx + 1}</Text>
                  </View>
                  <View style={styles.placeBody}>
                    <Text style={styles.placeName}>
                      {TIME_SLOTS[idx] ?? `Stop ${idx + 1}`} ·{' '}
                      {p.details.placeName}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {p.details.area}
                    </Text>
                  </View>
                </View>
              ))}

              <Pressable
                style={styles.primaryBtn}
                onPress={handleBuildItinerary}
              >
                <Ionicons
                  name="trail-sign-outline"
                  size={16}
                  color={tokens.colors.textOnAccent}
                />
                <Text style={styles.primaryBtnText}>
                  Save Itinerary to Vault
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.meta}>
                Select at least 2 places to preview and build your day plan.
              </Text>
            </View>
          )}
        </>
      )}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: tokens.colors.bg,
  },
  container: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
    gap: tokens.spacing.md,
  },
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  subtitle: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.background,
  },
  placeRowSelected: {
    borderColor: tokens.colors.accent,
    backgroundColor: tokens.colors.surface,
  },
  placeBody: {
    flex: 1,
    gap: 2,
  },
  placeName: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: tokens.colors.category.itinerary.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    ...tokens.typography.micro,
    color: tokens.colors.category.itinerary.text,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.accent,
    paddingVertical: 12,
    borderRadius: tokens.radius.md,
    marginTop: 4,
  },
  primaryBtnText: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textOnAccent,
  },
});
