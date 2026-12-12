import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';
import { ReelItem } from '@/types/reel';
import { CategoryBadge } from './CategoryBadge';
import { ResourceMediaPill } from './details/ResourceDetailContent';

interface ReelCardProps {
  reel: ReelItem;
  onPress: (reel: ReelItem) => void;
}

export function ReelCard({ reel, onPress }: ReelCardProps) {
  const platformLabel = reel.platform === 'instagram' ? 'Instagram' : 'TikTok';

  return (
    <Pressable
      onPress={() => onPress(reel)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${reel.title}`}
    >
      <View style={styles.topRow}>
        <View style={styles.badgeGroup}>
          {reel.details.kind === 'resource' ? (
            <ResourceMediaPill mediaType={reel.details.mediaType} />
          ) : null}
          <CategoryBadge category={reel.category} />
        </View>
        <Text style={styles.sourceText}>
          {platformLabel} · {reel.creatorHandle}
        </Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {reel.title}
      </Text>

      <Text style={styles.summary} numberOfLines={2}>
        {reel.summary}
      </Text>

      <View style={styles.footer}>
        <View style={styles.metaRow}>
          <Text style={styles.highlightMeta}>{reel.highlightMeta}</Text>
          {reel.orianeIndexed && (
            <View style={styles.orianePill}>
              <Text style={styles.orianeText}>Oriane</Text>
            </View>
          )}
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={tokens.colors.textMuted}
        />
      </View>
    </Pressable>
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
  cardPressed: {
    backgroundColor: tokens.colors.surfaceMuted,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    flexShrink: 0,
  },
  sourceText: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
    flexShrink: 1,
  },
  title: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  summary: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: tokens.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    flexShrink: 1,
  },
  highlightMeta: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  orianePill: {
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: tokens.radius.sm,
  },
  orianeText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
});
