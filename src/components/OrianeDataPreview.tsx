import React from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { SecondaryButton } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { tokens } from '@/theme/tokens';
import { OrianeMetadata } from '@/types/reel';
import { formatCompact } from '@/utils/format';

interface OrianeDataPreviewProps {
  data: OrianeMetadata;
  creatorHandle: string;
}

/**
 * Everything Seer pulled out of the reel: Oriane fields plus extracted
 * promos, menu prices, hours, transit, tagged brands and Google Places data.
 */
export function OrianeDataPreview({ data, creatorHandle }: OrianeDataPreviewProps) {
  const { extracted } = data;
  const gp = data.googlePlace;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionHeading}>What Seer read</Text>
        <View style={styles.sourcePill}>
          <Text style={styles.sourcePillText}>
            {data.source === 'oriane_search' ? 'Indexed' : 'Live acquired'}
            {data.durationSeconds != null ? ` · ${data.durationSeconds}s` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.topRow}>
        {data.thumbnailMediaUrl ? (
          <Image source={{ uri: data.thumbnailMediaUrl }} style={styles.thumb} resizeMode="cover" />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Icon name="play" size={22} color={tokens.colors.muted} />
          </View>
        )}
        <View style={styles.creatorCol}>
          <View style={styles.creatorNameRow}>
            {data.profilePictureUrl ? (
              <Image source={{ uri: data.profilePictureUrl }} style={styles.avatar} resizeMode="cover" />
            ) : null}
            <Text style={styles.creatorName} numberOfLines={1}>
              {data.profileDisplayName || creatorHandle}
            </Text>
            {data.profileVerified ? <Icon name="verified" size={14} color={tokens.colors.cobalt} /> : null}
          </View>
          <Text style={styles.creatorHandle} numberOfLines={1}>
            {creatorHandle}
            {data.profileFollowersCount != null
              ? ` · ${formatCompact(data.profileFollowersCount)} followers`
              : ''}
          </Text>
          <View style={styles.metricsRow}>
            <Text style={styles.metricText}>{formatCompact(data.viewsCount)} views</Text>
            <Text style={styles.metricText}>{formatCompact(data.likesCount)} likes</Text>
            <Text style={styles.metricText}>{formatCompact(data.commentsCount)} comments</Text>
          </View>
        </View>
      </View>

      {gp ? (
        <View style={styles.subCard}>
          <View style={styles.subHeader}>
            <Icon name="pin" size={15} color={tokens.colors.cobalt} />
            <Text style={styles.subHeading} numberOfLines={1}>
              Google Maps · {gp.name}
            </Text>
            {gp.openNow != null ? <OpenStatus open={gp.openNow} /> : null}
          </View>
          <View style={styles.metaRow}>
            {gp.rating != null ? (
              <Text style={styles.rating}>
                ★ {gp.rating.toFixed(1)}
                {gp.userRatingCount != null ? ` (${formatCompact(gp.userRatingCount)})` : ''}
              </Text>
            ) : null}
            {gp.priceLevel ? <Text style={styles.metricText}>{gp.priceLevel}</Text> : null}
            {gp.primaryType ? <Text style={styles.metricText}>{gp.primaryType}</Text> : null}
          </View>
          {gp.formattedAddress ? <Text style={styles.blockBody}>{gp.formattedAddress}</Text> : null}
          {gp.editorialSummary ? <Text style={styles.blockBody}>{gp.editorialSummary}</Text> : null}
          {gp.phoneNumber ? <Text style={styles.blockBody}>Phone: {gp.phoneNumber}</Text> : null}
          {gp.topReview ? (
            <Text style={styles.review} numberOfLines={3}>
              “{gp.topReview.text}” — {gp.topReview.author}
            </Text>
          ) : null}
          <View style={styles.linksRow}>
            {gp.googleMapsUrl ? (
              <SecondaryButton
                compact
                label="Open in Google Maps"
                icon="navigate"
                onPress={() => gp.googleMapsUrl && Linking.openURL(gp.googleMapsUrl)}
              />
            ) : null}
            {gp.websiteUrl ? (
              <SecondaryButton
                compact
                label="Website"
                icon="globe"
                onPress={() => gp.websiteUrl && Linking.openURL(gp.websiteUrl)}
              />
            ) : null}
          </View>
        </View>
      ) : null}

      {extracted.promos.length > 0 ? (
        <View style={[styles.subCard, styles.promoCard]}>
          <View style={styles.subHeader}>
            <Icon name="tag" size={15} color={tokens.colors.tomato} />
            <Text style={styles.subHeading}>Deals & coupons spotted</Text>
          </View>
          {extracted.promos.map((promo, idx) => (
            <View key={`${idx}-${promo.summary}`} style={styles.promoItem}>
              <Text style={styles.blockBody}>{promo.summary}</Text>
              {promo.code || promo.validWindow ? (
                <View style={styles.metaRow}>
                  {promo.code ? (
                    <View style={styles.codeBadge}>
                      <Text style={styles.codeBadgeText}>CODE {promo.code}</Text>
                    </View>
                  ) : null}
                  {promo.validWindow ? <Text style={styles.metricText}>{promo.validWindow}</Text> : null}
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {extracted.menuItems.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Menu & prices ({extracted.menuItems.length})</Text>
          {extracted.menuItems.map((item, idx) => (
            <View key={`${idx}-${item.name}`} style={styles.menuRow}>
              <Text style={styles.menuName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.menuPrice}>{item.priceLabel}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {extracted.openingHours.length > 0 ||
      extracted.transit ||
      extracted.exactAddress ||
      data.locationName ||
      data.locationCompleteAddress ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Place details</Text>
          {extracted.exactAddress ? (
            <Text style={styles.blockBody}>Address: {extracted.exactAddress}</Text>
          ) : data.locationCompleteAddress || data.locationName ? (
            <Text style={styles.blockBody}>
              Location:{' '}
              {data.locationCompleteAddress ||
                [data.locationName, data.locationCity].filter(Boolean).join(', ')}
            </Text>
          ) : null}
          {extracted.openingHours.length > 0 ? (
            <Text style={styles.blockBody}>Hours: {extracted.openingHours.join(' · ')}</Text>
          ) : null}
          {extracted.transit ? <Text style={styles.blockBody}>Transit: {extracted.transit}</Text> : null}
        </View>
      ) : null}

      {extracted.taggedBrands.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Tagged brand / venue</Text>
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
          <Text style={styles.blockLabel}>Caption</Text>
          <Text style={styles.blockBody} numberOfLines={4}>
            {data.caption}
          </Text>
        </View>
      ) : null}

      {data.transcript ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Audio transcript</Text>
          <Text style={styles.blockBody} numberOfLines={4}>
            {data.transcript}
          </Text>
        </View>
      ) : null}

      {data.onScreenText.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>On-screen text ({data.onScreenText.length})</Text>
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
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.card,
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    ...tokens.typography.title,
    color: tokens.colors.ink,
  },
  sourcePill: {
    backgroundColor: tokens.colors.butterTint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
  },
  sourcePillText: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
  topRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  thumb: {
    width: 64,
    height: 84,
    borderRadius: tokens.radius.thumb,
    backgroundColor: tokens.colors.surface2,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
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
    backgroundColor: tokens.colors.surface2,
  },
  creatorName: {
    ...tokens.typography.cardTitle,
    fontSize: 15,
    color: tokens.colors.ink,
    flexShrink: 1,
  },
  creatorHandle: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
  metricText: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  subCard: {
    backgroundColor: tokens.colors.surface2,
    borderRadius: tokens.radius.md,
    padding: 14,
    gap: 6,
  },
  promoCard: {
    backgroundColor: tokens.colors.category.recipe.well,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subHeading: {
    ...tokens.typography.smallMedium,
    color: tokens.colors.ink,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  rating: {
    ...tokens.typography.captionMedium,
    color: tokens.colors.ink,
  },
  review: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
    fontStyle: 'italic',
  },
  linksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  promoItem: {
    gap: 4,
  },
  codeBadge: {
    borderWidth: 1,
    borderColor: tokens.colors.tomato,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.white,
  },
  codeBadgeText: {
    ...tokens.typography.tag,
    color: tokens.colors.tomato,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  menuName: {
    ...tokens.typography.small,
    color: tokens.colors.ink,
    flex: 1,
  },
  menuPrice: {
    ...tokens.typography.smallMedium,
    color: tokens.colors.ink,
  },
  block: {
    gap: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.hairline,
  },
  blockLabel: {
    ...tokens.typography.captionMedium,
    color: tokens.colors.muted,
  },
  blockBody: {
    ...tokens.typography.small,
    color: tokens.colors.ink,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    maxWidth: '100%',
  },
  tagText: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
});
