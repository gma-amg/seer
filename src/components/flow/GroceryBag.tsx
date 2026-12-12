import React from 'react';
import { Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { RawSvg } from '@/components/ui/RawSvg';
import { Arrive } from '@/components/ui/Motion';
import { BAG_PATH, BAG_SLOTS, INGREDIENT_ART, IngredientArt } from '@/components/flow/art';
import { tokens } from '@/theme/tokens';

const WEB = Platform.OS === 'web';
const webOnly = (style: Record<string, unknown>) => (WEB ? (style as ViewStyle) : null);

const MASK = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 210'><path fill-rule='evenodd' d='${BAG_PATH}'/></svg>") center / 100% 100% no-repeat`;
const FROST = 'linear-gradient(170deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 38%, rgba(255,255,255,0.28) 100%)';

/** Frosted bag body: on web a masked backdrop-blur layer (as in the reference), on native a gradient fill. */
function BagBody() {
  if (WEB) {
    return React.createElement('div', {
      style: {
        position: 'absolute',
        inset: 0,
        WebkitMask: MASK,
        mask: MASK,
        background: FROST,
        backdropFilter: 'blur(3px) saturate(1.05)',
        WebkitBackdropFilter: 'blur(3px) saturate(1.05)',
      },
    });
  }
  return (
    <Svg width={300} height={210} viewBox="0 0 300 210" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="seerBagFrost" x1="0.42" y1="0" x2="0.58" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.7} />
          <Stop offset="0.38" stopColor="#FFFFFF" stopOpacity={0.45} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.55} />
        </LinearGradient>
      </Defs>
      <Path d={BAG_PATH} fillRule="evenodd" fill="url(#seerBagFrost)" />
    </Svg>
  );
}

/** See-through grocery bag (DESIGN.md 4.5). Ingredients drop in from -70px as they arrive. */
export function GroceryBag({ items }: { items: IngredientArt[] }) {
  const has = (k: IngredientArt) => items.includes(k);
  return (
    <View style={styles.bag} aria-hidden importantForAccessibility="no-hide-descendants">
      <Arrive on={has('basil')} from={60} rotate={-10} style={styles.sprig}>
        <RawSvg markup={INGREDIENT_ART.basil} viewBox="0 0 40 40" width={56} height={56} overflowVisible />
      </Arrive>
      {(Object.keys(BAG_SLOTS) as IngredientArt[]).map((k) => {
        const s = BAG_SLOTS[k];
        return (
          <Arrive key={k} on={has(k)} from={-70} rotate={s.rotate} style={{ position: 'absolute', left: s.left, top: s.top, width: s.size, height: s.size }}>
            <View style={[styles.itemGlow, { backgroundColor: s.glow }, webOnly({ filter: 'blur(18px)' })]} />
            <RawSvg markup={INGREDIENT_ART[k]} viewBox="0 0 40 40" width={s.size} height={s.size} overflowVisible />
          </Arrive>
        );
      })}
      <View style={[styles.shadow, webOnly({ filter: 'blur(7px)' })]} />
      <BagBody />
      <Svg width={300} height={210} viewBox="0 0 300 210" style={[StyleSheet.absoluteFill, { overflow: 'visible' }]}>
        <Path d={BAG_PATH} fill="none" stroke="rgba(43,33,29,0.16)" strokeWidth={1.4} strokeLinejoin="round" />
        <Path d={BAG_PATH} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinejoin="round" opacity={0.95} transform="translate(0.8 0.8) scale(0.995)" />
        <Path d="M118 64 L182 64" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
        <Path d="M36 82 Q34 140 38 192" fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
        <Path d="M264 82 Q266 140 262 192" fill="none" stroke="rgba(43,33,29,0.08)" strokeWidth={2} strokeLinecap="round" />
        <Path d="M30 196 Q150 202 270 196" fill="none" stroke="rgba(43,33,29,0.07)" strokeWidth={1.5} />
      </Svg>
      {items.length === 0 ? <Text style={styles.empty}>filling your bag…</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bag: { width: 300, height: 210, alignSelf: 'center' },
  sprig: { position: 'absolute', left: 132, top: 22 },
  itemGlow: { position: 'absolute', left: '10%', top: '10%', right: '10%', bottom: '10%', borderRadius: 999, opacity: 0.35 },
  shadow: { position: 'absolute', left: 40, right: 40, bottom: -4, height: 12, borderRadius: 999, backgroundColor: 'rgba(43,33,29,0.14)' },
  empty: { position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: tokens.fonts.hand, fontSize: 22, color: tokens.colors.placeholder },
});
