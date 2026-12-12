import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';
import { ReelCategory } from '@/types/reel';

export const FOLDER_META: Record<
  ReelCategory,
  {
    title: string;
    subtitle: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
  }
> = {
  recipe: {
    title: 'Recipes',
    subtitle: 'Ingredients & delivery',
    icon: 'restaurant-outline',
  },
  course: {
    title: 'Courses & Skills',
    subtitle: 'Certs & learning links',
    icon: 'school-outline',
  },
  resource: {
    title: 'Resources',
    subtitle: 'Books, podcasts, YouTube & Substack',
    icon: 'book-outline',
  },
  place: {
    title: 'Places',
    subtitle: 'Restaurants & hotels',
    icon: 'location-outline',
  },
  itinerary: {
    title: 'Itineraries',
    subtitle: 'Day-by-day plans',
    icon: 'trail-sign-outline',
  },
  inspiration: {
    title: 'Inspiration',
    subtitle: 'Quotes, mindset & fitness',
    icon: 'sparkles-outline',
  },
  other: {
    title: 'Other',
    subtitle: 'General saved reels',
    icon: 'folder-outline',
  },
};

interface CategoryFolderCardProps {
  category: ReelCategory;
  count: number;
  latestTitle?: string;
  onPress: (category: ReelCategory) => void;
}

export function CategoryFolderCard({
  category,
  count,
  latestTitle,
  onPress,
}: CategoryFolderCardProps) {
  const meta = FOLDER_META[category];
  const palette = tokens.colors.category[category];

  return (
    <Pressable
      onPress={() => onPress(category)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${meta.title} folder with ${count} saved reels`}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: palette.bg, borderColor: palette.border },
          ]}
        >
          <Ionicons name={meta.icon} size={20} color={palette.text} />
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{meta.title}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {meta.subtitle}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.latestText} numberOfLines={1}>
          {latestTitle ?? 'No reels yet'}
        </Text>
        <Ionicons
          name="chevron-forward"
          size={14}
          color={tokens.colors.textMuted}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
    minHeight: 152,
    justifyContent: 'space-between',
  },
  cardPressed: {
    backgroundColor: tokens.colors.surfaceMuted,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPill: {
    minWidth: 26,
    height: 24,
    paddingHorizontal: tokens.spacing.sm,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  body: {
    gap: 2,
  },
  title: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  subtitle: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.xs,
    paddingTop: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
  latestText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
    flex: 1,
  },
});
