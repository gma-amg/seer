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
import { CourseDetailContent } from '@/components/details/CourseDetailContent';
import { ItineraryDetailContent } from '@/components/details/ItineraryDetailContent';
import { RecipeDetailContent } from '@/components/details/RecipeDetailContent';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { StateView } from '@/components/StateView';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import { PlaceDetails, ReelItem } from '@/types/reel';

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
  const thumb = gp?.photos?.[0] ?? reel.orianeData?.thumbnailMediaUrl;
  const galleryPhotos = Array.from(
    new Set(
      [
        ...(gp?.photos ?? []),
        ...(reel.orianeData?.thumbnailMediaUrl
          ? [reel.orianeData.thumbnailMediaUrl]
          : []),
      ].filter(Boolean),
    ),
  );
  const amenities = gp?.amenities ?? [];
  const primaryBookingUrl =
    details.bookingLinks?.[0]?.url ||
    (gp?.reservable ? gp.websiteUrl || gp.googleMapsUrl : null);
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
          {primaryBookingUrl ? (
            <Pressable
              style={styles.bookBtn}
              onPress={() => Linking.openURL(primaryBookingUrl)}
            >
              <Ionicons
                name="calendar-outline"
                size={15}
                color={tokens.colors.surface}
              />
              <Text style={styles.primaryBtnText}>
                {details.placeKind === 'hotel' ? 'Book Stay' : 'Reserve'}
              </Text>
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
              <Text style={styles.secondaryBtnText}>Reel</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {galleryPhotos.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <Text style={styles.meta}>
              {galleryPhotos.length} · Swipe to browse
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photoStrip}
          >
            {galleryPhotos.map((uri, idx) => (
              <Image
                key={`${idx}-${uri}`}
                source={{ uri }}
                style={styles.galleryPhoto}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
          {gp?.photoAttributions && gp.photoAttributions.length > 0 ? (
            <Text style={styles.meta} numberOfLines={2}>
              Photos via Google · {gp.photoAttributions.slice(0, 4).join(', ')}
            </Text>
          ) : null}
        </View>
      ) : null}

      {amenities.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Amenities & Highlights</Text>
          <View style={styles.amenityRow}>
            {amenities.map((item) => (
              <View key={item} style={styles.amenityChip}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={13}
                  color={tokens.colors.success}
                />
                <Text style={styles.amenityChipText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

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
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Booking Prices & Availability</Text>
            <Text style={styles.meta}>Tap to book</Text>
          </View>
          {details.bookingLinks.map((b) => (
            <Pressable
              key={b.provider}
              style={({ pressed }) => [
                styles.bookingRow,
                pressed && styles.bookingRowPressed,
              ]}
              onPress={() => Linking.openURL(b.url)}
              accessibilityRole="button"
              accessibilityLabel={`Book on ${b.provider}, AED ${b.priceAed} per night, ${b.availabilityNote}`}
            >
              <View style={styles.bookingInfo}>
                <Text style={styles.listLabel}>{b.provider}</Text>
                <Text style={styles.meta}>{b.availabilityNote}</Text>
              </View>
              <View style={styles.bookingRight}>
                <Text style={styles.listValue}>AED {b.priceAed}/night</Text>
                <View style={styles.bookPill}>
                  <Text style={styles.bookPillText}>Book</Text>
                  <Ionicons
                    name="open-outline"
                    size={11}
                    color={tokens.colors.surface}
                  />
                </View>
              </View>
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
      ) : reel.details.kind === 'recipe' ? (
        <RecipeDetailContent reel={reel} details={reel.details} />
      ) : reel.details.kind === 'course' ? (
        <CourseDetailContent reel={reel} details={reel.details} />
      ) : (
        <ItineraryDetailContent reel={reel} details={reel.details} />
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
    borderColor: tokens.colors.borderStrong,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.background,
  },
  bookingRowPressed: {
    opacity: 0.78,
  },
  bookingInfo: {
    flex: 1,
    gap: 2,
  },
  bookingRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: tokens.colors.success,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 9,
    borderRadius: tokens.radius.sm,
  },
  bookPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: tokens.colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
  },
  bookPillText: {
    ...tokens.typography.micro,
    color: tokens.colors.surface,
    fontWeight: '600',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  photoStrip: {
    gap: tokens.spacing.sm,
    paddingVertical: 2,
  },
  galleryPhoto: {
    width: 196,
    height: 132,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  amenityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  amenityChipText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
});
