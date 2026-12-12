import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';
import { OrianeMetadata } from '@/types/reel';

interface OrianeDataPreviewProps {
  data: OrianeMetadata;
  creatorHandle: string;
}

function formatCompact(n: number | null): string {
  if (n == null) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/**
 * Displays the raw structured fields returned by Oriane so the designer
 * can see every real attribute (thumbnail, stats, caption, OCR, transcript,
 * hashtags, location) available for Screen 2 and the detail screens.
 */
export function OrianeDataPreview({
  data,
  creatorHandle,
}: OrianeDataPreviewProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionHeading}>Oriane Live Data</Text>
        <View style={styles.sourcePill}>
          <Text style={styles.sourcePillText}>
            {data.source === 'oriane_search' ? 'Indexed' : 'Live Acquired'}
          </Text>
        </View>
      </View>

      <View style={styles.topRow}>
        {data.thumbnailMediaUrl ? (
          <Image
            source={{ uri: data.thumbnailMediaUrl }}
            style={styles.thumb}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Text style={styles.thumbPlaceholderText}>No thumb</Text>
          </View>
        )}
        <View style={styles.creatorCol}>
          <Text style={styles.creatorName} numberOfLines={1}>
            {data.profileDisplayName || creatorHandle}
          </Text>
          <Text style={styles.creatorHandle} numberOfLines={1}>
            {creatorHandle}
            {data.profileFollowersCount != null
              ? ` · ${formatCompact(data.profileFollowersCount)} followers`
              : ''}
          </Text>
          <View style={styles.metricsRow}>
            <Text style={styles.metricText}>
              Views: {formatCompact(data.viewsCount)}
            </Text>
            <Text style={styles.metricText}>
              Likes: {formatCompact(data.likesCount)}
            </Text>
            <Text style={styles.metricText}>
              Comments: {formatCompact(data.commentsCount)}
            </Text>
          </View>
        </View>
      </View>

      {data.locationName || data.locationCompleteAddress ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Location</Text>
          <Text style={styles.blockBody}>
            {data.locationCompleteAddress ||
              [data.locationName, data.locationCity].filter(Boolean).join(', ')}
          </Text>
        </View>
      ) : null}

      {data.caption ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Caption</Text>
          <Text style={styles.blockBody} numberOfLines={4}>
            {data.caption}
          </Text>
        </View>
      ) : null}

      {data.transcript ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Audio Transcript</Text>
          <Text style={styles.blockBody} numberOfLines={4}>
            {data.transcript}
          </Text>
        </View>
      ) : null}

      {data.onScreenText.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>
            On-Screen Text ({data.onScreenText.length})
          </Text>
          <View style={styles.tagsWrap}>
            {data.onScreenText.slice(0, 6).map((txt, idx) => (
              <View key={`${idx}-${txt}`} style={styles.tagChip}>
                <Text style={styles.tagText} numberOfLines={1}>
                  {txt.replace(/\s+/g, ' ').trim()}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {data.hashtags.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Hashtags</Text>
          <Text style={styles.blockBody} numberOfLines={2}>
            {data.hashtags.slice(0, 10).join(' ')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  sourcePill: {
    backgroundColor: tokens.colors.successBg,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
  },
  sourcePillText: {
    ...tokens.typography.micro,
    color: tokens.colors.success,
  },
  topRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 64,
    height: 84,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  thumbPlaceholderText: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
  },
  creatorCol: {
    flex: 1,
    gap: 4,
  },
  creatorName: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  creatorHandle: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
    marginTop: 2,
  },
  metricText: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
  },
  block: {
    gap: 4,
    paddingTop: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
  blockLabel: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  blockBody: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radius.sm,
    maxWidth: '100%',
  },
  tagText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
});
