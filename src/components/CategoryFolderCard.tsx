import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PressScale } from '@/components/ui/Buttons';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Glow } from '@/components/ui/Glow';
import { LineArt, LineArtName } from '@/components/ui/LineArt';
import { Tag } from '@/components/ui/Tag';
import { COLLECTION_META } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelCategory } from '@/types/reel';

interface CategoryFolderCardProps {
  category: ReelCategory;
  count: number;
  /** Overrides the tag text inside the folder (e.g. "Trip · 5 days"). */
  tagLabel?: string;
  showClip?: boolean;
  onPress: (category: ReelCategory) => void;
}

/** The signature frosted folder: tinted back, peeking line-art cards, glows, glass front. */
export function CategoryFolderCard({
  category,
  count,
  tagLabel,
  showClip,
  onPress,
}: CategoryFolderCardProps) {
  const meta = COLLECTION_META[category];
  const theme = tokens.colors.category[category];
  const [first, second] = meta.thumbs;

  return (
    <PressScale
      onPress={() => onPress(category)}
      style={styles.wrap}
      accessibilityRole="button"
      accessibilityLabel={`Open ${meta.title}, ${count} saves`}
    >
      <View style={styles.folder}>
        <View style={[styles.tab, { backgroundColor: theme.folderTint }]} />
        <View style={[styles.back, { backgroundColor: theme.folderTint }]} />
        <Thumb art={first.art} color={first.color} large />
        <Thumb art={second.art} color={second.color} />
        <Glow color={theme.glow[0]} size={70} opacity={0.9} style={{ left: 22, top: 72 }} />
        <Glow color={theme.glow[1]} size={56} opacity={0.75} style={{ right: 14, top: 92 }} />
        <GlassPanel style={styles.front}>
          <Tag label={tagLabel ?? meta.tag} style={styles.tag} />
          {showClip ? (
            <Svg width={18} height={30} viewBox="0 0 22 34" style={styles.clip}>
              <Path
                d="M7 30V8a4 4 0 0 1 8 0v18a2 2 0 0 1-4 0V10"
                fill="none"
                stroke={tokens.colors.ink}
                strokeWidth={1.4}
                strokeLinecap="round"
              />
            </Svg>
          ) : null}
        </GlassPanel>
      </View>
      <View style={styles.caption}>
        <Text style={styles.title} numberOfLines={1}>
          {meta.title}
        </Text>
        <Text style={styles.count}>
          {count} {count === 1 ? 'save' : 'saves'}
        </Text>
      </View>
    </PressScale>
  );
}

function Thumb({ art, color, large }: { art: LineArtName; color: string; large?: boolean }) {
  const w = large ? 86 : 66;
  const h = large ? 66 : 52;
  return (
    <View style={[styles.thumb, large ? styles.thumbLarge : styles.thumbSmall, { width: w, height: h }]}>
      <LineArt name={art} color={color} width={w} height={h} strokeWidth={large ? 1.6 : 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: 10,
  },
  folder: {
    height: 156,
  },
  tab: {
    position: 'absolute',
    left: 0,
    top: 14,
    width: 58,
    height: 18,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  back: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 26,
    bottom: 0,
    borderRadius: tokens.radius.card,
  },
  thumb: {
    position: 'absolute',
    backgroundColor: tokens.colors.white,
    borderRadius: tokens.radius.thumb,
    boxShadow: tokens.shadow.thumb,
    overflow: 'hidden',
  },
  thumbLarge: {
    left: 16,
    top: 4,
    transform: [{ rotate: '-5deg' }],
  },
  thumbSmall: {
    right: 12,
    top: 12,
    transform: [{ rotate: '6deg' }],
  },
  front: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 54,
    bottom: 0,
  },
  tag: {
    position: 'absolute',
    left: 12,
    bottom: 12,
  },
  clip: {
    position: 'absolute',
    right: 14,
    top: -14,
  },
  caption: {
    paddingLeft: 4,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.ink,
  },
  count: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
    marginTop: 2,
  },
});
