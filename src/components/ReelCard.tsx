import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressScale } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { RisoTile } from '@/components/ui/Riso';
import { COLLECTION_META } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { artForReel } from '@/utils/saveArt';
import { ReelItem } from '@/types/reel';
import { platformLabel } from '@/utils/format';
import { CategoryBadge } from './CategoryBadge';
import { ResourceMediaPill } from './details/ResourceDetailContent';

interface ReelCardProps {
  reel: ReelItem;
  onPress: (reel: ReelItem) => void;
}

/** List row for a save: riso print thumbnail, tag, title and meta. */
export function ReelCard({ reel, onPress }: ReelCardProps) {

  return (
    <PressScale
      onPress={() => onPress(reel)}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open ${reel.title}`}
    >
      <View style={styles.thumb}>
        <RisoTile art={artForReel(reel)} width={78} height={90} />
      </View>
      <View style={styles.body}>
        <View style={styles.badgeGroup}>
          {reel.details.kind === 'resource' ? (
            <ResourceMediaPill mediaType={reel.details.mediaType} />
          ) : null}
          <CategoryBadge category={reel.category} />
        </View>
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
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  thumb: {
    width: 84,
    height: 96,
    borderRadius: tokens.riso.printRadius,
    borderWidth: 3,
    borderColor: tokens.colors.white,
    boxShadow: '0px 6px 14px rgba(43,33,29,0.12)',
    transform: [{ rotate: '-3deg' }],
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
