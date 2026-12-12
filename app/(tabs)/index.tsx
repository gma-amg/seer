import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CategoryFolderCard } from '@/components/CategoryFolderCard';
import { ReelCard } from '@/components/ReelCard';
import { StateView } from '@/components/StateView';
import { VaultMap } from '@/components/VaultMap';
import { useReelsStore } from '@/context/ReelsContext';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelItem } from '@/types/reel';
import { extractMapPins } from '@/utils/mapPins';

const FOLDER_ORDER: ReelCategory[] = [
  'recipe',
  'course',
  'resource',
  'place',
  'itinerary',
  'inspiration',
  'other',
];

type SmartMapFilter = 'all' | 'open' | 'deal' | 'outdoor' | 'groups';

const MAP_FILTERS: { key: SmartMapFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open Now' },
  { key: 'deal', label: 'Has Deal' },
  { key: 'outdoor', label: 'Outdoor' },
  { key: 'groups', label: 'Groups' },
];

export default function VaultScreen() {
  const router = useRouter();
  const {
    reels,
    filteredReels,
    categoryCounts,
    searchQuery,
    setSearchQuery,
    status,
    errorMessage,
    clearFilters,
    retry,
  } = useReels();

  const { mustTryDishes } = useReelsStore();
  const [mapFilter, setMapFilter] = useState<SmartMapFilter>('all');

  const isSearching = searchQuery.trim().length > 0;

  const latestByCategory = useMemo(() => {
    const map: Partial<Record<ReelCategory, string>> = {};
    for (const reel of reels) {
      if (!map[reel.category]) {
        map[reel.category] = reel.title;
      }
    }
    return map;
  }, [reels]);

  const allMapPins = useMemo(() => extractMapPins(reels), [reels]);
  const mapPins = useMemo(() => {
    if (mapFilter === 'all') return allMapPins;
    return allMapPins.filter((pin) => {
      if (mapFilter === 'open') return pin.openNow === true;
      if (mapFilter === 'deal') return Boolean(pin.promoSummary);
      const am = (pin.amenities ?? []).map((a) => a.toLowerCase());
      if (mapFilter === 'outdoor') return am.includes('outdoor seating');
      if (mapFilter === 'groups') return am.includes('good for groups');
      return true;
    });
  }, [allMapPins, mapFilter]);

  const handleOpenFolder = (category: ReelCategory) => {
    router.push(`/folder/${category}`);
  };

  const handleOpenReel = (reel: ReelItem) => {
    router.push(`/reel/${reel.id}`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>Seer</Text>
          <Text style={styles.subtitle}>
            Vault · {reels.length} saved · UAE (AED)
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/add')}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add a reel"
        >
          <Ionicons name="add" size={16} color={tokens.colors.textOnAccent} />
          <Text style={styles.addButtonText}>Add Reel</Text>
        </Pressable>
      </View>

      <View style={styles.controls}>
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={16}
            color={tokens.colors.textMuted}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search all saved reels..."
            placeholderTextColor={tokens.colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {isSearching && (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={16}
                color={tokens.colors.textMuted}
              />
            </Pressable>
          )}
        </View>
      </View>

      {status === 'loading' ? (
        <View style={styles.stateWrapper}>
          <StateView
            variant="loading"
            title="Loading your vault..."
            description="Fetching saved reels and folders."
          />
        </View>
      ) : status === 'error' ? (
        <View style={styles.stateWrapper}>
          <StateView
            variant="error"
            title="Could not load vault"
            description={errorMessage ?? 'Please try again in a moment.'}
            actionLabel="Retry"
            onAction={retry}
          />
        </View>
      ) : isSearching ? (
        <FlatList
          data={filteredReels}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListHeaderComponent={
            <Text style={styles.sectionLabel}>
              Search results ({filteredReels.length})
            </Text>
          }
          renderItem={({ item }) => (
            <ReelCard reel={item} onPress={handleOpenReel} />
          )}
          ListEmptyComponent={
            <StateView
              variant="empty"
              title="No matching reels"
              description="Try a different keyword or browse your category folders."
              actionLabel="Clear search"
              onAction={clearFilters}
            />
          }
        />
      ) : (
        <ScrollView contentContainerStyle={styles.folderScrollContent}>
          <View style={styles.mapSection}>
            <View style={styles.mapSectionHeader}>
              <Text style={styles.sectionLabelInline}>Saved Places Map</Text>
              <Pressable
                onPress={() => router.push('/map')}
                style={styles.expandButton}
                accessibilityRole="button"
                accessibilityLabel="Expand map"
              >
                <Text style={styles.expandButtonText}>Expand</Text>
                <Ionicons
                  name="expand-outline"
                  size={13}
                  color={tokens.colors.textPrimary}
                />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mapFilterRow}
            >
              {MAP_FILTERS.map((f) => {
                const active = mapFilter === f.key;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setMapFilter(f.key)}
                    style={[
                      styles.mapFilterChip,
                      active && styles.mapFilterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.mapFilterChipText,
                        active && styles.mapFilterChipTextActive,
                      ]}
                    >
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <VaultMap
              pins={mapPins}
              height={210}
              onOpenReel={(reelId) => router.push(`/reel/${reelId}`)}
            />
          </View>

          <View style={styles.quickToolsRow}>
            <Pressable
              style={styles.quickToolCard}
              onPress={() => router.push('/must-try')}
            >
              <Ionicons
                name="restaurant-outline"
                size={16}
                color={tokens.colors.category.place.text}
              />
              <View style={styles.quickToolBody}>
                <Text style={styles.quickToolTitle}>Must-Try Dishes</Text>
                <Text style={styles.quickToolSub}>
                  {mustTryDishes.length} saved
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={tokens.colors.textMuted}
              />
            </Pressable>
            <Pressable
              style={styles.quickToolCard}
              onPress={() => router.push('/itinerary-builder')}
            >
              <Ionicons
                name="trail-sign-outline"
                size={16}
                color={tokens.colors.category.itinerary.text}
              />
              <View style={styles.quickToolBody}>
                <Text style={styles.quickToolTitle}>Build Itinerary</Text>
                <Text style={styles.quickToolSub}>Auto-route places</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={tokens.colors.textMuted}
              />
            </Pressable>
          </View>

          <View style={styles.foldersSection}>
            <Text style={styles.sectionLabel}>Folders</Text>
            <View style={styles.folderGrid}>
              <View style={styles.folderRow}>
                <CategoryFolderCard
                  category={FOLDER_ORDER[0]}
                  count={categoryCounts[FOLDER_ORDER[0]]}
                  latestTitle={latestByCategory[FOLDER_ORDER[0]]}
                  onPress={handleOpenFolder}
                />
                <CategoryFolderCard
                  category={FOLDER_ORDER[1]}
                  count={categoryCounts[FOLDER_ORDER[1]]}
                  latestTitle={latestByCategory[FOLDER_ORDER[1]]}
                  onPress={handleOpenFolder}
                />
              </View>
              <View style={styles.folderRow}>
                <CategoryFolderCard
                  category={FOLDER_ORDER[2]}
                  count={categoryCounts[FOLDER_ORDER[2]]}
                  latestTitle={latestByCategory[FOLDER_ORDER[2]]}
                  onPress={handleOpenFolder}
                />
                <CategoryFolderCard
                  category={FOLDER_ORDER[3]}
                  count={categoryCounts[FOLDER_ORDER[3]]}
                  latestTitle={latestByCategory[FOLDER_ORDER[3]]}
                  onPress={handleOpenFolder}
                />
              </View>
              <View style={styles.folderRow}>
                <CategoryFolderCard
                  category={FOLDER_ORDER[4]}
                  count={categoryCounts[FOLDER_ORDER[4]]}
                  latestTitle={latestByCategory[FOLDER_ORDER[4]]}
                  onPress={handleOpenFolder}
                />
                <CategoryFolderCard
                  category={FOLDER_ORDER[5]}
                  count={categoryCounts[FOLDER_ORDER[5]]}
                  latestTitle={latestByCategory[FOLDER_ORDER[5]]}
                  onPress={handleOpenFolder}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.lg,
    paddingTop: tokens.spacing.md,
    paddingBottom: tokens.spacing.sm,
    backgroundColor: tokens.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border,
  },
  brandTitle: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  subtitle: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: tokens.colors.accent,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radius.pill,
  },
  addButtonPressed: {
    opacity: 0.85,
  },
  addButtonText: {
    ...tokens.typography.caption,
    color: tokens.colors.textOnAccent,
  },
  controls: {
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: tokens.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    height: 40,
  },
  searchInput: {
    flex: 1,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    paddingVertical: 0,
  },
  sectionLabel: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: tokens.spacing.md,
  },
  folderScrollContent: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
  },
  folderGrid: {
    gap: tokens.spacing.md,
  },
  folderRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
  },
  mapSection: {
    gap: tokens.spacing.sm,
  },
  foldersSection: {
    marginTop: tokens.spacing.xl,
  },
  mapSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabelInline: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  expandButtonText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  mapFilterRow: {
    gap: 6,
    paddingBottom: 4,
  },
  mapFilterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  mapFilterChipActive: {
    backgroundColor: tokens.colors.accent,
    borderColor: tokens.colors.accent,
  },
  mapFilterChipText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  mapFilterChipTextActive: {
    color: tokens.colors.textOnAccent,
  },
  quickToolsRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
  },
  quickToolCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 10,
  },
  quickToolBody: {
    flex: 1,
    gap: 1,
  },
  quickToolTitle: {
    ...tokens.typography.caption,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  quickToolSub: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
  },
  listContent: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
  },
  separator: {
    height: tokens.spacing.md,
  },
  stateWrapper: {
    padding: tokens.spacing.lg,
  },
});
