import React, { useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { CourseDetailContent } from '@/components/details/CourseDetailContent';
import { GeneralReelDetailContent } from '@/components/details/GeneralReelDetailContent';
import { ItineraryDetailContent } from '@/components/details/ItineraryDetailContent';
import { RecipeDetailContent } from '@/components/details/RecipeDetailContent';
import { ResourceDetailContent } from '@/components/details/ResourceDetailContent';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { StateView } from '@/components/StateView';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import {
  CATEGORY_LABELS,
  PlaceDetails,
  ReelCategory,
  ReelItem,
} from '@/types/reel';

const ALL_CATEGORIES: ReelCategory[] = [
  'place',
  'recipe',
  'course',
  'resource',
  'itinerary',
  'inspiration',
  'other',
];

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
  const router = useRouter();
  const { addMustTryDish, toggleMustTryDish, isMustTryDish } = useReelsStore();
  const [customDish, setCustomDish] = useState('');
  const gp = reel.orianeData?.googlePlace;
  const extracted = reel.orianeData?.extracted;
  const comments = reel.orianeData?.popularComments ?? [];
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

      {details.placeKind === 'restaurant' || menuRows.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Menu & Must-Try Dishes</Text>
            <Pressable
              onPress={() => router.push('/must-try')}
              hitSlop={6}
            >
              <Text style={styles.linkText}>View Must-Try List</Text>
            </Pressable>
          </View>
          {menuRows.length > 0 ? (
            menuRows.map((row, idx) => {
              const saved = isMustTryDish(reel.id, row.name);
              return (
                <View key={`${idx}-${row.name}`} style={styles.menuMustTryRow}>
                  <View style={styles.menuDishInfo}>
                    <Text style={styles.listLabel}>{row.name}</Text>
                    <Text style={styles.meta}>{row.price}</Text>
                  </View>
                  <Pressable
                    style={[
                      styles.mustTryBtn,
                      saved && styles.mustTryBtnSaved,
                    ]}
                    onPress={() =>
                      toggleMustTryDish({
                        reelId: reel.id,
                        placeName: details.placeName,
                        city: details.city,
                        dishName: row.name,
                        priceLabel: row.price,
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={
                      saved
                        ? `Remove ${row.name} from Must-Try list`
                        : `Add ${row.name} to Must-Try list`
                    }
                  >
                    <Ionicons
                      name={saved ? 'checkmark' : 'add'}
                      size={13}
                      color={
                        saved
                          ? tokens.colors.surface
                          : tokens.colors.textPrimary
                      }
                    />
                    <Text
                      style={[
                        styles.mustTryBtnText,
                        saved && styles.mustTryBtnTextSaved,
                      ]}
                    >
                      {saved ? 'Must-Try' : 'Add to Must-Try'}
                    </Text>
                  </Pressable>
                </View>
              );
            })
          ) : (
            <Text style={styles.meta}>
              No dish prices found in the caption — note any dish you saw in the
              reel below.
            </Text>
          )}
          <View style={styles.customDishRow}>
            <TextInput
              value={customDish}
              onChangeText={setCustomDish}
              placeholder="Note a must-try dish (e.g. Pistachio croissant)..."
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.customDishInput}
              returnKeyType="done"
              onSubmitEditing={() => {
                const dish = customDish.trim();
                if (!dish) return;
                addMustTryDish({
                  reelId: reel.id,
                  placeName: details.placeName,
                  city: details.city,
                  dishName: dish,
                  priceLabel: 'Noted from reel',
                });
                setCustomDish('');
              }}
            />
            <Pressable
              style={styles.addDishBtn}
              onPress={() => {
                const dish = customDish.trim();
                if (!dish) return;
                addMustTryDish({
                  reelId: reel.id,
                  placeName: details.placeName,
                  city: details.city,
                  dishName: dish,
                  priceLabel: 'Noted from reel',
                });
                setCustomDish('');
              }}
            >
              <Text style={styles.addDishBtnText}>Add</Text>
            </Pressable>
          </View>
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

      {comments.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>From the Comments</Text>
          {comments.slice(0, 4).map((c, idx) => (
            <View key={`pc-${idx}`} style={styles.commentBox}>
              {c.author ? <Text style={styles.meta}>@{c.author}</Text> : null}
              <Text style={styles.bodyText}>{c.text}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

export default function ReelDetailScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const router = useRouter();
  const { getReelById, recategorizeReel } = useReelsStore();
  const [showFolderPicker, setShowFolderPicker] = useState(false);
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
      <View style={styles.folderBanner}>
        <View style={styles.folderBannerRow}>
          <View style={styles.folderBannerLeft}>
            <Ionicons
              name={fresh === '1' ? 'checkmark-circle' : 'folder-outline'}
              size={15}
              color={
                fresh === '1'
                  ? tokens.colors.success
                  : tokens.colors.textSecondary
              }
            />
            <Text style={styles.folderBannerText}>
              {fresh === '1' ? 'Saved to ' : 'Folder: '}
              <Text style={styles.folderBannerBold}>
                {CATEGORY_LABELS[reel.category]}
              </Text>
            </Text>
          </View>
          <Pressable
            onPress={() => setShowFolderPicker((v) => !v)}
            style={styles.moveBtn}
          >
            <Text style={styles.moveBtnText}>
              {showFolderPicker ? 'Done' : 'Move folder'}
            </Text>
          </Pressable>
        </View>
        {showFolderPicker ? (
          <View style={styles.folderChipRow}>
            {ALL_CATEGORIES.map((cat) => {
              const active = reel.category === cat;
              return (
                <Pressable
                  key={cat}
                  style={[
                    styles.folderChip,
                    active && styles.folderChipActive,
                  ]}
                  onPress={() => {
                    recategorizeReel(reel.id, cat);
                    setShowFolderPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.folderChipText,
                      active && styles.folderChipTextActive,
                    ]}
                  >
                    {CATEGORY_LABELS[cat]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {reel.details.kind === 'place' ? (
        <PlaceDetailContent reel={reel} details={reel.details} />
      ) : reel.details.kind === 'recipe' ? (
        <RecipeDetailContent reel={reel} details={reel.details} />
      ) : reel.details.kind === 'course' ? (
        <CourseDetailContent reel={reel} details={reel.details} />
      ) : reel.details.kind === 'resource' ? (
        <ResourceDetailContent reel={reel} details={reel.details} />
      ) : reel.details.kind === 'itinerary' ? (
        <ItineraryDetailContent reel={reel} details={reel.details} />
      ) : (
        <GeneralReelDetailContent reel={reel} details={reel.details} />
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
  linkText: {
    ...tokens.typography.caption,
    color: tokens.colors.accent,
    fontWeight: '600',
  },
  menuMustTryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.surfaceMuted,
  },
  menuDishInfo: {
    flex: 1,
    gap: 2,
  },
  mustTryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  mustTryBtnSaved: {
    backgroundColor: tokens.colors.success,
    borderColor: tokens.colors.success,
  },
  mustTryBtnText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  mustTryBtnTextSaved: {
    color: tokens.colors.surface,
  },
  customDishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  customDishInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.spacing.sm,
    height: 36,
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    backgroundColor: tokens.colors.background,
  },
  addDishBtn: {
    backgroundColor: tokens.colors.accent,
    paddingHorizontal: tokens.spacing.md,
    height: 36,
    borderRadius: tokens.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addDishBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.textOnAccent,
    fontWeight: '600',
  },
  commentBox: {
    padding: tokens.spacing.sm,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.surfaceMuted,
    gap: 2,
  },
  folderBanner: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 10,
    gap: tokens.spacing.sm,
  },
  folderBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
  },
  folderBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  folderBannerText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  folderBannerBold: {
    color: tokens.colors.textPrimary,
    fontWeight: '700',
  },
  moveBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  moveBtnText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  folderChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  folderChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.background,
  },
  folderChipActive: {
    backgroundColor: tokens.colors.accent,
    borderColor: tokens.colors.accent,
  },
  folderChipText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  folderChipTextActive: {
    color: tokens.colors.textOnAccent,
  },
});
