import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { VaultMap } from '@/components/VaultMap';
import { Chip } from '@/components/ui/Chip';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';
import { extractMapPins } from '@/utils/mapPins';

type PinFilter = 'all' | 'place' | 'itinerary';

export default function MapScreen() {
  const router = useRouter();
  const { reels } = useReels();
  const { height: windowHeight } = useWindowDimensions();
  const [filter, setFilter] = useState<PinFilter>('all');

  const allPins = useMemo(() => extractMapPins(reels), [reels]);
  const visiblePins = useMemo(
    () => (filter === 'all' ? allPins : allPins.filter((pin) => pin.category === filter)),
    [allPins, filter],
  );
  const countOf = (key: PinFilter) =>
    key === 'all' ? allPins.length : allPins.filter((p) => p.category === key).length;
  const mapHeight = Math.max(260, Math.min(460, windowHeight - 420));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader eyebrow="Your world" title="Every place you've saved." />
        <View style={styles.filterRow}>
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'place', label: 'Places' },
              { key: 'itinerary', label: 'Trip stops' },
            ] as const
          ).map((opt) => (
            <Chip
              key={opt.key}
              label={`${opt.label} ${countOf(opt.key)}`}
              active={filter === opt.key}
              onPress={() => setFilter(opt.key)}
            />
          ))}
        </View>
        <VaultMap
          pins={visiblePins}
          height={mapHeight}
          onOpenReel={(reelId) => router.push(`/reel/${reelId}`)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.bg,
  },
  content: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 20,
    paddingBottom: tokens.layout.navClearance,
    gap: 18,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
