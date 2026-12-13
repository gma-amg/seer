import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PressScale } from '@/components/ui/Buttons';
import { PaintChips, PrintCard, Stamp, StickyNote, TicketStub } from '@/components/ui/Collage';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Glow } from '@/components/ui/Glow';
import { Tag } from '@/components/ui/Tag';
import { COLLECTION_META } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { artForReel } from '@/utils/saveArt';
import { ReelCategory, ReelItem } from '@/types/reel';

interface CategoryFolderCardProps {
  category: ReelCategory;
  count: number;
  /** Latest save in the collection; feeds the collage piece (ticket, stamp, note). */
  sample?: ReelItem;
  /** Overrides the tag text inside the folder (e.g. "Trip · 5 days"). */
  tagLabel?: string;
  showClip?: boolean;
  onPress: (category: ReelCategory) => void;
}

/** The signature frosted folder: tinted back, a riso print + one collage piece, glows, glass front. */
export function CategoryFolderCard({
  category,
  count,
  sample,
  tagLabel,
  showClip,
  onPress,
}: CategoryFolderCardProps) {
  const meta = COLLECTION_META[category];
  const theme = tokens.colors.category[category];
  const tag =
    tagLabel ??
    (sample?.details.kind === 'itinerary' ? `Trip · ${sample.details.daysCount} ${sample.details.daysCount === 1 ? 'day' : 'days'}` : meta.tag);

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
        <PrintCard art={sample ? artForReel(sample) : meta.art} num={meta.printNum} rotate={category === 'recipe' ? -7 : -6} style={styles.print} />
        <CollagePiece category={category} sample={sample} />
        <Glow color={theme.glow[0]} size={72} opacity={0.85} style={{ left: 18, top: 116 }} />
        <Glow color={theme.glow[1]} size={58} opacity={0.7} style={{ right: 12, top: 128 }} />
        <GlassPanel style={styles.front}>
          <Tag label={tag} style={styles.tag} />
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

function CollagePiece({ category, sample }: { category: ReelCategory; sample?: ReelItem }) {
  const d = sample?.details;
  switch (COLLECTION_META[category].piece) {
    case 'sticky': {
      const ingredient =
        d?.kind === 'recipe'
          ? [...d.ingredients].sort((a, b) => a.name.length - b.name.length)[0]?.name
          : undefined;
      return <StickyNote text={`add ${(ingredient ?? 'burrata').toLowerCase()}!!`} rotate={8} style={styles.piece} />;
    }
    case 'ticket': {
      const spend = d?.kind === 'place' ? (d.averageSpendAed ?? d.nightlyRateAed) : undefined;
      return (
        <TicketStub
          name={d?.kind === 'place' ? d.placeName : 'The Little Cafe'}
          price={spend != null ? `AED ${spend}` : 'AED 65'}
          area={d?.kind === 'place' ? d.area : 'Al Quoz'}
          rotate={9}
          style={styles.ticket}
        />
      );
    }
    case 'stamp':
      return (
        <Stamp
          art={sample?.details.kind === 'itinerary' ? artForReel(sample) : 'torii'}
          value={d?.kind === 'itinerary' ? `${d.daysCount} ${d.daysCount === 1 ? 'day' : 'days'}` : '¥120'}
          rotate={8}
          style={styles.piece}
        />
      );
    case 'chips':
      return <PaintChips rotate={7} style={styles.chips} />;
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: 10,
  },
  folder: {
    height: 180,
  },
  tab: {
    position: 'absolute',
    left: 0,
    top: 30,
    width: 58,
    height: 18,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  back: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 42,
    bottom: 0,
    borderRadius: tokens.radius.card,
  },
  print: {
    left: 10,
    top: 4,
  },
  piece: {
    right: 8,
    top: 12,
  },
  ticket: {
    right: 6,
    top: 18,
  },
  chips: {
    right: 14,
    top: 8,
  },
  front: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 100,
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
