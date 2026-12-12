import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { tokens } from '@/theme/tokens';
import { ReelCategory } from '@/types/reel';

interface TagProps {
  label: string;
  /** Category tags are white with a tinted border and category-coloured text. */
  category?: ReelCategory;
  variant?: 'default' | 'reading' | 'solid';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Tag({ label, category, variant = 'default', size = 'sm', icon, style }: TagProps) {
  const theme = category ? tokens.colors.category[category] : null;
  return (
    <View
      style={[
        styles.tag,
        size === 'md' && styles.tagMd,
        theme && { backgroundColor: tokens.colors.white, borderColor: theme.tagBorder },
        variant === 'reading' && styles.reading,
        variant === 'solid' && styles.solid,
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.label,
          size === 'md' && styles.labelMd,
          theme && { color: theme.tagText },
          variant === 'solid' && { color: tokens.colors.white },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(43,33,29,0.14)',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  tagMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  reading: {
    backgroundColor: tokens.colors.butterTint,
    borderColor: tokens.colors.butterTint,
  },
  solid: {
    backgroundColor: tokens.colors.ink,
    borderColor: tokens.colors.ink,
  },
  label: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
  labelMd: {
    fontSize: 13,
    lineHeight: 18,
  },
});
