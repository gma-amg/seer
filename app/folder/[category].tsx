import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ReelCard } from '@/components/ReelCard';
import { useSaveFlow } from '@/context/SaveFlowContext';
import { StateView } from '@/components/StateView';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SearchField } from '@/components/ui/SearchField';
import { useReels } from '@/hooks/useReels';
import { COLLECTION_META, COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelItem } from '@/types/reel';

export default function CategoryFolderScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const router = useRouter();
  const { openSave } = useSaveFlow();
  const { reels, status, errorMessage, retry } = useReels();
  const [query, setQuery] = useState('');

  const validCategory = COLLECTION_ORDER.includes(category as ReelCategory)
    ? (category as ReelCategory)
    : null;

  const folderReels = useMemo(() => {
    if (!validCategory) return [];
    const q = query.trim().toLowerCase();
    return reels.filter((reel) => {
      if (reel.category !== validCategory) return false;
      if (!q) return true;
      return (
        reel.title.toLowerCase().includes(q) ||
        reel.summary.toLowerCase().includes(q) ||
        reel.creatorHandle.toLowerCase().includes(q) ||
        reel.highlightMeta.toLowerCase().includes(q)
      );
    });
  }, [reels, validCategory, query]);

  const handleOpenReel = (reel: ReelItem) => router.push(`/reel/${reel.id}`);

  if (!validCategory) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StateView
          variant="error"
          title="That collection doesn't exist."
          actionLabel="Back home"
          onAction={() => router.replace('/')}
        />
      </SafeAreaView>
    );
  }

  const meta = COLLECTION_META[validCategory];
  const total = reels.filter((r) => r.category === validCategory).length;
  const searching = query.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View pointerEvents="none" style={[styles.tint, { backgroundColor: tokens.colors.category[validCategory].well }]} />
      <View style={styles.topHeader}>
        <ScreenHeader
          showBack
          eyebrow="Collection"
          title={meta.title}
          caption={`${total} ${total === 1 ? 'save' : 'saves'}`}
        />
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={`Search ${meta.title.toLowerCase()}`}
        />
      </View>
      <FlatList
        data={status === 'ready' ? folderReels : []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => <ReelCard reel={item} onPress={handleOpenReel} />}
        ListEmptyComponent={
          status === 'loading' ? (
            <StateView variant="loading" title="Opening this collection…" />
          ) : status === 'error' ? (
            <StateView
              variant="error"
              title="Something went sideways."
              description={errorMessage ?? 'Please try again.'}
              actionLabel="Try again"
              onAction={retry}
            />
          ) : (
            <StateView
              variant="empty"
              title={searching ? 'Nothing matches that.' : meta.emptyTitle}
              description={
                searching
                  ? 'Try a different word.'
                  : 'Save a link and Seer will sort it into this collection.'
              }
              actionLabel={searching ? 'Clear search' : 'Save something'}
              onAction={searching ? () => setQuery('') : () => openSave()}
            />
          )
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
  tint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  topHeader: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 12,
    paddingBottom: 18,
    gap: 20,
  },
  content: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 2,
    paddingBottom: tokens.spacing.xxxl,
  },
  separator: {
    height: 12,
  },
});
