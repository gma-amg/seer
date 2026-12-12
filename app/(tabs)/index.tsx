import React from 'react';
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
import { ReelCard } from '@/components/ReelCard';
import { StateView } from '@/components/StateView';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';
import { CATEGORY_FILTER_OPTIONS, ReelItem } from '@/types/reel';

export default function VaultScreen() {
  const router = useRouter();
  const {
    filteredReels,
    categoryCounts,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    status,
    errorMessage,
    clearFilters,
    retry,
  } = useReels();

  const handleOpenReel = (reel: ReelItem) => {
    router.push(`/reel/${reel.id}`);
  };

  const hasActiveFilters =
    categoryFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>Seer</Text>
          <Text style={styles.subtitle}>Saved reels · UAE (AED)</Text>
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
            placeholder="Search recipes, courses, places, itineraries..."
            placeholderTextColor={tokens.colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORY_FILTER_OPTIONS.map((option) => {
            const active = categoryFilter === option.key;
            const count = categoryCounts[option.key];
            return (
              <Pressable
                key={option.key}
                onPress={() => setCategoryFilter(option.key)}
                style={[styles.chip, active && styles.chipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {option.label} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {status === 'loading' ? (
        <View style={styles.stateWrapper}>
          <StateView
            variant="loading"
            title="Loading your vault..."
            description="Fetching saved reels and structured cards."
          />
        </View>
      ) : status === 'error' ? (
        <View style={styles.stateWrapper}>
          <StateView
            variant="error"
            title="Could not load reels"
            description={errorMessage ?? 'Please try again in a moment.'}
            actionLabel="Retry"
            onAction={retry}
          />
        </View>
      ) : (
        <FlatList
          data={filteredReels}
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
                hasActiveFilters
                  ? 'No matching reels'
                  : 'Your vault is empty'
              }
              description={
                hasActiveFilters
                  ? 'Try clearing your search or switching categories.'
                  : 'Paste an Instagram or TikTok reel to extract recipes, courses, places, or itineraries.'
              }
              actionLabel={hasActiveFilters ? 'Clear filters' : 'Add first reel'}
              onAction={
                hasActiveFilters ? clearFilters : () => router.push('/add')
              }
            />
          }
        />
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
    paddingTop: tokens.spacing.md,
    paddingBottom: tokens.spacing.md,
    gap: tokens.spacing.md,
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
  chipsRow: {
    gap: tokens.spacing.sm,
    paddingRight: tokens.spacing.md,
  },
  chip: {
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 6,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  chipActive: {
    backgroundColor: tokens.colors.accent,
    borderColor: tokens.colors.accent,
  },
  chipText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  chipTextActive: {
    color: tokens.colors.textOnAccent,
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
