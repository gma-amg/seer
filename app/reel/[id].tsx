import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CategoryBadge } from '@/components/CategoryBadge';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { StateView } from '@/components/StateView';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';

const SCREEN_BY_CATEGORY = {
  recipe: 'Screen 3: Recipe Detail (ingredients + UAE delivery prices)',
  course: 'Screen 4: Course / Skills Detail (courses + links)',
  place: 'Screen 5: Place / Restaurant / Hotel Detail (map + spend/booking)',
  itinerary: 'Screen 6: Itinerary Detail (day-by-day stops + map)',
} as const;

export default function ReelDetailPlaceholderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getReelById } = useReelsStore();
  const reel = id ? getReelById(id) : undefined;

  if (!reel) {
    return (
      <View style={styles.container}>
        <StateView
          variant="error"
          title="Reel not found"
          actionLabel="Back to Vault"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      <View style={styles.card}>
        <CategoryBadge category={reel.category} />
        <Text style={styles.title}>{reel.title}</Text>
        <Text style={styles.meta}>
          {reel.creatorHandle} · {reel.highlightMeta}
        </Text>
        <Text style={styles.note}>
          Next up for this category: {SCREEN_BY_CATEGORY[reel.category]}.
        </Text>
      </View>

      {reel.orianeData ? (
        <OrianeDataPreview
          data={reel.orianeData}
          creatorHandle={reel.creatorHandle}
        />
      ) : null}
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
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  note: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
    marginTop: tokens.spacing.sm,
  },
});
