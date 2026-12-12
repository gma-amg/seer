import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { VaultMap } from '@/components/VaultMap';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';
import { extractMapPins } from '@/utils/mapPins';

type PinFilter = 'all' | 'place' | 'itinerary';

export default function FullMapScreen() {
  const router = useRouter();
  const { reels } = useReels();
  const { height: windowHeight } = useWindowDimensions();
  const [filter, setFilter] = useState<PinFilter>('all');

  const allPins = useMemo(() => extractMapPins(reels), [reels]);
  const visiblePins = useMemo(
    () =>
      filter === 'all'
        ? allPins
        : allPins.filter((pin) => pin.category === filter),
    [allPins, filter],
  );
  const mapHeight = Math.max(240, Math.min(440, windowHeight - 310));

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: `All (${allPins.length})` },
            {
              key: 'place',
              label: `Places (${allPins.filter((p) => p.category === 'place').length})`,
            },
            {
              key: 'itinerary',
              label: `Itinerary stops (${allPins.filter((p) => p.category === 'itinerary').length})`,
            },
          ] as const
        ).map((opt) => {
          const active = filter === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => setFilter(opt.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.mapWrap}>
        <VaultMap
          pins={visiblePins}
          height={mapHeight}
          onOpenReel={(reelId) => router.push(`/reel/${reelId}`)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  container: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
    gap: tokens.spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 6,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  chipActive: {
    backgroundColor: tokens.colors.textPrimary,
    borderColor: tokens.colors.textPrimary,
  },
  chipText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  chipTextActive: {
    color: tokens.colors.textOnAccent,
  },
  mapWrap: {
    flex: 1,
  },
});
