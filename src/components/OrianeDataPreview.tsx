import React from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
 * Displays the real structured fields returned by Oriane plus extracted
 * promos/coupons, menu items & prices, opening hours, transit, and tagged
 * brand handles so the designer can see every attribute available.
 */
export function OrianeDataPreview({
  data,
  creatorHandle,
}: OrianeDataPreviewProps) {
  const { extracted } = data;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionHeading}>Oriane Live Data</Text>
        <View style={styles.sourcePill}>
          <Text style={styles.sourcePillText}>
            {data.source === 'oriane_search' ? 'Indexed' : 'Live Acquired'}
            {data.durationSeconds != null ? ` · ${data.durationSeconds}s` : ''}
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
          <View style={styles.creatorNameRow}>
            {data.profilePictureUrl ? (
              <Image
                source={{ uri: data.profilePictureUrl }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : null}
            <Text style={styles.creatorName} numberOfLines={1}>
              {data.profileDisplayName || creatorHandle}
            </Text>
            {data.profileVerified ? (
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={tokens.colors.accent}
              />
            ) : null}
          </View>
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

      {data.googlePlace ? (
        <View style={styles.googleCard}>
          <View style={styles.googleHeader}>
            <View style={styles.googleTitleRow}>
              <Ionicons
                name="location-outline"
                size={15}
                color={tokens.colors.accent}
              />
              <Text style={styles.googleHeading} numberOfLines={1}>
                Google Maps · {data.googlePlace.name}
              </Text>
            </View>
            {data.googlePlace.openNow != null ? (
              <View
                style={[
                  styles.openPill,
                  !data.googlePlace.openNow && styles.closedPill,
                ]}
              >
                <Text
                  style={[
                    styles.openPillText,
                    !data.googlePlace.openNow && styles.closedPillText,
                  ]}
                >
                  {data.googlePlace.openNow ? 'Open now' : 'Closed'}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.googleMetaRow}>
            {data.googlePlace.rating != null ? (
              <Text style={styles.googleRating}>
                ★ {data.googlePlace.rating.toFixed(1)}
                {data.googlePlace.userRatingCount != null
                  ? ` (${formatCompact(data.googlePlace.userRatingCount)})`
                  : ''}
              </Text>
            ) : null}
            {data.googlePlace.priceLevel ? (
              <Text style={styles.googleMetaText}>
                {data.googlePlace.priceLevel}
              </Text>
            ) : null}
            {data.googlePlace.primaryType ? (
              <Text style={styles.googleMetaText}>
                {data.googlePlace.primaryType}
              </Text>
            ) : null}
          </View>

          {data.googlePlace.formattedAddress ? (
            <Text style={styles.blockBody}>
              {data.googlePlace.formattedAddress}
            </Text>
          ) : null}

          {data.googlePlace.editorialSummary ? (
            <Text style={styles.blockBody}>
              {data.googlePlace.editorialSummary}
            </Text>
          ) : null}

          {data.googlePlace.phoneNumber ? (
            <Text style={styles.blockBody}>
              Phone: {data.googlePlace.phoneNumber}
            </Text>
          ) : null}

          {data.googlePlace.topReview ? (
            <Text style={styles.reviewSnippet} numberOfLines={3}>
              “{data.googlePlace.topReview.text}” —{' '}
              {data.googlePlace.topReview.author}
            </Text>
          ) : null}

          <View style={styles.googleLinksRow}>
            {data.googlePlace.googleMapsUrl ? (
              <Pressable
                style={styles.linkBtn}
                onPress={() =>
                  data.googlePlace?.googleMapsUrl &&
                  Linking.openURL(data.googlePlace.googleMapsUrl)
                }
              >
                <Text style={styles.linkBtnText}>Open in Google Maps</Text>
              </Pressable>
            ) : null}
            {data.googlePlace.websiteUrl ? (
              <Pressable
                style={styles.linkBtn}
                onPress={() =>
                  data.googlePlace?.websiteUrl &&
                  Linking.openURL(data.googlePlace.websiteUrl)
                }
              >
                <Text style={styles.linkBtnText}>Website</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {extracted.promos.length > 0 ? (
        <View style={styles.promoBox}>
          <View style={styles.promoHeader}>
            <Ionicons
              name="pricetag-outline"
              size={14}
              color={tokens.colors.accent}
            />
            <Text style={styles.promoHeading}>Deals & Coupons Detected</Text>
          </View>
          {extracted.promos.map((promo, idx) => (
            <View key={`${idx}-${promo.summary}`} style={styles.promoItem}>
              <Text style={styles.promoSummary}>{promo.summary}</Text>
              <View style={styles.promoMetaRow}>
                {promo.code ? (
                  <View style={styles.codeBadge}>
                    <Text style={styles.codeBadgeText}>CODE: {promo.code}</Text>
                  </View>
                ) : null}
                {promo.validWindow ? (
                  <Text style={styles.promoWindow}>{promo.validWindow}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {extracted.menuItems.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>
            Extracted Menu & Prices ({extracted.menuItems.length})
          </Text>
          <View style={styles.menuList}>
            {extracted.menuItems.map((item, idx) => (
              <View key={`${idx}-${item.name}`} style={styles.menuRow}>
                <Text style={styles.menuName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.menuPrice}>{item.priceLabel}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {extracted.openingHours.length > 0 ||
      extracted.transit ||
      extracted.exactAddress ||
      data.locationName ||
      data.locationCompleteAddress ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Place Details</Text>
          {extracted.exactAddress ? (
            <Text style={styles.blockBody}>
              Address: {extracted.exactAddress}
            </Text>
          ) : data.locationCompleteAddress || data.locationName ? (
            <Text style={styles.blockBody}>
              Location:{' '}
              {data.locationCompleteAddress ||
                [data.locationName, data.locationCity]
                  .filter(Boolean)
                  .join(', ')}
            </Text>
          ) : null}
          {extracted.openingHours.length > 0 ? (
            <Text style={styles.blockBody}>
              Hours: {extracted.openingHours.join(' · ')}
            </Text>
          ) : null}
          {extracted.transit ? (
            <Text style={styles.blockBody}>Transit: {extracted.transit}</Text>
          ) : null}
        </View>
      ) : null}

      {extracted.taggedBrands.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Tagged Brand / Venue</Text>
          <View style={styles.tagsWrap}>
            {extracted.taggedBrands.map((brand) => (
              <View key={brand} style={styles.tagChip}>
                <Text style={styles.tagText}>{brand}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {data.caption ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Raw Caption</Text>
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
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  creatorName: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
    flexShrink: 1,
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
  googleCard: {
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    gap: 6,
  },
  googleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  googleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  googleHeading: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
    flexShrink: 1,
  },
  openPill: {
    backgroundColor: tokens.colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  closedPill: {
    backgroundColor: tokens.colors.dangerBg,
  },
  openPillText: {
    ...tokens.typography.micro,
    color: tokens.colors.success,
  },
  closedPillText: {
    color: tokens.colors.danger,
  },
  googleMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  googleRating: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    fontWeight: '600',
  },
  googleMetaText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  reviewSnippet: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
    fontStyle: 'italic',
  },
  googleLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  linkBtn: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: tokens.radius.sm,
  },
  linkBtnText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  promoBox: {
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    gap: 6,
  },
  promoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  promoHeading: {
    ...tokens.typography.micro,
    color: tokens.colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  promoItem: {
    gap: 4,
  },
  promoSummary: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  promoMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  codeBadge: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.sm,
  },
  codeBadgeText: {
    ...tokens.typography.micro,
    color: tokens.colors.accent,
  },
  promoWindow: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  menuList: {
    gap: 6,
    marginTop: 2,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  menuName: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    flex: 1,
  },
  menuPrice: {
    ...tokens.typography.micro,
    color: tokens.colors.accent,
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
