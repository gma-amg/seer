import React from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ReelCard } from '@/components/ReelCard';
import { StateView } from '@/components/StateView';
import { Chip } from '@/components/ui/Chip';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SearchField } from '@/components/ui/SearchField';
import { useReels } from '@/hooks/useReels';
import { COLLECTION_META, COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelItem } from '@/types/reel';

export default function LibraryScreen() {
  const router = useRouter();
  const {
    reels,
    filteredReels,
    categoryCounts,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    clearFilters,
  } = useReels();

  const openReel = (reel: ReelItem) => router.push(`/reel/${reel.id}`);
  const hasFilters = searchQuery.trim().length > 0 || categoryFilter !== 'all';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={filteredReels}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader eyebrow={`${reels.length} saves`} title="Library" />
            <SearchField
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search everything you've saved"
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroller}
              contentContainerStyle={styles.chips}
            >
              <Chip
                label={`All ${categoryCounts.all}`}
                active={categoryFilter === 'all'}
                onPress={() => setCategoryFilter('all')}
              />
              {COLLECTION_ORDER.map((category) => (
                <Chip
                  key={category}
                  label={`${COLLECTION_META[category].title} ${categoryCounts[category]}`}
                  active={categoryFilter === category}
                  onPress={() => setCategoryFilter(category)}
                />
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => <ReelCard reel={item} onPress={openReel} />}
        ListEmptyComponent={
          <StateView
            variant="empty"
            title={hasFilters ? 'Nothing matches that.' : 'Not in your scrapbook yet.'}
            description={
              hasFilters
                ? 'Try another word or collection.'
                : 'Paste a link and Seer will sort it for you.'
            }
            actionLabel={hasFilters ? 'Clear search' : 'Save something'}
            onAction={hasFilters ? clearFilters : () => router.push('/add')}
          />
        }
      />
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
  },
  header: {
    gap: 18,
    marginBottom: 20,
  },
  chipScroller: {
    marginHorizontal: -tokens.screenMargin,
  },
  chips: {
    paddingHorizontal: tokens.screenMargin,
    gap: 8,
  },
  separator: {
    height: 12,
  },
});
