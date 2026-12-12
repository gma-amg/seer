import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FOLDER_META } from '@/components/CategoryFolderCard';
import { ReelCard } from '@/components/ReelCard';
import { StateView } from '@/components/StateView';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelItem } from '@/types/reel';

const VALID_CATEGORIES: ReelCategory[] = [
  'recipe',
  'course',
  'resource',
  'place',
  'itinerary',
  'inspiration',
  'other',
];

export default function CategoryFolderScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const router = useRouter();
  const { reels, status, errorMessage, retry } = useReels();
  const [query, setQuery] = useState('');

  const validCategory = VALID_CATEGORIES.includes(category as ReelCategory)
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

  const handleOpenReel = (reel: ReelItem) => {
    router.push(`/reel/${reel.id}`);
  };

  if (!validCategory) {
    return (
      <View style={styles.stateWrapper}>
        <StateView
          variant="error"
          title="Folder not found"
          actionLabel="Back to Vault"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const meta = FOLDER_META[validCategory];

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerTitle: `${meta.title} (${folderReels.length})`,
        }}
      />

      <View style={styles.controls}>
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={16}
            color={tokens.colors.textMuted}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={`Search in ${meta.title.toLowerCase()}...`}
            placeholderTextColor={tokens.colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery('')}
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
            title={`Loading ${meta.title.toLowerCase()}...`}
          />
        </View>
      ) : status === 'error' ? (
        <View style={styles.stateWrapper}>
          <StateView
            variant="error"
            title="Could not load folder"
            description={errorMessage ?? 'Please try again.'}
            actionLabel="Retry"
            onAction={retry}
          />
        </View>
      ) : (
        <FlatList
          data={folderReels}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <ReelCard reel={item} onPress={handleOpenReel} />
          )}
          ListEmptyComponent={
            <StateView
              variant="empty"
              title={
                query.trim().length > 0
                  ? `No matching ${meta.title.toLowerCase()}`
                  : `No ${meta.title.toLowerCase()} saved yet`
              }
              description={
                query.trim().length > 0
                  ? 'Try a different search term.'
                  : 'Add an Instagram or TikTok reel and Seer will sort it into this folder automatically.'
              }
              actionLabel={query.trim().length > 0 ? 'Clear search' : 'Add Reel'}
              onAction={
                query.trim().length > 0
                  ? () => setQuery('')
                  : () => router.push('/add')
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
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
