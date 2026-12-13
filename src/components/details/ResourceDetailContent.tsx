import React, { useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { tokens } from '@/theme/tokens';
import {
  RESOURCE_TYPE_LABELS,
  ReelItem,
  ResourceDetails,
  ResourceMediaType,
} from '@/types/reel';

const MEDIA_ICONS: Record<
  ResourceMediaType,
  React.ComponentProps<typeof Ionicons>['name']
> = {
  book: 'book-outline',
  podcast: 'mic-outline',
  youtube: 'logo-youtube',
  substack: 'newspaper-outline',
  article: 'document-text-outline',
};

const MEDIA_STYLES: Record<
  ResourceMediaType,
  { bg: string; text: string; border: string }
> = {
  book: { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
  podcast: { bg: '#F3E8FF', text: '#6B21A8', border: '#E9D5FF' },
  youtube: { bg: '#FEE2E2', text: '#B91C1C', border: '#FECACA' },
  substack: { bg: '#FFEDD5', text: '#C2410C', border: '#FED7AA' },
  article: { bg: '#E0F2FE', text: '#0369A1', border: '#BAE6FD' },
};

export function ResourceMediaPill({
  mediaType,
}: {
  mediaType: ResourceMediaType;
}) {
  const palette = MEDIA_STYLES[mediaType] ?? MEDIA_STYLES.article;
  return (
    <View
      style={[
        styles.mediaPill,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Ionicons name={MEDIA_ICONS[mediaType]} size={12} color={palette.text} />
      <Text style={[styles.mediaPillText, { color: palette.text }]}>
        {RESOURCE_TYPE_LABELS[mediaType]}
      </Text>
    </View>
  );
}

export function ResourceDetailContent({
  reel,
  details,
}: {
  reel: ReelItem;
  details: ResourceDetails;
}) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const thumb = reel.orianeData?.thumbnailMediaUrl;
  const comments = reel.orianeData?.popularComments ?? [];

  const toggleDone = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.topPillsRow}>
          <ResourceMediaPill mediaType={details.mediaType} />
          <CategoryBadge category={reel.category} />
          <Text style={styles.topicText}>{details.topic}</Text>
        </View>

        <View style={styles.heroRow}>
          {thumb ? (
            <Image
              source={{ uri: thumb }}
              style={styles.thumb}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.heroText}>
            <Text style={styles.title}>{reel.title}</Text>
            <Text style={styles.meta}>
              {reel.creatorHandle} ·{' '}
              {reel.platform === 'instagram' ? 'Instagram' : 'TikTok'}
            </Text>
          </View>
        </View>

        {reel.summary ? <Text style={styles.body}>{reel.summary}</Text> : null}

        {!reel.isDemoSeed ? (
          <View style={styles.actionRow}>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => Linking.openURL(reel.sourceUrl)}
            >
              <Ionicons
                name="play-circle-outline"
                size={15}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.secondaryBtnText}>Original Reel</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {details.resources.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Saved {RESOURCE_TYPE_LABELS[details.mediaType]}s
            </Text>
            <Text style={styles.meta}>Tap to open</Text>
          </View>
          {details.resources.map((item) => {
            const done = Boolean(checkedIds[item.id]);
            return (
              <View key={item.id} style={styles.resourceRow}>
                <Pressable
                  onPress={() => toggleDone(item.id)}
                  style={styles.checkBtn}
                >
                  <Ionicons
                    name={done ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={
                      done ? tokens.colors.accent : tokens.colors.textMuted
                    }
                  />
                </Pressable>
                <Pressable
                  style={styles.resourceInfo}
                  onPress={() => Linking.openURL(item.url)}
                >
                  <View style={styles.resourceTopLine}>
                    <ResourceMediaPill mediaType={item.mediaType} />
                    <Text
                      style={[styles.resourceTitle, done && styles.doneText]}
                    >
                      {item.title}
                    </Text>
                  </View>
                  <Text style={styles.meta}>{item.creator}</Text>
                  {item.note ? (
                    <Text style={styles.resourceNote}>{item.note}</Text>
                  ) : null}
                </Pressable>
                <Pressable
                  style={styles.openPill}
                  onPress={() => Linking.openURL(item.url)}
                >
                  <Text style={styles.openPillText}>Open</Text>
                  <Ionicons
                    name="open-outline"
                    size={12}
                    color={tokens.colors.textPrimary}
                  />
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : null}

      {details.keyTakeaways.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Key Takeaways</Text>
          {details.keyTakeaways.map((point, idx) => (
            <View key={`${idx}-${point}`} style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.body}>{point}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {comments.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            What Commenters Are Saying ({comments.length})
          </Text>
          {comments.slice(0, 4).map((c, idx) => (
            <View key={`${idx}-${c.text.slice(0, 12)}`} style={styles.commentRow}>
              <Text style={styles.body}>“{c.text}”</Text>
              {c.author ? <Text style={styles.meta}>— {c.author}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  topPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: tokens.spacing.xs,
  },
  mediaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
  },
  mediaPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  topicText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  heroRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  heroText: {
    flex: 1,
    gap: 3,
  },
  title: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  body: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  resourceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
    paddingTop: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
  checkBtn: {
    paddingTop: 2,
  },
  resourceInfo: {
    flex: 1,
    gap: 3,
  },
  resourceTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  resourceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: tokens.colors.textMuted,
  },
  resourceNote: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  openPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  openPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  bullet: {
    color: tokens.colors.textMuted,
    fontSize: 15,
    lineHeight: 20,
  },
  commentRow: {
    gap: 2,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
});
