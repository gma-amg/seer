import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { CircleButton, PressScale, PrimaryButton, TextLink } from '@/components/ui/Buttons';
import { GroceryBag } from '@/components/flow/GroceryBag';
import { ingredientArt } from '@/components/flow/art';
import { SearchField } from '@/components/ui/SearchField';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { getApiBaseUrl } from '@/services/reelPipeline';
import { tokens } from '@/theme/tokens';
import {
  IngredientItem,
  LiveGroceryOffer,
  RecipeDetails,
  ReelItem,
} from '@/types/reel';
import { formatAed } from '@/utils/format';
import { CheckCircle, LinkPill, kit } from './Kit';

const round2 = (n: number) => Math.round(n * 100) / 100;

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
  const [servings, setServings] = useState(details.servings);
  const [openStores, setOpenStores] = useState<Record<string, boolean>>({});
  const [added, setAdded] = useState(false);
  const scale = details.servings > 0 ? servings / details.servings : 1;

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
              : sum + getIngredientPriceAed(item) * scale,
          0,
        ) * 100,
      ) / 100,
    [details.ingredients, checkedIngredients, getIngredientPriceAed, scale],
  );

  const toggleIngredient = (name: string) => {
    setCheckedIngredients((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const trimmedQuery = ingredientQuery.trim();

  const allChecked =
    details.ingredients.length > 0 && checkedCount === details.ingredients.length;
  const total = round2(
    details.ingredients.reduce((sum, item) => sum + getIngredientPriceAed(item), 0) * scale,
  );
  const liveLabel =
    liveStatus === 'loading'
      ? 'Checking UAE stores…'
      : liveStatus === 'live'
        ? 'Live UAE prices'
        : 'AED estimates';

  return (
    <>
      <View style={styles.servingsRow}>
        <Text style={styles.servingsLabel}>
          {servings} {servings === 1 ? 'serving' : 'servings'}
          {details.prepMinutes ? (
            <Text style={kit.muted}> · {details.prepMinutes} min</Text>
          ) : null}
        </Text>
        <CircleButton
          icon="minus"
          accessibilityLabel="Fewer servings"
          disabled={servings <= 1}
          onPress={() => setServings((v) => Math.max(1, v - 1))}
        />
        <CircleButton
          icon="plus"
          accessibilityLabel="More servings"
          onPress={() => setServings((v) => Math.min(12, v + 1))}
        />
      </View>

      <View style={kit.section}>
        <SectionHeader
          title="Ingredients"
          actionLabel={checkedCount > 0 ? 'Reset' : undefined}
          onAction={() => {
            setCheckedIngredients({});
            setAdded(false);
          }}
        />

        <View style={styles.liveRow}>
          <Tag
            label={liveLabel}
            variant={liveStatus === 'live' ? 'reading' : 'default'}
            icon={liveStatus === 'live' ? <View style={styles.liveDot} /> : undefined}
          />
          <TextLink
            label={liveStatus === 'loading' ? '' : 'Refresh'}
            color={tokens.colors.muted}
            disabled={liveStatus === 'loading'}
            onPress={fetchLivePrices}
            accessibilityLabel="Refresh UAE prices"
          />
        </View>

        <SearchField
          value={ingredientQuery}
          onChangeText={setIngredientQuery}
          placeholder="Find an ingredient or search UAE apps"
        />

        {trimmedQuery ? (
          <View style={styles.quickSearch}>
            <Text style={kit.caption}>Search “{trimmedQuery}” on</Text>
            <View style={kit.pills}>
              {UAE_DELIVERY_APPS.map(({ app, buildSearchUrl }) => (
                <LinkPill
                  key={app}
                  label={app}
                  onPress={() => Linking.openURL(buildSearchUrl(trimmedQuery))}
                />
              ))}
            </View>
          </View>
        ) : null}

        {details.ingredients.length === 0 ? (
          <Text style={[kit.helper, styles.note]}>
            Seer couldn't find an ingredient list in this one yet. Type any
            ingredient above to search it across UAE delivery apps.
          </Text>
        ) : filteredIngredients.length === 0 ? (
          <Text style={[kit.helper, styles.note]}>
            No ingredients match “{trimmedQuery}”. Search it on a UAE app above.
          </Text>
        ) : (
          <View style={styles.list}>
            {filteredIngredients.map((ingredient, idx) => {
              const isChecked = Boolean(checkedIngredients[ingredient.name]);
              const liveOffers: LiveGroceryOffer[] =
                livePricesByName[ingredient.name] ?? ingredient.liveOffers ?? [];
              const best = liveOffers[0];
              const deliveryOptions = getDeliveryOptions(ingredient);
              const storeCount = liveOffers.length + deliveryOptions.length;
              const showStores = Boolean(openStores[ingredient.name]);
              const price = round2(getIngredientPriceAed(ingredient) * scale);
              return (
                <View
                  key={ingredient.name}
                  style={idx > 0 ? kit.hairlineTop : undefined}
                >
                  <PressScale
                    onPress={() => toggleIngredient(ingredient.name)}
                    style={kit.row}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isChecked }}
                  >
                    <CheckCircle done={isChecked} />
                    <View style={kit.flex}>
                      <Text style={[kit.name, isChecked && kit.struck]}>
                        {ingredient.name}{' '}
                        <Text style={kit.muted}>{ingredient.quantity}</Text>
                      </Text>
                      <Text style={kit.caption} numberOfLines={1}>
                        {best ? `${best.store} · ${best.productTitle}` : 'est. price'}
                      </Text>
                    </View>
                    <View style={styles.priceCol}>
                      <Text style={[kit.price, isChecked && kit.struck]}>
                        {best ? '' : '~'}
                        {formatAed(price)}
                      </Text>
                      <TextLink
                        label={showStores ? 'Hide' : `Shop · ${storeCount}`}
                        color={tokens.colors.muted}
                        onPress={() =>
                          setOpenStores((prev) => ({
                            ...prev,
                            [ingredient.name]: !prev[ingredient.name],
                          }))
                        }
                        accessibilityLabel={`Shop ${ingredient.name} on UAE stores`}
                      />
                    </View>
                  </PressScale>
                  {showStores ? (
                    <View style={[kit.pills, styles.storePills]}>
                      {liveOffers.map((offer, i) => (
                        <LinkPill
                          key={`${offer.store}-${i}`}
                          best={i === 0}
                          label={`${offer.store} · AED ${offer.priceAed.toFixed(2)}`}
                          onPress={() => Linking.openURL(offer.url)}
                        />
                      ))}
                      {deliveryOptions.map((opt, i) => (
                        <LinkPill
                          key={opt.app}
                          best={!best && i === 0 && opt.estimatedAed != null}
                          label={`${opt.app}${opt.estimatedAed != null ? ` · AED ${opt.estimatedAed}` : ''}`}
                          onPress={() => Linking.openURL(opt.url)}
                        />
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {details.ingredients.length > 0 ? (
          <View style={styles.bagWrap}>
            <GroceryBag
              items={details.ingredients
                .filter((i) => checkedIngredients[i.name])
                .map((i) => ingredientArt(i.name))}
              emptyLabel="tick an item to drop it in"
            />
            <View style={styles.bagInfo} accessibilityLiveRegion="polite">
              <Text style={kit.caption}>Your shopping bag</Text>
              <Text style={styles.bagTotal}>
                {liveStatus === 'live' ? '' : 'est. '}
                {formatAed(total)}
              </Text>
              <Text style={styles.bagMeta}>
                {checkedCount}/{details.ingredients.length} in the bag ·{' '}
                {formatAed(remainingAed)} left to buy
              </Text>
            </View>
            <PrimaryButton
              label={added || allChecked ? 'Added to your list' : 'Add all to shopping list'}
              icon={added || allChecked ? 'check' : undefined}
              onPress={() => {
                setAdded(true);
                setCheckedIngredients(
                  Object.fromEntries(details.ingredients.map((i) => [i.name, true])),
                );
              }}
            />
          </View>
        ) : null}
      </View>

      {details.steps.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title="Steps" />
          {details.steps.map((step, idx) => {
            const isDone = Boolean(completedSteps[idx]);
            return (
              <PressScale
                key={`${idx}-${step.slice(0, 12)}`}
                onPress={() => toggleStep(idx)}
                style={kit.stepRow}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isDone }}
              >
                <Text style={[kit.stepNum, isDone && styles.stepNumDone]}>{idx + 1}</Text>
                <Text style={[kit.body, isDone && kit.struck]}>{step}</Text>
              </PressScale>
            );
          })}
          <Text style={[kit.caption, styles.note]}>Tap a step to tick it off.</Text>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  servingsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  servingsLabel: { flex: 1, ...tokens.typography.smallMedium, color: tokens.colors.ink },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -4,
    marginBottom: 12,
  },
  liveDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: tokens.colors.sage },
  quickSearch: { gap: 8, marginTop: 12 },
  note: { marginTop: 12 },
  list: { marginTop: 8 },
  priceCol: { alignItems: 'flex-end', gap: 2 },
  storePills: { paddingLeft: 34, paddingBottom: 12 },
  bagWrap: { marginTop: 28, gap: 4 },
  bagInfo: { alignItems: 'center', marginTop: 10, marginBottom: 14, gap: 2 },
  bagTotal: { fontFamily: tokens.fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.64, color: tokens.colors.ink },
  bagMeta: { ...tokens.typography.helper, color: tokens.colors.muted },
  stepNumDone: { color: tokens.colors.muted },
});
