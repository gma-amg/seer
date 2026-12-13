import React from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { tokens } from '@/theme/tokens';
import { InspirationDetails, OtherDetails, ReelItem } from '@/types/reel';

interface Props {
  reel: ReelItem;
  details: InspirationDetails | OtherDetails;
}

export function GeneralReelDetailContent({ reel, details }: Props) {
  const frames = reel.orianeData?.frames ?? [];
  const comments = reel.orianeData?.popularComments ?? [];
  const commentHighlights = reel.orianeData?.aiInsights?.commentHighlights ?? [];
  const thumb = reel.orianeData?.thumbnailMediaUrl;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.heroRow}>
          {thumb ? (
            <Image
              source={{ uri: thumb }}
              style={styles.heroThumb}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.heroBody}>
            <View style={styles.badgeRow}>
              <CategoryBadge category={reel.category} />
              {details.kind === 'inspiration' ? (
                <Text style={styles.meta}>{details.theme}</Text>
              ) : (
                <Text style={styles.meta}>General Save</Text>
              )}
            </View>
            <Text style={styles.title}>{reel.title}</Text>
            <Text style={styles.meta}>
              {reel.creatorHandle} ·{' '}
              {reel.platform === 'instagram' ? 'Instagram' : 'TikTok'}
            </Text>
          </View>
        </View>

        {details.kind === 'inspiration' && details.quote ? (
          <View style={styles.quoteBox}>
            <Ionicons
              name="sparkles-outline"
              size={16}
              color={tokens.colors.category.inspiration.text}
            />
            <Text style={styles.quoteText}>“{details.quote}”</Text>
          </View>
        ) : null}

        <Text style={styles.summary}>{reel.summary}</Text>

        {!reel.isDemoSeed ? (
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => Linking.openURL(reel.sourceUrl)}
          >
            <Ionicons
              name="play-circle-outline"
              size={15}
              color={tokens.colors.textPrimary}
            />
            <Text style={styles.secondaryBtnText}>Open Original Reel</Text>
          </Pressable>
        ) : (
          <View style={styles.demoPill}>
            <Text style={styles.meta}>Demo sample reel</Text>
          </View>
        )}
      </View>

      {frames.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Key Video Frames</Text>
            <Text style={styles.meta}>{frames.length} · Swipe</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.frameStrip}
          >
            {frames.map((uri, idx) => (
              <Image
                key={`${idx}-${uri}`}
                source={{ uri }}
                style={styles.frameImg}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          {details.kind === 'inspiration' ? 'Key Takeaways' : 'Notes & Key Points'}
        </Text>
        {(details.kind === 'inspiration'
          ? details.takeaways
          : details.keyPoints
        ).map((point, idx) => (
          <View key={`${idx}-${point.slice(0, 16)}`} style={styles.bulletRow}>
            <View style={styles.bulletDot} />
            <Text style={styles.bodyText}>{point}</Text>
          </View>
        ))}

        {details.tags.length > 0 ? (
          <View style={styles.tagRow}>
            {details.tags.map((tag) => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagText}>
                  #{tag.replace(/^#/, '')}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {commentHighlights.length > 0 || comments.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>From the Comments</Text>
          {commentHighlights.map((h, idx) => (
            <View key={`hl-${idx}`} style={styles.bulletRow}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={14}
                color={tokens.colors.textSecondary}
              />
              <Text style={styles.bodyText}>{h}</Text>
            </View>
          ))}
          {comments.slice(0, 4).map((c, idx) => (
            <View key={`cm-${idx}`} style={styles.commentBox}>
              {c.author ? <Text style={styles.meta}>@{c.author}</Text> : null}
              <Text style={styles.bodyText}>{c.text}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: tokens.spacing.md,
  },
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  heroRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    alignItems: 'flex-start',
  },
  heroThumb: {
    width: 72,
    height: 92,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  heroBody: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    flexWrap: 'wrap',
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  summary: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  quoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.category.inspiration.bg,
    borderWidth: 1,
    borderColor: tokens.colors.category.inspiration.border,
  },
  quoteText: {
    ...tokens.typography.heading,
    color: tokens.colors.category.inspiration.text,
    flex: 1,
    fontStyle: 'italic',
  },
  secondaryBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 8,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  secondaryBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  demoPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  frameStrip: {
    gap: tokens.spacing.sm,
  },
  frameImg: {
    width: 140,
    height: 180,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.colors.accent,
    marginTop: 7,
  },
  bodyText: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  tagText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  commentBox: {
    padding: tokens.spacing.sm,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.surfaceMuted,
    gap: 2,
  },
});
