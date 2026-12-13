import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { RawSvg } from '@/components/ui/RawSvg';
import { SPRING_EASE, useArrive, useReduceMotion } from '@/components/ui/Motion';
import { BAG_PATH, BAG_SLOTS, INGREDIENT_ART, INGREDIENT_GLOW, IngredientArt } from '@/components/flow/art';
import { tokens } from '@/theme/tokens';

const WEB = Platform.OS === 'web';
const NATIVE = !WEB;
const webOnly = (style: Record<string, unknown>) => (WEB ? (style as ViewStyle) : null);

const MASK = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 210'><path fill-rule='evenodd' d='${BAG_PATH}'/></svg>") center / 100% 100% no-repeat`;
const FROST = 'linear-gradient(170deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 38%, rgba(255,255,255,0.28) 100%)';

/**
 * Frosted bag body: the reference's masked frost gradient. Its 3px backdrop blur is left out:
 * inside a scroll view Chrome blurs the items far past 3px and the bag reads as empty.
 */
function BagBody() {
  if (WEB) {
    return React.createElement('div', {
      style: {
        position: 'absolute',
        inset: 0,
        WebkitMask: MASK,
        mask: MASK,
        background: FROST,
        pointerEvents: 'none',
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

/**
 * One ingredient falling into the bag. It mounts when its event arrives and drops from
 * above the opening (spring easing), so it is seen sharp in the air before the frosted
 * body covers it.
 */
function Drop({ art, slot }: { art: IngredientArt; slot: (typeof BAG_SLOTS)[number] }) {
  const v = useArrive(true, 700, true);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [-150 - slot.top / 2, 0] });
  const opacity = v.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: [`${slot.rotate - 24}deg`, `${slot.rotate}deg`] });
  return (
    <Animated.View style={{ position: 'absolute', left: slot.left, top: slot.top, width: slot.size, height: slot.size, opacity, transform: [{ translateY }, { rotate }] }}>
      <View style={[styles.itemGlow, { backgroundColor: INGREDIENT_GLOW[art] }, webOnly({ filter: 'blur(18px)' })]} />
      <RawSvg markup={INGREDIENT_ART[art]} viewBox="0 0 40 40" width={slot.size} height={slot.size} overflowVisible />
    </Animated.View>
  );
}

function Sprig({ art }: { art: IngredientArt }) {
  const v = useArrive(true, 700, true);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [60, 0] });
  return (
    <Animated.View style={[styles.sprig, { opacity: v, transform: [{ translateY }, { rotate: '-10deg' }] }]}>
      <RawSvg markup={INGREDIENT_ART[art]} viewBox="0 0 40 40" width={56} height={56} overflowVisible />
    </Animated.View>
  );
}

/** See-through grocery bag (DESIGN.md 4.5). Each ingredient drops in as it arrives and the bag dips to catch it. */
export function GroceryBag({ items, emptyLabel = 'filling your bag…' }: { items: IngredientArt[]; emptyLabel?: string }) {
  const reduce = useReduceMotion();
  const dip = useRef(new Animated.Value(0)).current;
  const count = items.length;
  useEffect(() => {
    if (!count || reduce) return;
    const anim = Animated.sequence([
      Animated.delay(330),
      Animated.timing(dip, { toValue: 1, duration: 120, useNativeDriver: NATIVE }),
      Animated.timing(dip, { toValue: 0, duration: 380, easing: SPRING_EASE, useNativeDriver: NATIVE }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [count, reduce, dip]);
  const translateY = dip.interpolate({ inputRange: [0, 1], outputRange: [0, 5] });
  const scaleY = dip.interpolate({ inputRange: [0, 1], outputRange: [1, 0.975] });
  const sprig = items.find((a) => a === 'basil' || a === 'leaf');

  return (
    <Animated.View style={[styles.bag, { transform: [{ translateY }, { scaleY }] }]} aria-hidden importantForAccessibility="no-hide-descendants">
      {sprig ? <Sprig art={sprig} /> : null}
      {items.slice(0, BAG_SLOTS.length).map((art, k) => (
        <Drop key={`${k}-${art}`} art={art} slot={BAG_SLOTS[k]} />
      ))}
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
      {count === 0 ? <Text style={styles.empty}>{emptyLabel}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bag: { width: 300, height: 210, alignSelf: 'center', transformOrigin: '50% 100%' },
  sprig: { position: 'absolute', left: 132, top: 22 },
  itemGlow: { position: 'absolute', left: '10%', top: '10%', right: '10%', bottom: '10%', borderRadius: 999, opacity: 0.35 },
  shadow: { position: 'absolute', left: 40, right: 40, bottom: -4, height: 12, borderRadius: 999, backgroundColor: 'rgba(43,33,29,0.14)' },
  empty: { position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: tokens.fonts.hand, fontSize: 22, color: tokens.colors.placeholder },
});
