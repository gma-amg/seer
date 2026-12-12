import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressScale } from '@/components/ui/Buttons';
import { EyeE } from '@/components/ui/EyeE';
import { LineArt } from '@/components/ui/LineArt';
import { Tag } from '@/components/ui/Tag';
import { COLLECTION_META, wellArt } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelItem } from '@/types/reel';
import { saveCaption } from '@/utils/format';

interface SaveCardProps {
  reel: ReelItem;
  onPress: (reel: ReelItem) => void;
  width?: number;
}

/** "Recently saved" card: tinted well with line art + tag, title and caption. */
export function SaveCard({ reel, onPress, width = 150 }: SaveCardProps) {
  const theme = tokens.colors.category[reel.category];
  const { art, color } = wellArt(reel.category);
  return (
    <PressScale
      onPress={() => onPress(reel)}
      style={[styles.card, { width }]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${reel.title}`}
    >
      <View style={[styles.well, { backgroundColor: theme.well }]}>
        <LineArt name={art} color={color} width={width - 2} height={110} strokeWidth={1.4} />
        <Tag label={COLLECTION_META[reel.category].singular} category={reel.category} style={styles.tag} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {reel.title}
        </Text>
        <Text style={styles.caption} numberOfLines={1}>
          {saveCaption(reel)}
        </Text>
      </View>
    </PressScale>
  );
}

interface ProcessingCardProps {
  title: string;
  caption: string;
  width?: number;
  onPress?: () => void;
}

/** Placeholder card while Seer reads a save: scanning eye-e + butter chip. */
export function ProcessingSaveCard({ title, caption, width = 150, onPress }: ProcessingCardProps) {
  return (
    <PressScale
      onPress={onPress}
      style={[styles.card, { width }]}
      accessibilityRole="button"
      accessibilityLabel={`Seer is reading ${title}`}
    >
      <View style={[styles.well, styles.processingWell]}>
        <EyeE size={44} motion="scan" />
        <Tag label="Seer is reading…" variant="reading" style={styles.tag} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.caption} numberOfLines={1}>
          {caption}
        </Text>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.card,
    overflow: 'hidden',
  },
  well: {
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingWell: {
    backgroundColor: tokens.colors.processingWell,
  },
  tag: {
    position: 'absolute',
    left: 10,
    bottom: 10,
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 4,
    flex: 1,
  },
  title: {
    ...tokens.typography.cardTitle,
    color: tokens.colors.ink,
    minHeight: 38,
  },
  caption: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
});
