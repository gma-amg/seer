import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressScale } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { LineArt } from '@/components/ui/LineArt';
import { wellArt } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelItem } from '@/types/reel';
import { platformLabel } from '@/utils/format';
import { CategoryBadge } from './CategoryBadge';

interface ReelCardProps {
  reel: ReelItem;
  onPress: (reel: ReelItem) => void;
}

/** List row for a save: tinted line-art thumbnail, tag, title and meta. */
export function ReelCard({ reel, onPress }: ReelCardProps) {
  const theme = tokens.colors.category[reel.category];
  const { art, color } = wellArt(reel.category);

  return (
    <PressScale
      onPress={() => onPress(reel)}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open ${reel.title}`}
    >
      <View style={[styles.thumb, { backgroundColor: theme.well }]}>
        <LineArt name={art} color={color} width={84} height={64} strokeWidth={1.8} />
      </View>
      <View style={styles.body}>
        <CategoryBadge category={reel.category} />
        <Text style={styles.title} numberOfLines={2}>
          {reel.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {reel.highlightMeta}
        </Text>
        <Text style={styles.source} numberOfLines={1}>
          {platformLabel(reel.platform)} · {reel.creatorHandle}
        </Text>
      </View>
      <Icon name="chevronRight" size={16} color={tokens.colors.muted} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.card,
    padding: 12,
  },
  thumb: {
    width: 84,
    height: 96,
    borderRadius: tokens.radius.thumb,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    ...tokens.typography.cardTitle,
    color: tokens.colors.ink,
    marginTop: 2,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.ink,
  },
  source: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
});
