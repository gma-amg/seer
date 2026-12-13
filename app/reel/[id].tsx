import React, { useMemo, useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { RecipeDetailContent } from '@/components/details/RecipeDetailContent';
import {
  ResourceDetailContent,
  ResourceMediaPill,
} from '@/components/details/ResourceDetailContent';
import { GeneralReelDetailContent } from '@/components/details/GeneralReelDetailContent';
import { StateView } from '@/components/StateView';
import { CircleButton, PressScale, PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { EyeE } from '@/components/ui/EyeE';
import { Icon } from '@/components/ui/Icon';
import { RisoTile } from '@/components/ui/Riso';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { Tag } from '@/components/ui/Tag';
import { VaultMap } from '@/components/VaultMap';
import { useReelsStore } from '@/context/ReelsContext';
import { COLLECTION_META, COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { artForReel, courseKind } from '@/utils/saveArt';
import {
  CourseDetails,
  ItineraryDetails,
  PlaceDetails,
  ReelCategory,
  ReelItem,
  RESOURCE_TYPE_LABELS,
} from '@/types/reel';
import { formatAed, formatCompact, platformLabel } from '@/utils/format';
import { extractMapPins } from '@/utils/mapPins';

export default function ReelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getReelById, recategorizeReel } = useReelsStore();
  const reel = id ? getReelById(id) : undefined;
  const [loved, setLoved] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!reel) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StateView
          variant="error"
          title="Not in your scrapbook yet."
          description="This save may have been removed."
          actionLabel="Back home"
          onAction={() => router.replace('/')}
        />
      </SafeAreaView>
    );
  }

  const theme = tokens.colors.category[reel.category];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: theme.well }]}>
          <RisoTile art={artForReel(reel)} width="100%" height="100%" style={StyleSheet.absoluteFill} />
          <CircleButton icon="back" accessibilityLabel="Go back" onPress={goBack} style={styles.heroLeft} />
          <CircleButton
            icon="heart"
            filled={loved}
            iconColor={loved ? tokens.colors.tomato : undefined}
            accessibilityLabel={loved ? 'Unfavourite' : 'Favourite'}
            accessibilityState={{ selected: loved }}
            onPress={() => setLoved((v) => !v)}
            style={styles.heroRight}
          />
        </View>

        <View style={styles.body}>
          <View style={styles.chips}>
            {reel.details.kind === 'resource' ? (
              <ResourceMediaPill mediaType={reel.details.mediaType} />
            ) : null}
            <Tag label={courseKind(reel)?.label ?? COLLECTION_META[reel.category].singular} category={reel.category} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {reel.title}
          </Text>
          <Text style={styles.byline}>
            by {reel.creatorHandle} ·{' '}
            {reel.isDemoSeed ? (
              'demo sample'
            ) : (
              <Text
                style={styles.link}
                accessibilityRole="link"
                onPress={() => Linking.openURL(reel.sourceUrl)}
              >
                open original
              </Text>
            )}
          </Text>

          <MetaChips reel={reel} />

          {reel.orianeIndexed ? (
            <View style={styles.seerRead}>
              <EyeE size={18} catchlight={false} />
              <Text style={styles.seerReadText}>Seer read this from {platformLabel(reel.platform)}</Text>
            </View>
          ) : null}

          <Text style={styles.summary}>{reel.summary}</Text>

          {reel.details.kind === 'recipe' ? (
            <RecipeDetailContent reel={reel} details={reel.details} />
          ) : null}
          {reel.details.kind === 'place' ? <PlaceBody reel={reel} details={reel.details} /> : null}
          {reel.details.kind === 'course' ? <CourseBody details={reel.details} kind={courseKind(reel)} /> : null}
          {reel.details.kind === 'itinerary' ? <ItineraryBody reel={reel} details={reel.details} /> : null}
          {reel.details.kind === 'resource' ? (
            <ResourceDetailContent reel={reel} details={reel.details} />
          ) : null}
          {reel.details.kind === 'inspiration' || reel.details.kind === 'other' ? (
            <GeneralReelDetailContent reel={reel} details={reel.details} />
          ) : null}

          <View style={styles.section}>
            <SectionHeader title="Move to folder" />
            <View style={styles.chips}>
              {COLLECTION_ORDER.map((cat: ReelCategory) => {
                const active = reel.category === cat;
                return (
                  <PressScale
                    key={cat}
                    onPress={() => {
                      if (!active) recategorizeReel(reel.id, cat);
                    }}
                  >
                    <Tag
                      label={COLLECTION_META[cat].tag}
                      category={active ? cat : undefined}
                      size="md"
                    />
                  </PressScale>
                );
              })}
            </View>
          </View>

          {reel.orianeData ? (
            <View style={styles.section}>
              <OrianeDataPreview data={reel.orianeData} creatorHandle={reel.creatorHandle} />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaChips({ reel }: { reel: ReelItem }) {
  const d = reel.details;
  const chips: string[] = [];
  if (d.kind === 'recipe') {
    chips.push(`${d.prepMinutes} min prep`, `${d.ingredients.length} ingredients`);
  } else if (d.kind === 'place') {
    chips.push(d.area, d.city);
    if (d.averageSpendAed) chips.push(`~${formatAed(d.averageSpendAed)} pp`);
    if (d.nightlyRateAed) chips.push(`from ${formatAed(d.nightlyRateAed)}/night`);
  } else if (d.kind === 'course') {
    const kind = courseKind(reel);
    chips.push(d.topic);
    if (!kind || d.courses.length) chips.push(`${d.courses.length} ${kind ? kind.items.toLowerCase() : 'courses'}`);
  } else if (d.kind === 'resource') {
    chips.push(RESOURCE_TYPE_LABELS[d.mediaType]);
    if (d.topic.toLowerCase() !== RESOURCE_TYPE_LABELS[d.mediaType].toLowerCase()) chips.push(d.topic);
    if (d.resources.length) chips.push(`${d.resources.length} ${d.resources.length === 1 ? 'item' : 'items'}`);
  } else if (d.kind === 'inspiration') {
    if (d.theme) chips.push(d.theme);
    if (d.tags.length > 0) chips.push(...d.tags.slice(0, 2));
  } else if (d.kind === 'other') {
    if (d.tags.length > 0) chips.push(...d.tags.slice(0, 3));
  } else {
    chips.push(
      d.destination,
      `${d.daysCount} ${d.daysCount === 1 ? 'day' : 'days'}`,
      `${d.stops.length} stops`,
      d.estimatedBudgetAed > 0 ? `~${formatAed(d.estimatedBudgetAed)}` : 'Budget TBD',
    );
  }
  return (
    <View style={styles.chips}>
      {chips.map((c) => (
        <Tag key={c} label={c} size="md" />
      ))}
    </View>
  );
}

function PlaceBody({ reel, details }: { reel: ReelItem; details: PlaceDetails }) {
  const gp = reel.orianeData?.googlePlace;
  const extracted = reel.orianeData?.extracted;
  const galleryPhotos = Array.from(
    new Set(
      [...(gp?.photos ?? []), ...(reel.orianeData?.thumbnailMediaUrl ? [reel.orianeData.thumbnailMediaUrl] : [])].filter(Boolean),
    ),
  );
  const amenities = gp?.amenities ?? [];
  const primaryBookingUrl = details.bookingLinks?.[0]?.url || (gp?.reservable ? gp.websiteUrl || gp.googleMapsUrl : null);
  const hasKnownLocation = Boolean(
    gp?.googleMapsUrl ||
      (details.latitude != null && details.longitude != null) ||
      (details.placeName !== 'Saved Reel' &&
        details.area !== 'Saved manually' &&
        details.googleMapsUrl),
  );
  const mapsUrl = hasKnownLocation ? gp?.googleMapsUrl || details.googleMapsUrl : null;
  const address = gp?.formattedAddress || extracted?.exactAddress || `${details.area}, ${details.city}`;

  const menuRows: { name: string; price: string }[] =
    details.menuHighlights && details.menuHighlights.length > 0
      ? details.menuHighlights.map((m) => ({ name: m.item, price: formatAed(m.priceAed) }))
      : (extracted?.menuItems ?? []).map((m) => ({ name: m.name, price: m.priceLabel }));

  const hoursLines =
    gp?.weekdayHours && gp.weekdayHours.length > 0 ? gp.weekdayHours : (extracted?.openingHours ?? []);

  return (
    <>
      {gp?.rating != null || gp?.openNow != null ? (
        <View style={styles.ratingRow}>
          {gp?.rating != null ? (
            <Text style={styles.price}>
              ★ {gp.rating.toFixed(1)}
              {gp.userRatingCount != null ? (
                <Text style={styles.muted}> ({formatCompact(gp.userRatingCount)} reviews)</Text>
              ) : null}
            </Text>
          ) : null}
          {gp?.openNow != null ? <OpenStatus open={gp.openNow} /> : null}
        </View>
      ) : null}

      <View style={styles.addressRow}>
        <Icon name="pin" size={16} color={tokens.colors.cobalt} />
        <Text style={[styles.byline, styles.flex]}>{address}</Text>
      </View>

      {gp?.editorialSummary ? <Text style={styles.summary}>{gp.editorialSummary}</Text> : null}

      <View style={styles.actionRow}>
        {mapsUrl ? (
          <PrimaryButton compact label="Google Maps" icon="navigate" onPress={() => Linking.openURL(mapsUrl)} />
        ) : null}
        {primaryBookingUrl ? (
          <PrimaryButton
            compact
            label={details.placeKind === 'hotel' ? 'Book stay' : 'Reserve'}
            icon="clock"
            onPress={() => Linking.openURL(primaryBookingUrl)}
          />
        ) : null}
        {gp?.phoneNumber ? (
          <SecondaryButton
            compact
            label="Call"
            icon="phone"
            onPress={() => Linking.openURL(`tel:${gp.phoneNumber}`)}
          />
        ) : null}
        {gp?.websiteUrl ? (
          <SecondaryButton
            compact
            label="Website"
            icon="globe"
            onPress={() => gp.websiteUrl && Linking.openURL(gp.websiteUrl)}
          />
        ) : null}
        {!reel.isDemoSeed ? (
          <SecondaryButton compact label="Reel" icon="play" onPress={() => Linking.openURL(reel.sourceUrl)} />
        ) : null}
      </View>

      {galleryPhotos.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Photos" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoStrip}>
            {galleryPhotos.map((uri, idx) => (
              <Image key={`${idx}-${uri}`} source={{ uri }} style={styles.galleryPhoto} resizeMode="cover" />
            ))}
          </ScrollView>
          {gp?.photoAttributions?.length ? (
            <Text style={styles.caption} numberOfLines={2}>
              Photos via Google · {gp.photoAttributions.slice(0, 4).join(', ')}
            </Text>
          ) : null}
        </View>
      ) : null}

      {amenities.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Good to know" />
          <View style={styles.chips}>
            {amenities.map((item) => (
              <Tag key={item} label={item} size="md" />
            ))}
          </View>
        </View>
      ) : null}

      {extracted && extracted.promos.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Deals & coupons" />
          <View style={styles.promoList}>
            {extracted.promos.map((promo, idx) => (
              <View key={`${idx}-${promo.summary}`} style={styles.promoCard}>
                <Icon name="tag" size={16} color={tokens.colors.tomato} />
                <View style={styles.flex}>
                  <Text style={styles.ingredientName}>{promo.summary}</Text>
                  {promo.code || promo.validWindow ? (
                    <Text style={styles.caption}>
                      {[promo.code ? `Code ${promo.code}` : null, promo.validWindow].filter(Boolean).join(' · ')}
                    </Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <PlaceMenuSection reel={reel} details={details} menuRows={menuRows} />

      {details.bookingLinks?.length ? (
        <View style={styles.section}>
          <SectionHeader title="Where to book" />
          {details.bookingLinks.map((b, idx) => (
            <PressScale
              key={b.provider}
              onPress={() => Linking.openURL(b.url)}
              style={[styles.listRow, idx > 0 && styles.hairlineTop]}
              accessibilityRole="link"
              accessibilityLabel={`Book on ${b.provider}, ${formatAed(b.priceAed)} per night, ${b.availabilityNote}`}
            >
              <View style={styles.flex}>
                <Text style={styles.ingredientName}>{b.provider}</Text>
                <Text style={styles.caption}>{b.availabilityNote}</Text>
              </View>
              <Text style={styles.price}>{formatAed(b.priceAed)}/night</Text>
              <View style={styles.bookPill}>
                <Text style={styles.bookPillText}>Book</Text>
                <Icon name="external" size={12} color={tokens.colors.white} />
              </View>
            </PressScale>
          ))}
        </View>
      ) : null}

      {hoursLines.length > 0 || extracted?.transit || gp?.phoneNumber ? (
        <View style={styles.section}>
          <SectionHeader title="Hours & info" />
          <View style={styles.infoList}>
            {gp?.phoneNumber ? <Text style={styles.ingredientName}>Phone: {gp.phoneNumber}</Text> : null}
            {extracted?.transit ? <Text style={styles.ingredientName}>Transit: {extracted.transit}</Text> : null}
            {hoursLines.map((line, idx) => (
              <Text key={`${idx}-${line}`} style={styles.byline}>
                {line}
              </Text>
            ))}
          </View>
        </View>
      ) : null}

      {gp?.topReview ? (
        <View style={styles.section}>
          <SectionHeader title="Top Google review" />
          <View style={styles.reviewCard}>
            <Text style={styles.reviewText}>“{gp.topReview.text}”</Text>
            <Text style={styles.caption}>
              — {gp.topReview.author}
              {gp.topReview.rating != null ? ` · ★ ${gp.topReview.rating}` : ''}
            </Text>
          </View>
        </View>
      ) : null}
    </>
  );
}

function CourseBody({ details, kind }: { details: CourseDetails; kind: ReturnType<typeof courseKind> }) {
  return (
    <>
      {details.keyTakeaways.length ? (
        <View style={styles.section}>
          <SectionHeader title="Worth remembering" />
          <View style={styles.steps}>
            {details.keyTakeaways.map((t, idx) => (
              <View key={idx} style={styles.stepRow}>
                <Text style={styles.stepNum}>{idx + 1}</Text>
                <Text style={styles.stepText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
      {details.courses.length === 0 ? (
        <View style={styles.section}>
          <SectionHeader title={kind?.items ?? 'Courses'} />
          <Text style={styles.emptyNote}>{kind?.empty ?? 'No course links were found in this one yet. Check the original caption.'}</Text>
        </View>
      ) : null}
      {details.courses.length ? (
        <View style={styles.section}>
          <SectionHeader title={kind?.items ?? 'Courses'} />
          {details.courses.map((c, idx) => (
            <PressScale
              key={c.title}
              onPress={() => Linking.openURL(c.url)}
              style={[styles.listRow, idx > 0 && styles.hairlineTop]}
              accessibilityRole="link"
            >
              <View style={styles.flex}>
                <Text style={styles.ingredientName}>{c.title}</Text>
                <Text style={styles.caption}>
                  {c.provider} · {c.duration} · {c.audience}
                </Text>
              </View>
              <Text style={styles.price}>{c.costLabel}</Text>
              <Icon name="external" size={16} color={tokens.colors.muted} />
            </PressScale>
          ))}
        </View>
      ) : null}
    </>
  );
}

function PlaceMenuSection({
  reel,
  details,
  menuRows,
}: {
  reel: ReelItem;
  details: PlaceDetails;
  menuRows: { name: string; price: string }[];
}) {
  const router = useRouter();
  const { isMustTryDish, toggleMustTryDish, mustTryDishes } = useReelsStore();
  const [customDish, setCustomDish] = useState('');
  const hasMustTry = mustTryDishes.length > 0;

  // Merge extracted menu items with any custom Must-Try dishes saved for this place
  const savedForPlace = useMemo(
    () => mustTryDishes.filter((d) => d.reelId === reel.id),
    [mustTryDishes, reel.id],
  );
  const allRows = useMemo(() => {
    const menuKeys = new Set(menuRows.map((row) => row.name.trim().toLowerCase()));
    const combined: { name: string; price: string }[] = [...menuRows];
    for (const dish of savedForPlace) {
      const key = dish.dishName.trim().toLowerCase();
      if (!menuKeys.has(key)) {
        menuKeys.add(key);
        combined.push({ name: dish.dishName, price: dish.priceLabel || '' });
      }
    }
    return combined;
  }, [menuRows, savedForPlace]);

  const handleAddCustom = () => {
    const trimmed = customDish.trim();
    if (!trimmed) return;
    if (!isMustTryDish(reel.id, trimmed)) {
      const matchedMenuRow = menuRows.find(
        (r) => r.name.trim().toLowerCase() === trimmed.toLowerCase(),
      );
      toggleMustTryDish({
        reelId: reel.id,
        placeName: details.placeName,
        city: details.city,
        dishName: matchedMenuRow?.name ?? trimmed,
        priceLabel: matchedMenuRow?.price ?? '',
      });
    }
    setCustomDish('');
  };

  return (
    <View style={styles.section}>
      <SectionHeader
        title={allRows.length > 0 ? 'Must-Try & Menu' : 'Must-Try'}
        actionLabel={hasMustTry ? 'Must-try list' : undefined}
        onAction={hasMustTry ? () => router.push('/must-try') : undefined}
      />
      {allRows.map((row, idx) => {
        const saved = isMustTryDish(reel.id, row.name);
        return (
          <View
            key={`${idx}-${row.name}`}
            style={[styles.listRow, idx > 0 && styles.hairlineTop]}
          >
            <View style={styles.flex}>
              <Text style={styles.ingredientName}>{row.name}</Text>
              {row.price ? <Text style={styles.caption}>{row.price}</Text> : null}
            </View>
            <PressScale
              onPress={() =>
                toggleMustTryDish({
                  reelId: reel.id,
                  placeName: details.placeName,
                  city: details.city,
                  dishName: row.name,
                  priceLabel: row.price || '',
                })
              }
            >
              <Tag
                label={saved ? '✓ Must-Try' : '+ Must-Try'}
                category={saved ? 'recipe' : undefined}
                size="md"
              />
            </PressScale>
          </View>
        );
      })}
      <View style={[styles.mustTryAddRow, allRows.length > 0 && styles.hairlineTop]}>
        <TextInput
          value={customDish}
          onChangeText={setCustomDish}
          onSubmitEditing={handleAddCustom}
          placeholder="Add a must-try dish or item…"
          placeholderTextColor={tokens.colors.placeholder}
          style={styles.mustTryInput}
          returnKeyType="done"
        />
        <PressScale onPress={handleAddCustom} disabled={!customDish.trim()}>
          <Tag
            label="+ Must-Try"
            category={customDish.trim() ? 'recipe' : undefined}
            size="md"
          />
        </PressScale>
      </View>
    </View>
  );
}

function ItineraryBody({ reel, details }: { reel: ReelItem; details: ItineraryDetails }) {
  const days = Array.from(new Set(details.stops.map((s) => s.day))).sort((a, b) => a - b);
  const pins = useMemo(() => extractMapPins([reel]), [reel]);
  return (
    <>
      {pins.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Route map" />
          <VaultMap pins={pins} height={190} />
        </View>
      ) : null}
      {days.map((day) => (
        <View key={day} style={styles.section}>
          <SectionHeader title={`Day ${day}`} />
          {details.stops
            .filter((s) => s.day === day)
            .map((stop, idx, arr) => (
              <View key={stop.id} style={styles.stopRow}>
                <View style={styles.timeline}>
                  <View style={styles.timelineDot} />
                  {idx < arr.length - 1 ? <View style={styles.timelineLine} /> : null}
                </View>
                <View style={styles.stopBody}>
                  <Text style={styles.caption}>{stop.timeSlot}</Text>
                  <Text style={styles.ingredientName}>{stop.title}</Text>
                  <Text style={styles.caption}>
                    {stop.area} · {stop.note}
                  </Text>
                </View>
                <Text style={styles.price}>{stop.estimatedAed > 0 ? formatAed(stop.estimatedAed) : 'TBD'}</Text>
              </View>
            ))}
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  emptyNote: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
  photoStrip: {
    gap: 8,
  },
  galleryPhoto: {
    width: 196,
    height: 132,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surface2,
  },
  bookPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: tokens.colors.tomato,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
  },
  bookPillText: {
    ...tokens.typography.caption,
    color: tokens.colors.white,
  },
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface1,
  },
  content: {
    paddingBottom: tokens.spacing.xxxl,
  },
  hero: {
    marginHorizontal: tokens.screenMargin,
    marginTop: 8,
    aspectRatio: 4 / 3,
    borderRadius: tokens.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroLeft: {
    position: 'absolute',
    left: 12,
    top: 12,
  },
  heroRight: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  body: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 20,
    gap: 12,
  },
  title: {
    ...tokens.typography.displayXL,
    color: tokens.colors.ink,
  },
  byline: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
  link: {
    color: tokens.colors.cobalt,
    textDecorationLine: 'underline',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  seerRead: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.butterTint,
  },
  seerReadText: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
  summary: {
    ...tokens.typography.body,
    color: tokens.colors.ink,
  },
  section: {
    marginTop: 24,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 10,
  },
  hairlineTop: {
    borderTopWidth: 1,
    borderTopColor: tokens.colors.hairline,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.pill,
    borderWidth: 1.4,
    borderColor: tokens.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: tokens.colors.ink,
  },
  flex: {
    flex: 1,
  },
  ingredientName: {
    ...tokens.typography.body,
    fontSize: 15,
    lineHeight: 21,
    color: tokens.colors.ink,
  },
  struck: {
    textDecorationLine: 'line-through',
    color: tokens.colors.muted,
  },
  muted: {
    color: tokens.colors.muted,
  },
  caption: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  price: {
    ...tokens.typography.smallMedium,
    color: tokens.colors.ink,
  },
  steps: {
    gap: 16,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 14,
  },
  stepNum: {
    fontFamily: tokens.fonts.displayMedium,
    fontSize: 20,
    lineHeight: 24,
    color: tokens.colors.tomato,
    width: 20,
  },
  stepText: {
    flex: 1,
    ...tokens.typography.body,
    color: tokens.colors.ink,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  promoList: {
    gap: 8,
  },
  promoCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.category.recipe.well,
  },
  infoList: {
    gap: 6,
  },
  reviewCard: {
    padding: 16,
    gap: 8,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surface2,
  },
  reviewText: {
    fontFamily: tokens.fonts.display,
    fontSize: 17,
    lineHeight: 24,
    color: tokens.colors.ink,
  },
  stopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeline: {
    width: 14,
    alignItems: 'center',
    paddingTop: 4,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: tokens.radius.pill,
    borderWidth: 1.5,
    borderColor: tokens.colors.category.itinerary.ring,
    backgroundColor: tokens.colors.white,
  },
  timelineLine: {
    flex: 1,
    width: 1,
    backgroundColor: tokens.colors.hairline,
    marginTop: 4,
  },
  stopBody: {
    flex: 1,
    gap: 2,
    paddingBottom: 18,
  },
  mustTryAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
  },
  mustTryInput: {
    flex: 1,
    minWidth: 0,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
    ...tokens.typography.body,
    fontSize: 14,
    color: tokens.colors.ink,
  },
});
