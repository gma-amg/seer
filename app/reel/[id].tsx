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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { StateView } from '@/components/StateView';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import { PlaceDetails, ReelItem } from '@/types/reel';

const SCREEN_BY_CATEGORY = {
  recipe: 'Screen 3: Recipe Detail (ingredients + UAE delivery prices)',
  course: 'Screen 4: Course / Skills Detail (courses + links)',
  place: 'Screen 5: Place / Restaurant / Hotel Detail',
  itinerary: 'Screen 6: Itinerary Detail (day-by-day stops + map)',
} as const;

function formatCompact(n: number | null | undefined): string {
  if (n == null) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function PlaceDetailContent({
  reel,
  details,
}: {
  reel: ReelItem;
  details: PlaceDetails;
}) {
  const gp = reel.orianeData?.googlePlace;
  const extracted = reel.orianeData?.extracted;
  const thumb = reel.orianeData?.thumbnailMediaUrl;
  const hasKnownLocation = Boolean(
    gp?.googleMapsUrl ||
      (details.latitude != null && details.longitude != null) ||
      (details.placeName !== 'Saved Reel' &&
        details.area !== 'Saved manually' &&
        details.googleMapsUrl),
  );
  const mapsUrl = hasKnownLocation
    ? gp?.googleMapsUrl || details.googleMapsUrl
    : null;

  const menuRows: { name: string; price: string }[] =
    details.menuHighlights && details.menuHighlights.length > 0
      ? details.menuHighlights.map((m) => ({
          name: m.item,
          price: `AED ${m.priceAed}`,
        }))
      : (extracted?.menuItems ?? []).map((m) => ({
          name: m.name,
          price: m.priceLabel,
        }));

  const hoursLines =
    gp?.weekdayHours && gp.weekdayHours.length > 0
      ? gp.weekdayHours
      : (extracted?.openingHours ?? []);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.heroRow}>
          {thumb ? (
            <Image
              source={{ uri: thumb }}
              style={styles.heroThumb}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.heroMeta}>
            <View style={styles.badgeRow}>
              <CategoryBadge category={reel.category} />
              {gp?.openNow != null ? (
                <View
                  style={[
                    styles.statusPill,
                    !gp.openNow && styles.statusPillClosed,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      !gp.openNow && styles.statusPillTextClosed,
                    ]}
                  >
                    {gp.openNow ? 'Open now' : 'Closed'}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.title}>{details.placeName}</Text>
            <Text style={styles.meta}>
              {gp?.rating != null
                ? `★ ${gp.rating.toFixed(1)}${
                    gp.userRatingCount != null
                      ? ` (${formatCompact(gp.userRatingCount)})`
                      : ''
                  } · `
                : ''}
              {gp?.priceLevel
                ? `${gp.priceLevel} · `
                : details.averageSpendAed
                  ? `~AED ${details.averageSpendAed}/person · `
                  : details.nightlyRateAed
                    ? `from AED ${details.nightlyRateAed}/night · `
                    : ''}
              {reel.creatorHandle}
            </Text>
          </View>
        </View>

        <Text style={styles.addressText}>
          {gp?.formattedAddress ||
            extracted?.exactAddress ||
            `${details.area}, ${details.city}`}
        </Text>

        {gp?.editorialSummary ? (
          <Text style={styles.bodyText}>{gp.editorialSummary}</Text>
        ) : reel.summary ? (
          <Text style={styles.bodyText}>{reel.summary}</Text>
        ) : null}

        <View style={styles.actionRow}>
          {mapsUrl ? (
            <Pressable
              style={styles.primaryBtn}
              onPress={() => Linking.openURL(mapsUrl)}
            >
              <Ionicons
                name="navigate-outline"
                size={15}
                color={tokens.colors.surface}
              />
              <Text style={styles.primaryBtnText}>Google Maps</Text>
            </Pressable>
          ) : null}
          {gp?.phoneNumber ? (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => Linking.openURL(`tel:${gp.phoneNumber}`)}
            >
              <Ionicons
                name="call-outline"
                size={15}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.secondaryBtnText}>Call</Text>
            </Pressable>
          ) : null}
          {gp?.websiteUrl ? (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => gp.websiteUrl && Linking.openURL(gp.websiteUrl)}
            >
              <Ionicons
                name="globe-outline"
                size={15}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.secondaryBtnText}>Website</Text>
            </Pressable>
          ) : null}
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => Linking.openURL(reel.sourceUrl)}
          >
            <Ionicons
              name="play-circle-outline"
              size={15}
              color={tokens.colors.textPrimary}
            />
            <Text style={styles.secondaryBtnText}>Reel</Text>
          </Pressable>
        </View>
      </View>

      {extracted && extracted.promos.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Deals & Coupons</Text>
          {extracted.promos.map((promo, idx) => (
            <View key={`${idx}-${promo.summary}`} style={styles.promoItem}>
              <Text style={styles.bodyText}>{promo.summary}</Text>
              {promo.code || promo.validWindow ? (
                <Text style={styles.meta}>
                  {[
                    promo.code ? `Code: ${promo.code}` : null,
                    promo.validWindow,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {menuRows.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Menu Highlights</Text>
          {menuRows.map((row, idx) => (
            <View key={`${idx}-${row.name}`} style={styles.listRow}>
              <Text style={styles.listLabel}>{row.name}</Text>
              <Text style={styles.listValue}>{row.price}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {details.bookingLinks && details.bookingLinks.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Booking Prices & Availability</Text>
          {details.bookingLinks.map((b) => (
            <Pressable
              key={b.provider}
              style={styles.bookingRow}
              onPress={() => Linking.openURL(b.url)}
            >
              <View style={styles.bookingInfo}>
                <Text style={styles.listLabel}>{b.provider}</Text>
                <Text style={styles.meta}>{b.availabilityNote}</Text>
              </View>
              <Text style={styles.listValue}>AED {b.priceAed}/night</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {hoursLines.length > 0 || extracted?.transit || gp?.phoneNumber ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Hours & Info</Text>
          {gp?.phoneNumber ? (
            <Text style={styles.bodyText}>Phone: {gp.phoneNumber}</Text>
          ) : null}
          {extracted?.transit ? (
            <Text style={styles.bodyText}>Transit: {extracted.transit}</Text>
          ) : null}
          {hoursLines.map((line, idx) => (
            <Text key={`${idx}-${line}`} style={styles.meta}>
              {line}
            </Text>
          ))}
        </View>
      ) : null}

      {gp?.topReview ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Top Google Review</Text>
          <Text style={styles.bodyText}>“{gp.topReview.text}”</Text>
          <Text style={styles.meta}>
            — {gp.topReview.author}
            {gp.topReview.rating != null ? ` · ★ ${gp.topReview.rating}` : ''}
          </Text>
        </View>
      ) : null}
    </>
  );
}

export default function ReelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getReelById } = useReelsStore();
  const reel = id ? getReelById(id) : undefined;

  if (!reel) {
    return (
      <View style={styles.container}>
        <StateView
          variant="error"
          title="Reel not found"
          actionLabel="Back to Vault"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      {reel.details.kind === 'place' ? (
        <PlaceDetailContent reel={reel} details={reel.details} />
      ) : (
        <View style={styles.card}>
          <CategoryBadge category={reel.category} />
          <Text style={styles.title}>{reel.title}</Text>
          <Text style={styles.meta}>
            {reel.creatorHandle} · {reel.highlightMeta}
          </Text>
          <Text style={styles.bodyText}>
            Next up for this category: {SCREEN_BY_CATEGORY[reel.category]}.
          </Text>
        </View>
      )}

      {reel.orianeData ? (
        <OrianeDataPreview
          data={reel.orianeData}
          creatorHandle={reel.creatorHandle}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  container: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
    gap: tokens.spacing.md,
  },
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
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
  heroMeta: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusPill: {
    backgroundColor: tokens.colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  statusPillClosed: {
    backgroundColor: tokens.colors.dangerBg,
  },
  statusPillText: {
    ...tokens.typography.micro,
    color: tokens.colors.success,
  },
  statusPillTextClosed: {
    color: tokens.colors.danger,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  addressText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  bodyText: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: tokens.colors.accent,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 9,
    borderRadius: tokens.radius.sm,
  },
  primaryBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.surface,
    fontWeight: '600',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 9,
    borderRadius: tokens.radius.sm,
  },
  secondaryBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  promoItem: {
    backgroundColor: tokens.colors.surfaceMuted,
    padding: tokens.spacing.sm,
    borderRadius: tokens.radius.sm,
    gap: 2,
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    paddingVertical: 4,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
  listLabel: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    flex: 1,
  },
  listValue: {
    ...tokens.typography.caption,
    color: tokens.colors.accent,
    fontWeight: '600',
  },
  bookingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.sm,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.sm,
  },
  bookingInfo: {
    flex: 1,
    gap: 2,
  },
});
