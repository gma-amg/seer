import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';
import { ReelItem } from '@/types/reel';
import { CategoryBadge } from './CategoryBadge';
import { LineArt } from './LineArt';

export function ReelCard({
  reel,
  onPress,
  compact = false,
}: {
  reel: ReelItem;
  onPress: (reel: ReelItem) => void;
  compact?: boolean;
}) {
  const thumbnail = reel.orianeData?.thumbnailMediaUrl;
  const [imageFailed, setImageFailed] = React.useState(false);
  return (
    <Pressable
      onPress={() => onPress(reel)}
      style={({ pressed }) => [
        styles.card,
        compact && styles.compact,
        pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${reel.title}`}
    >
      <View
        style={[
          styles.well,
          { backgroundColor: tokens.colors.category[reel.category].bg },
        ]}
      >
        {thumbnail && !imageFailed ? (
          <Image
            source={{ uri: thumbnail }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <LineArt category={reel.category} />
        )}
        <View style={styles.badge}>
          <CategoryBadge category={reel.category} />
        </View>
      </View>
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={2}>
          {reel.title}
        </Text>
        {!compact && (
          <Text style={styles.summary} numberOfLines={2}>
            {reel.summary}
          </Text>
        )}
        <Text style={styles.caption} numberOfLines={2}>
          {reel.platform === 'instagram' ? 'Instagram' : 'TikTok'} ·{' '}
          {reel.highlightMeta}
        </Text>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 20,
    overflow: 'hidden',
  },
  compact: { width: 150 },
  well: { height: 110, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', bottom: 10, left: 10 },
  copy: { padding: 12, gap: 5 },
  title: { ...tokens.typography.cardTitle, color: tokens.colors.textPrimary },
  summary: { ...tokens.typography.small, color: tokens.colors.textSecondary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
});
