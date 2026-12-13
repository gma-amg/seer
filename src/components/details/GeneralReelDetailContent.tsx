import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { tokens } from '@/theme/tokens';
import { InspirationDetails, OtherDetails, ReelItem } from '@/types/reel';
import { Bullet, kit } from './Kit';

interface Props {
  reel: ReelItem;
  details: InspirationDetails | OtherDetails;
}

export function GeneralReelDetailContent({ reel, details }: Props) {
  const frames = reel.orianeData?.frames ?? [];
  const comments = reel.orianeData?.popularComments ?? [];
  const commentHighlights = reel.orianeData?.aiInsights?.commentHighlights ?? [];
  const points = details.kind === 'inspiration' ? details.takeaways : details.keyPoints;

  return (
    <>
      {details.kind === 'inspiration' && details.quote ? (
        <View style={styles.note}>
          <View style={styles.tape} />
          <Text style={styles.noteQuote}>“{details.quote}”</Text>
          <Text style={styles.noteBy}>— {reel.creatorHandle}</Text>
        </View>
      ) : null}

      {frames.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title="Key frames" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.frameStrip}
          >
            {frames.map((uri, idx) => (
              <Image
                key={`${idx}-${uri}`}
                source={{ uri }}
                style={styles.frame}
                resizeMode="cover"
                accessibilityLabel={`Frame ${idx + 1}`}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {points.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title={details.kind === 'inspiration' ? 'Key takeaways' : 'Notes'} />
          {points.map((point, idx) => (
            <Bullet key={`${idx}-${point.slice(0, 16)}`}>{point}</Bullet>
          ))}
        </View>
      ) : null}

      {details.tags.length > 0 ? (
        <View style={[kit.pills, styles.tags]}>
          {details.tags.map((tag) => (
            <Tag key={tag} label={`#${tag.replace(/^#/, '')}`} size="md" />
          ))}
        </View>
      ) : null}

      {commentHighlights.length > 0 || comments.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title="From the comments" />
          {commentHighlights.map((h, idx) => (
            <Bullet key={`hl-${idx}`}>{h}</Bullet>
          ))}
          {comments.slice(0, 4).map((c, idx) => (
            <View key={`cm-${idx}`} style={kit.quoteCard}>
              <Text style={styles.quote}>“{c.text}”</Text>
              {c.author ? <Text style={kit.caption}>@{c.author.replace(/^@/, '')}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  note: {
    marginTop: 20,
    marginHorizontal: 6,
    padding: 18,
    paddingTop: 22,
    backgroundColor: tokens.colors.butterTint,
    borderRadius: 4,
    transform: [{ rotate: '-1.2deg' }],
    boxShadow: tokens.shadow.thumb,
    gap: 8,
  },
  tape: {
    position: 'absolute',
    top: -8,
    alignSelf: 'center',
    width: 64,
    height: 18,
    backgroundColor: 'rgba(255,255,255,0.7)',
    transform: [{ rotate: '3deg' }],
  },
  noteQuote: {
    fontFamily: tokens.fonts.displayItalic,
    fontSize: 20,
    lineHeight: 27,
    color: tokens.colors.ink,
  },
  noteBy: { ...tokens.typography.hand, fontSize: 18, color: tokens.colors.muted },
  frameStrip: { gap: 10 },
  frame: {
    width: 96,
    height: 128,
    borderRadius: tokens.radius.thumb,
    backgroundColor: tokens.colors.surface2,
  },
  tags: { marginTop: 18 },
  quote: { ...tokens.typography.small, color: tokens.colors.ink },
});
