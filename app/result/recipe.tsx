import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, LineIcon, ResultHeader, Skeleton } from '@/components/flow/FlowParts';
import { GroceryBag } from '@/components/flow/GroceryBag';
import { INGREDIENT_ART } from '@/components/flow/art';
import { PressScale } from '@/components/ui/Buttons';
import { RawSvg } from '@/components/ui/RawSvg';
import { Arrive, useCountUp } from '@/components/ui/Motion';
import { readyReel, useSaveFlow } from '@/context/SaveFlowContext';
import { useEventStream } from '@/hooks/useEventStream';
import { useFinishSave } from '@/hooks/useFinishSave';
import { RecipeEvent, RecipeIngredient, recipeStream } from '@/services/mockSave';
import { recipeStreamFromReel } from '@/services/savePipeline';
import { tokens } from '@/theme/tokens';

interface RecipeState {
  title?: { title: string; creator: string; platform: string };
  expected: number;
  chips?: string[];
  ingredients: RecipeIngredient[];
  priceNote?: string;
  steps?: string[];
  done: boolean;
}

const INITIAL: RecipeState = { expected: 4, ingredients: [], done: false };

function reduceRecipe(s: RecipeState, e: RecipeEvent): RecipeState {
  switch (e.type) {
    case 'title':
      return { ...s, title: e, expected: e.expectedIngredients };
    case 'chips':
      return { ...s, chips: e.chips };
    case 'ingredient':
      return { ...s, ingredients: [...s.ingredients, e.item] };
    case 'price':
      return { ...s, priceNote: e.note };
    case 'steps':
      return { ...s, steps: e.steps };
    case 'done':
      return { ...s, done: true };
  }
}

function statusFor(s: RecipeState): string {
  if (s.done) return 'Ready';
  if (s.priceNote) return 'Checking prices';
  if (s.ingredients.length) return `Finding ingredients · ${s.ingredients.length} of ${s.expected}`;
  if (s.title) return 'Writing it down';
  return 'Reading the recipe';
}

/** DESIGN.md 4.5 — recipe fills in from the `recipeStream` events. */
export default function RecipeResult() {
  const router = useRouter();
  const finish = useFinishSave();
  const reel = readyReel(useSaveFlow().job);
  const s = useEventStream((signal) => (reel ? recipeStreamFromReel(reel, signal) : recipeStream(signal)), reduceRecipe, INITIAL, reel?.id ?? 'sample');
  const n = s.ingredients.length;
  const total = s.ingredients.reduce((a, i) => a + i.priceAed, 0);
  const shownTotal = useCountUp(total);
  const note = s.priceNote ?? (n ? `Checking ${n} of ${s.expected} ingredients…` : 'Looking for ingredients…');
  const slots = Array.from({ length: Math.max(s.expected, n) }, (_, k) => s.ingredients[k]);

  const addAll = () =>
    reel
      ? finish({ kind: 'reel', reel })
      : finish({ kind: 'recipe', title: s.title?.title ?? 'Recipe', creator: s.title?.creator ?? '', ingredients: s.ingredients, steps: s.steps ?? [], totalAed: total });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ResultHeader status={statusFor(s)} ready={s.done} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} action={{ icon: 'heart', label: 'Save to favourites' }} />

        <View style={styles.titleBox}>
          {s.title ? (
            <Arrive on from={8}>
              <Text style={styles.title} accessibilityRole="header">
                {s.title.title}
              </Text>
              <Text style={styles.source}>
                from {s.title.creator} · {s.title.platform} · <Text style={styles.link}>open original</Text>
              </Text>
            </Arrive>
          ) : (
            <>
              <Skeleton width={210} height={30} radius={8} />
              <Skeleton width={170} height={13} style={{ marginTop: 10 }} />
            </>
          )}
        </View>

        <View style={styles.chips}>
          {s.chips
            ? s.chips.map((c, i) => (
                <Arrive key={c} on from={8} scale={0.94} style={{ zIndex: 3 - i }}>
                  <Chip label={c} />
                </Arrive>
              ))
            : [92, 92, 82].map((w, i) => <Skeleton key={i} width={w} height={30} radius={999} />)}
        </View>

        <View style={styles.bag}>
          <GroceryBag items={s.ingredients.map((i) => i.art)} />
        </View>

        <View style={styles.total} accessibilityLiveRegion="polite">
          <Text style={styles.totalText}>est. AED {shownTotal.toFixed(2)}</Text>
          <Text style={styles.totalNote}>{note}</Text>
        </View>

        <View style={styles.cards}>
          {slots.map((item, k) => (
            <Arrive key={k} on={!!item} from={14} scale={0.9} style={styles.cardSlot}>
              {item ? (
                <View style={styles.card} accessibilityLabel={`${item.name}, ${item.qty}, AED ${item.priceAed.toFixed(2)}`}>
                  <View style={styles.cardX}>
                    <LineIcon name="close" size={11} width={2} />
                  </View>
                  <View style={styles.cardArt}>
                    <RawSvg markup={INGREDIENT_ART[item.art]} viewBox="0 0 40 40" width={44} height={44} overflowVisible />
                  </View>
                  <Text style={styles.cardName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardPrice}>{item.priceAed.toFixed(2)}</Text>
                    <Text style={styles.cardQty} numberOfLines={1}>
                      {item.qty}
                    </Text>
                  </View>
                </View>
              ) : null}
            </Arrive>
          ))}
        </View>

        <View style={styles.steps}>
          <Text style={styles.h2}>Steps</Text>
          {s.steps ? (
            <View style={styles.stepList}>
              {s.steps.map((step, i) => (
                <Arrive key={step} on from={8} style={styles.stepRow}>
                  <Text style={styles.stepNum}>{i + 1}.</Text>
                  <Text style={styles.stepText}>{step}</Text>
                </Arrive>
              ))}
            </View>
          ) : (
            <>
              <Skeleton width="100%" height={12} style={{ marginTop: 12 }} />
              <Skeleton width="82%" height={12} style={{ marginTop: 10 }} />
              <Skeleton width="64%" height={12} style={{ marginTop: 10 }} />
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.action}>
        {s.done ? (
          <Arrive on from={10}>
            <PressScale onPress={addAll} style={styles.cta} accessibilityRole="button">
              <LineIcon name="bag" size={18} width={2} color={tokens.colors.white} />
              <Text style={styles.ctaText}>Add all to shopping list</Text>
            </PressScale>
          </Arrive>
        ) : (
          <View style={styles.waiting}>
            <Text style={styles.waitingText}>Finding prices…</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bg },
  content: { paddingHorizontal: 20, paddingTop: 54, paddingBottom: 120 },
  titleBox: { marginTop: 16, height: 62 },
  title: { fontFamily: tokens.fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.8, color: tokens.colors.ink },
  source: { marginTop: 4, fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: tokens.colors.muted },
  link: { color: tokens.colors.ink, textDecorationLine: 'underline' },
  chips: { marginTop: 10, height: 30, flexDirection: 'row', gap: 8 },
  bag: { marginTop: 16, height: 210 },
  total: { marginTop: 8, height: 58, alignItems: 'center' },
  totalText: { fontFamily: tokens.fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.64, color: tokens.colors.ink },
  totalNote: { marginTop: 2, fontFamily: tokens.fonts.ui, fontSize: 12, lineHeight: 16, color: tokens.colors.muted },
  cards: { marginTop: 8, flexDirection: 'row', gap: 8, height: 104 },
  cardSlot: { flex: 1, minWidth: 0 },
  card: {
    flex: 1,
    backgroundColor: tokens.colors.white,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: 16,
    paddingTop: 10,
    paddingHorizontal: 8,
    paddingBottom: 9,
    gap: 2,
  },
  cardX: { position: 'absolute', right: 7, top: 6 },
  cardArt: { height: 46, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  cardName: { fontFamily: tokens.fonts.uiMedium, fontSize: 12, lineHeight: 15, color: tokens.colors.ink },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 },
  cardPrice: { fontFamily: tokens.fonts.uiBold, fontSize: 12, lineHeight: 15, color: tokens.colors.ink },
  cardQty: { fontFamily: tokens.fonts.ui, fontSize: 10, lineHeight: 13, color: tokens.colors.muted, flexShrink: 1 },
  steps: { marginTop: 28 },
  h2: { fontFamily: tokens.fonts.display, fontSize: 22, lineHeight: 26, color: tokens.colors.ink },
  stepList: { marginTop: 8, gap: 4 },
  stepRow: { flexDirection: 'row', gap: 6 },
  stepNum: { width: 14, fontFamily: tokens.fonts.ui, fontSize: 14, lineHeight: 20, color: tokens.colors.ink },
  stepText: { flex: 1, fontFamily: tokens.fonts.ui, fontSize: 14, lineHeight: 20, color: tokens.colors.ink },
  action: { position: 'absolute', left: 20, right: 20, bottom: 30 },
  cta: {
    height: 56,
    borderRadius: 999,
    backgroundColor: tokens.colors.tomato,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0px 10px 22px rgba(216,69,43,0.28)',
  },
  ctaText: { fontFamily: tokens.fonts.uiMedium, fontSize: 16, color: tokens.colors.white },
  waiting: { height: 56, borderRadius: 999, backgroundColor: '#F3F0EB', alignItems: 'center', justifyContent: 'center' },
  waitingText: { fontFamily: tokens.fonts.uiMedium, fontSize: 15, color: tokens.colors.muted },
});
