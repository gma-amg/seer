import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PressScale } from '@/components/ui/Buttons';
import { EyeE } from '@/components/ui/EyeE';
import { Icon } from '@/components/ui/Icon';
import { RisoArt, RisoTile } from '@/components/ui/Riso';
import { COLLECTION_META, saveTagLabel } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { artForReel } from '@/utils/saveArt';
import { ReelItem } from '@/types/reel';
import { saveCaption } from '@/utils/format';

const WELL = 128;

interface SaveCardProps {
  reel: ReelItem;
  onPress: (reel: ReelItem) => void;
  /** Position in the row; shown as "01", "02"… */
  index?: number;
  width?: number;
}

/** "Recently saved" recipe-style card: riso print (or real thumbnail), number pill, heart, tag, title. */
export function SaveCard({ reel, onPress, index = 0, width = 168 }: SaveCardProps) {
  const theme = tokens.colors.category[reel.category];
  const [loved, setLoved] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const thumb = reel.orianeData?.thumbnailMediaUrl;
  const isNew = Date.now() - new Date(reel.savedAt).getTime() < 10 * 60 * 1000;

  return (
    <View style={{ width }}>
      <PressScale
        onPress={() => onPress(reel)}
        style={[styles.card, { width }]}
        accessibilityRole="button"
        accessibilityLabel={`Open ${reel.title}`}
      >
        <View style={styles.well}>
          {thumb && !thumbFailed ? (
            <Image source={{ uri: thumb }} style={styles.photo} resizeMode="cover" onError={() => setThumbFailed(true)} />
          ) : (
            <RisoTile art={artForReel(reel)} width={width} height={WELL} />
          )}
          <NumberPill label={isNew ? 'NEW' : String(index + 1).padStart(2, '0')} />
        </View>
        <View style={styles.body}>
          <View style={[styles.pill, { backgroundColor: theme.pill.bg }]}>
            <Text style={[styles.pillText, { color: theme.pill.text }]} numberOfLines={1}>
              {saveTagLabel(reel).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {reel.title}
          </Text>
          <Text style={styles.caption} numberOfLines={1}>
            {saveCaption(reel)}
          </Text>
        </View>
      </PressScale>
      <HeartButton loved={loved} onToggle={() => setLoved((v) => !v)} title={reel.title} />
    </View>
  );
}

const PROCESSING_PILL = {
  reading: { label: 'READING…', bg: tokens.colors.butterTint, ink: tokens.colors.cocoa },
  ready: { label: 'READY', bg: '#E3F0E1', ink: '#2E6B3A' },
  needs_input: { label: 'NEEDS YOU', bg: '#FCE4E8', ink: '#A3263A' },
  failed: { label: 'COULDN’T READ', bg: '#FCE4E8', ink: '#A3263A' },
} as const;

interface ProcessingCardProps {
  title: string;
  caption: string;
  status?: keyof typeof PROCESSING_PILL;
  /** Once Seer knows what the save is, its riso print replaces the reading eye. */
  art?: RisoArt;
  width?: number;
  onPress?: () => void;
}

/** Placeholder card while Seer reads a save: paper tile with the reading eye-e. */
export function ProcessingSaveCard({ title, caption, status = 'reading', art, width = 168, onPress }: ProcessingCardProps) {
  const pill = PROCESSING_PILL[status];
  return (
    <PressScale
      onPress={onPress}
      style={[styles.card, { width }]}
      accessibilityRole="button"
      accessibilityLabel={status === 'reading' ? `Seer is reading ${title}` : `${title}, ${pill.label.toLowerCase()}`}
    >
      <View style={[styles.well, styles.center]}>
        <RisoTile art={art ?? 'pending'} width={width} height={WELL} style={StyleSheet.absoluteFill} />
        {art ? null : <EyeE size={58} motion={status === 'reading' ? 'scan' : 'glance'} />}
        <NumberPill label="NEW" />
      </View>
      <View style={styles.body}>
        <View style={[styles.pill, { backgroundColor: pill.bg }]}>
          <Text style={[styles.pillText, { color: pill.ink }]}>{pill.label}</Text>
        </View>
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

function NumberPill({ label }: { label: string }) {
  return (
    <View style={styles.num}>
      <Text style={styles.numText}>{label}</Text>
    </View>
  );
}

function HeartButton({ loved, onToggle, title }: { loved: boolean; onToggle: () => void; title: string }) {
  return (
    <Pressable
      onPress={onToggle}
      hitSlop={9}
      style={styles.heart}
      accessibilityRole="button"
      accessibilityLabel={loved ? `Unfavourite ${title}` : `Favourite ${title}`}
      accessibilityState={{ selected: loved }}
    >
      <Icon name="heart" size={13} color={tokens.colors.tomato} strokeWidth={2} filled={loved} />
    </Pressable>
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
    height: WELL,
    overflow: 'hidden',
    backgroundColor: tokens.riso.tiles.pending,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  num: {
    position: 'absolute',
    left: 10,
    top: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.white,
  },
  numText: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: tokens.colors.ink,
  },
  heart: {
    position: 'absolute',
    right: 10,
    top: 8,
    width: 26,
    height: 26,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 6,
    flex: 1,
  },
  pill: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  pillText: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.08,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.ink,
  },
  caption: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
});
