import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';
import { CATEGORY_LABELS, ReelCategory } from '@/types/reel';

interface CategoryBadgeProps {
  category: ReelCategory;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const palette = tokens.colors.category[category];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: tokens.colors.surface, borderColor: palette.border },
      ]}
    >
      <Text style={[styles.label, { color: palette.text }]}>
        {CATEGORY_LABELS[category]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
  },
  label: {
    ...tokens.typography.micro,
  },
});
