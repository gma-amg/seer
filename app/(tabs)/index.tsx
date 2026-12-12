import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CategoryFolderCard } from '@/components/CategoryFolderCard';
import { MapPreviewCard } from '@/components/MapPreviewCard';
import { ProcessingSaveCard, SaveCard } from '@/components/SaveCard';
import { StateView } from '@/components/StateView';
import { CircleButton } from '@/components/ui/Buttons';
import { SaveBar } from '@/components/ui/SaveBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SeerLogo } from '@/components/ui/SeerLogo';
import { useReels } from '@/hooks/useReels';
import { readyReel, SaveJob, useSaveFlow } from '@/context/SaveFlowContext';
import { artForReel } from '@/utils/saveArt';
import { COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelItem } from '@/types/reel';
import { greeting } from '@/utils/format';
import { extractMapPins } from '@/utils/mapPins';

const USER_NAME = 'Sara';

/** "Building your save": the save Seer is reading right now, first in Recently saved (reference/home.html). */
function BuildingCard({ job, onPress }: { job: SaveJob; onPress: () => void }) {
  const reel = readyReel(job);
  const outcome = job.done?.outcome.type;
  const title = reel?.title ?? (job.sample ? job.preview.caption : 'Reading your save');
  const status = outcome === 'ready' ? 'ready' : outcome === 'needs_input' ? 'needs_input' : outcome === 'failed' ? 'failed' : 'reading';
  return (
    <ProcessingSaveCard
      title={title}
      caption={`${job.preview.platform.replace(' reel', '')} · just now`}
      status={status}
      art={reel ? artForReel(reel) : job.sample && outcome === 'ready' ? job.preview.art : undefined}
      onPress={onPress}
    />
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { openSave, job } = useSaveFlow();
  const { reels, categoryCounts, status, errorMessage, retry } = useReels();
  const [link, setLink] = useState('');

  const mapPins = useMemo(() => extractMapPins(reels), [reels]);
  const mapCaption = useMemo(() => {
    const cities = new Set<string>();
    let trips = 0;
    for (const reel of reels) {
      if (reel.details.kind === 'place') cities.add(reel.details.city);
      if (reel.details.kind === 'itinerary') {
        trips += 1;
        cities.add(reel.details.destination);
      }
    }
    const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
    return [
      count(mapPins.length, 'place', 'places'),
      count(cities.size, 'city', 'cities'),
      count(trips, 'trip', 'trips'),
    ].join(' · ');
  }, [reels, mapPins.length]);

  const featuredPlace = useMemo(() => {
    const place = reels.find((r) => r.details.kind === 'place');
    return place?.details.kind === 'place' ? place.details.placeName : undefined;
  }, [reels]);

  const featuredDish = useMemo(() => reels.find((r) => r.details.kind === 'recipe')?.title, [reels]);

  const openFolder = (category: ReelCategory) => router.push(`/folder/${category}`);
  const openReel = (reel: ReelItem) => router.push(`/reel/${reel.id}`);
  const submitLink = () => {
    const url = link.trim();
    setLink('');
    openSave(url || undefined);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <SeerLogo size={30} />
          <View style={styles.headerActions}>
            <CircleButton icon="search" accessibilityLabel="Search your saves" onPress={() => router.push('/library')} />
            <CircleButton accessibilityLabel="Profile" onPress={() => router.push('/profile')}>
              <Text style={styles.avatarText}>{USER_NAME[0]}</Text>
            </CircleButton>
          </View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.greeting}>
            {greeting()}, {USER_NAME}
          </Text>
          <Text style={styles.title} accessibilityRole="header">
            Your little world, all in one place.
          </Text>
        </View>

        <SaveBar
          value={link}
          onChangeText={setLink}
          onSubmit={submitLink}
          showStartHere
          onHelperLinkPress={() => router.push('/add')}
          style={styles.saveBar}
        />

        {status === 'loading' ? (
          <StateView variant="loading" title="Opening your scrapbook…" />
        ) : status === 'error' ? (
          <StateView
            variant="error"
            title="Something went sideways."
            description={errorMessage ?? 'Please try again in a moment.'}
            actionLabel="Try again"
            onAction={retry}
          />
        ) : (
          <>
            <View style={styles.section}>
              <SectionHeader title="Your world" actionLabel="See map" onAction={() => router.push('/map')} />
              <MapPreviewCard
                featuredLabel={featuredPlace}
                dishLabel={featuredDish}
                caption={mapCaption}
                onPress={() => router.push('/map')}
              />
            </View>

            <View style={styles.section}>
              <SectionHeader title="Collections" actionLabel="See all" onAction={() => router.push('/library')} />
              <View style={styles.folderGrid}>
                {[0, 2].map((start) => (
                  <View key={start} style={styles.folderRow}>
                    {COLLECTION_ORDER.slice(start, start + 2).map((category) => (
                      <CategoryFolderCard
                        key={category}
                        category={category}
                        count={categoryCounts[category]}
                        sample={reels.find((r) => r.category === category)}
                        showClip={category === 'itinerary'}
                        onPress={openFolder}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <SectionHeader title="Recently saved" actionLabel="See all" onAction={() => router.push('/library')} />
              {reels.length === 0 && !job ? (
                <StateView
                  variant="empty"
                  title="Not in your scrapbook yet."
                  description="Paste a link above and Seer will sort it for you."
                />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.recentRow}
                  style={styles.recentScroller}
                >
                  {job ? <BuildingCard job={job} onPress={() => router.push('/reading')} /> : null}
                  {reels.slice(0, 8).map((reel, index) => (
                    <SaveCard key={reel.id} reel={reel} index={index} onPress={openReel} />
                  ))}
                </ScrollView>
              )}
            </View>
          </>
        )}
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
    paddingTop: 12,
    paddingBottom: tokens.layout.navClearance,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: tokens.size.touchMin,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  avatarText: {
    fontFamily: tokens.fonts.displaySemiBold,
    fontSize: 17,
    color: tokens.colors.ink,
  },
  intro: {
    marginTop: 28,
    gap: 8,
  },
  greeting: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
  title: {
    ...tokens.typography.displayXL,
    color: tokens.colors.ink,
  },
  saveBar: {
    marginTop: 24,
  },
  section: {
    marginTop: tokens.spacing.section,
  },
  folderGrid: {
    gap: 22,
  },
  folderRow: {
    flexDirection: 'row',
    gap: 14,
  },
  recentScroller: {
    marginHorizontal: -tokens.screenMargin,
  },
  recentRow: {
    paddingHorizontal: tokens.screenMargin,
    gap: 12,
  },
});
