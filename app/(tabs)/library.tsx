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
import { useReels } from '@/hooks/useReels';
import { ReelCard } from '@/components/ReelCard';
import { StateView } from '@/components/StateView';
import { CATEGORY_FILTER_OPTIONS } from '@/types/reel';
import { tokens } from '@/theme/tokens';

export default function LibraryScreen() {
  const router = useRouter();
  const {
    filteredReels,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    clearFilters,
  } = useReels();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={filteredReels}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Your library</Text>
            <Text style={styles.caption}>
              All the things you want to come back to.
            </Text>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Find something you saved…"
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.search}
              accessibilityLabel="Search library"
              autoCapitalize="none"
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filters}
            >
              {CATEGORY_FILTER_OPTIONS.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => setCategoryFilter(item.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.key === categoryFilter }}
                  aria-pressed={item.key === categoryFilter}
                  style={[
                    styles.chip,
                    item.key === categoryFilter && styles.selected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      item.key === categoryFilter && styles.selectedText,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => (
          <ReelCard
            reel={item}
            onPress={(reel) => router.push(`/reel/${reel.id}`)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <StateView
            variant="empty"
            title="Not in your scrapbook yet."
            description="Try another search or collection."
            actionLabel="Show all saves"
            onAction={clearFilters}
          />
        }
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.colors.background },
  content: {
    padding: 20,
    paddingTop: 38,
    paddingBottom: tokens.layout.scrollBottom,
  },
  header: { gap: 16, marginBottom: 24 },
  title: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.small, color: tokens.colors.textSecondary },
  search: {
    ...tokens.typography.body,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 99,
    backgroundColor: tokens.colors.surface,
    padding: 16,
    color: tokens.colors.textPrimary,
  },
  filters: { gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 99,
    backgroundColor: tokens.colors.surface,
  },
  selected: { backgroundColor: tokens.colors.textPrimary },
  chipText: { ...tokens.typography.small, color: tokens.colors.textPrimary },
  selectedText: { color: tokens.colors.surface },
});
