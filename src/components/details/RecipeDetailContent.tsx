import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { getApiBaseUrl } from '@/services/reelPipeline';
import { tokens } from '@/theme/tokens';
import {
  IngredientItem,
  LiveGroceryOffer,
  RecipeDetails,
  ReelItem,
} from '@/types/reel';

interface RecipeDetailContentProps {
  reel: ReelItem;
  details: RecipeDetails;
}

const UAE_DELIVERY_APPS: {
  app: 'Talabat' | 'Noon Minutes' | 'Instashop' | 'Careem Quik';
  buildSearchUrl: (query: string) => string;
}[] = [
  {
    app: 'Talabat',
    buildSearchUrl: (q) =>
      `https://www.talabat.com/uae/search?q=${encodeURIComponent(q)}`,
  },
  {
    app: 'Noon Minutes',
    buildSearchUrl: (q) =>
      `https://www.noon.com/uae-en/search/?q=${encodeURIComponent(q)}`,
  },
  {
    app: 'Instashop',
    buildSearchUrl: (q) =>
      `https://instashop.com/en-ae/search?q=${encodeURIComponent(q)}`,
  },
  {
    app: 'Careem Quik',
    buildSearchUrl: (q) =>
      `https://www.careem.com/en-ae/?q=${encodeURIComponent(q)}`,
  },
];

function getDeliveryOptions(ingredient: IngredientItem) {
  const existingByApp = new Map(
    ingredient.deliveryLinks.map((link) => [link.app, link]),
  );

  const options = UAE_DELIVERY_APPS.map(({ app, buildSearchUrl }) => {
    const existing = existingByApp.get(app);
    return {
      app,
      estimatedAed: existing?.estimatedAed,
      url: existing?.url ?? buildSearchUrl(ingredient.name),
    };
  });

  // Put priced options first (cheapest first), then remaining quick-search links
  return options.sort((a, b) => {
    if (a.estimatedAed != null && b.estimatedAed != null) {
      return a.estimatedAed - b.estimatedAed;
    }
    if (a.estimatedAed != null) return -1;
    if (b.estimatedAed != null) return 1;
    return 0;
  });
}

export function RecipeDetailContent({
  reel,
  details,
}: RecipeDetailContentProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<string, boolean>
  >({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>(
    {},
  );
  const [ingredientQuery, setIngredientQuery] = useState('');
  const [livePricesByName, setLivePricesByName] = useState<
    Record<string, LiveGroceryOffer[]>
  >({});
  const [liveStatus, setLiveStatus] = useState<
    'idle' | 'loading' | 'live' | 'fallback'
  >('idle');

  const fetchLivePrices = useCallback(async () => {
    const names = details.ingredients.map((i) => i.name).filter(Boolean);
    if (names.length === 0) return;
    setLiveStatus('loading');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/grocery/prices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: names }),
      });
      if (!res.ok) {
        setLiveStatus('fallback');
        return;
      }
      const json = await res.json();
      if (json?.ok && json?.prices && typeof json.prices === 'object') {
        setLivePricesByName(json.prices);
        const hasAny = Object.values(json.prices).some(
          (arr) => Array.isArray(arr) && arr.length > 0,
        );
        setLiveStatus(hasAny ? 'live' : 'fallback');
      } else {
        setLiveStatus('fallback');
      }
    } catch {
      setLiveStatus('fallback');
    }
  }, [details.ingredients]);

  useEffect(() => {
    fetchLivePrices();
  }, [fetchLivePrices]);

  const thumb = reel.orianeData?.thumbnailMediaUrl;

  const filteredIngredients = useMemo(() => {
    const q = ingredientQuery.trim().toLowerCase();
    if (!q) return details.ingredients;
    return details.ingredients.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.quantity.toLowerCase().includes(q),
    );
  }, [details.ingredients, ingredientQuery]);

  const checkedCount = useMemo(
    () =>
      details.ingredients.filter((item) => Boolean(checkedIngredients[item.name]))
        .length,
    [details.ingredients, checkedIngredients],
  );

  const getIngredientPriceAed = useCallback(
    (item: IngredientItem) => {
      const offers = livePricesByName[item.name] ?? item.liveOffers;
      if (offers && offers.length > 0) {
        return offers[0].priceAed;
      }
      return item.estimatedAed;
    },
    [livePricesByName],
  );

  const remainingAed = useMemo(
    () =>
      Math.round(
        details.ingredients.reduce(
          (sum, item) =>
            checkedIngredients[item.name]
              ? sum
              : sum + getIngredientPriceAed(item),
          0,
        ) * 100,
      ) / 100,
    [details.ingredients, checkedIngredients, getIngredientPriceAed],
  );

  const toggleIngredient = (name: string) => {
    setCheckedIngredients((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const trimmedQuery = ingredientQuery.trim();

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
            <CategoryBadge category={reel.category} />
            <Text style={styles.title}>{reel.title}</Text>
            <Text style={styles.meta}>
              {reel.creatorHandle} · {details.prepMinutes} min ·{' '}
              {details.servings} servings
            </Text>
          </View>
        </View>

        {reel.summary ? (
          <Text style={styles.bodyText}>{reel.summary}</Text>
        ) : null}

        {details.ingredients.length > 0 ? (
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                ~AED {details.estimatedTotalAed}
              </Text>
              <Text style={styles.statLabel}>Est. Basket</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                {checkedCount}/{details.ingredients.length}
              </Text>
              <Text style={styles.statLabel}>Checked</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>AED {remainingAed}</Text>
              <Text style={styles.statLabel}>Remaining</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.actionRow}>
          {reel.isDemoSeed ? (
            <View style={styles.secondaryBtn}>
              <Ionicons
                name="information-circle-outline"
                size={15}
                color={tokens.colors.textMuted}
              />
              <Text style={styles.meta}>Demo sample reel</Text>
            </View>
          ) : (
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
          )}
          {checkedCount > 0 ? (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => setCheckedIngredients({})}
            >
              <Ionicons
                name="refresh-outline"
                size={15}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.secondaryBtnText}>Reset Checklist</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ingredients & UAE Prices</Text>
          <Pressable
            onPress={fetchLivePrices}
            style={styles.livePriceBadge}
            disabled={liveStatus === 'loading'}
          >
            {liveStatus === 'loading' ? (
              <ActivityIndicator size="small" color={tokens.colors.accent} />
            ) : (
              <Ionicons
                name={liveStatus === 'live' ? 'pulse-outline' : 'refresh-outline'}
                size={13}
                color={
                  liveStatus === 'live'
                    ? tokens.colors.success
                    : tokens.colors.textSecondary
                }
              />
            )}
            <Text
              style={[
                styles.livePriceBadgeText,
                liveStatus === 'live' && styles.livePriceBadgeTextLive,
              ]}
            >
              {liveStatus === 'loading'
                ? 'Fetching UAE prices…'
                : liveStatus === 'live'
                  ? 'Live UAE stores'
                  : 'AED estimates · Refresh'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={16}
            color={tokens.colors.textMuted}
          />
          <TextInput
            value={ingredientQuery}
            onChangeText={setIngredientQuery}
            placeholder="Filter or search any ingredient on UAE apps..."
            placeholderTextColor={tokens.colors.textMuted}
            style={styles.searchInput}
          />
          {ingredientQuery ? (
            <Pressable onPress={() => setIngredientQuery('')}>
              <Ionicons
                name="close-circle"
                size={16}
                color={tokens.colors.textMuted}
              />
            </Pressable>
          ) : null}
        </View>

        {trimmedQuery ? (
          <View style={styles.quickSearchStrip}>
            <Text style={styles.microLabel}>
              Search “{trimmedQuery}” directly on:
            </Text>
            <View style={styles.deliveryRow}>
              {UAE_DELIVERY_APPS.map(({ app, buildSearchUrl }) => (
                <Pressable
                  key={app}
                  style={styles.deliveryChip}
                  onPress={() => Linking.openURL(buildSearchUrl(trimmedQuery))}
                >
                  <Text style={styles.deliveryChipText}>{app}</Text>
                  <Ionicons
                    name="open-outline"
                    size={11}
                    color={tokens.colors.textSecondary}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {details.ingredients.length === 0 ? (
          <Text style={styles.meta}>
            No structured ingredients were extracted from this reel yet. Type
            any ingredient above to search it across UAE delivery apps, or read
            the caption/transcript below.
          </Text>
        ) : filteredIngredients.length === 0 ? (
          <Text style={styles.meta}>
            No recipe ingredients match “{trimmedQuery}”. Use the UAE app chips
            above to search it directly.
          </Text>
        ) : (
          filteredIngredients.map((ingredient) => {
            const isChecked = Boolean(checkedIngredients[ingredient.name]);
            const deliveryOptions = getDeliveryOptions(ingredient);
            const liveOffers =
              livePricesByName[ingredient.name] ?? ingredient.liveOffers ?? [];
            const hasLive = liveOffers.length > 0;
            const displayPrice = hasLive
              ? `AED ${liveOffers[0].priceAed.toFixed(2)}`
              : `~AED ${ingredient.estimatedAed}`;
            return (
              <View key={ingredient.name} style={styles.ingredientBlock}>
                <Pressable
                  style={styles.ingredientHeader}
                  onPress={() => toggleIngredient(ingredient.name)}
                >
                  <Ionicons
                    name={isChecked ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={
                      isChecked
                        ? tokens.colors.accent
                        : tokens.colors.textMuted
                    }
                  />
                  <View style={styles.ingredientInfo}>
                    <Text
                      style={[
                        styles.ingredientName,
                        isChecked && styles.checkedText,
                      ]}
                    >
                      {ingredient.name}
                    </Text>
                    <Text style={styles.meta}>
                      {ingredient.quantity}
                      {hasLive ? ` · ${liveOffers[0].productTitle}` : ''}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.priceTag,
                      hasLive && styles.priceTagLive,
                      isChecked && styles.checkedText,
                    ]}
                  >
                    {displayPrice}
                  </Text>
                </Pressable>

                {hasLive ? (
                  <View style={styles.deliveryRow}>
                    {liveOffers.map((offer, idx) => (
                      <Pressable
                        key={`${offer.store}-${idx}`}
                        style={[
                          styles.deliveryChip,
                          idx === 0 && styles.deliveryChipBest,
                        ]}
                        onPress={() => Linking.openURL(offer.url)}
                      >
                        <Text
                          style={[
                            styles.deliveryChipText,
                            idx === 0 && styles.deliveryChipBestText,
                          ]}
                        >
                          {offer.store} · AED {offer.priceAed.toFixed(2)}
                        </Text>
                        <Ionicons
                          name="open-outline"
                          size={11}
                          color={
                            idx === 0
                              ? tokens.colors.success
                              : tokens.colors.textSecondary
                          }
                        />
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                <View style={styles.deliveryRow}>
                  {deliveryOptions.map((opt, idx) => (
                    <Pressable
                      key={opt.app}
                      style={[
                        styles.deliveryChip,
                        idx === 0 &&
                          opt.estimatedAed != null &&
                          styles.deliveryChipBest,
                      ]}
                      onPress={() => Linking.openURL(opt.url)}
                    >
                      <Text
                        style={[
                          styles.deliveryChipText,
                          idx === 0 &&
                            opt.estimatedAed != null &&
                            styles.deliveryChipBestText,
                        ]}
                      >
                        {opt.app}
                        {opt.estimatedAed != null
                          ? ` · AED ${opt.estimatedAed}`
                          : ''}
                      </Text>
                      <Ionicons
                        name="open-outline"
                        size={11}
                        color={
                          idx === 0 && opt.estimatedAed != null
                            ? tokens.colors.success
                            : tokens.colors.textSecondary
                        }
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Steps</Text>
        {details.steps.map((step, idx) => {
          const isDone = Boolean(completedSteps[idx]);
          return (
            <Pressable
              key={`${idx}-${step}`}
              style={styles.stepRow}
              onPress={() => toggleStep(idx)}
            >
              <View style={[styles.stepNumber, isDone && styles.stepNumberDone]}>
                <Text
                  style={[
                    styles.stepNumberText,
                    isDone && styles.stepNumberTextDone,
                  ]}
                >
                  {idx + 1}
                </Text>
              </View>
              <Text style={[styles.stepText, isDone && styles.checkedText]}>
                {step}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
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
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  microLabel: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  bodyText: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  statRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  statBox: {
    flex: 1,
    backgroundColor: tokens.colors.surfaceMuted,
    borderRadius: tokens.radius.sm,
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.sm,
    alignItems: 'center',
  },
  statValue: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  statLabel: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 8,
    borderRadius: tokens.radius.sm,
  },
  secondaryBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: tokens.colors.surfaceMuted,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    padding: 0,
  },
  quickSearchStrip: {
    backgroundColor: tokens.colors.surfaceMuted,
    borderRadius: tokens.radius.sm,
    padding: tokens.spacing.sm,
    gap: 6,
  },
  ingredientBlock: {
    paddingTop: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
    gap: 8,
  },
  ingredientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  ingredientInfo: {
    flex: 1,
    gap: 1,
  },
  ingredientName: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    fontWeight: '600',
  },
  priceTag: {
    ...tokens.typography.caption,
    color: tokens.colors.accent,
    fontWeight: '600',
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: tokens.colors.textMuted,
  },
  deliveryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingLeft: 28,
  },
  deliveryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  deliveryChipBest: {
    backgroundColor: tokens.colors.successBg,
    borderColor: tokens.colors.success,
  },
  deliveryChipText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  deliveryChipBestText: {
    color: tokens.colors.success,
    fontWeight: '600',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
    paddingTop: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surfaceMuted,
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberDone: {
    backgroundColor: tokens.colors.successBg,
  },
  stepNumberText: {
    ...tokens.typography.micro,
    color: tokens.colors.accent,
    fontWeight: '700',
  },
  stepNumberTextDone: {
    color: tokens.colors.success,
  },
  stepText: {
    flex: 1,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
  },
  priceTagLive: {
    color: tokens.colors.success,
  },
  livePriceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  livePriceBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: tokens.colors.textSecondary,
  },
  livePriceBadgeTextLive: {
    color: tokens.colors.success,
  },
});
