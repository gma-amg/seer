import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Platform, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { PressScale } from '@/components/ui/Buttons';
import { Pulse, useReduceMotion } from '@/components/ui/Motion';
import { tokens } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';
export const NIGHT = '#0E0B0A';

/** Kit skeleton: #EFECE6 bar with a 1.4s shimmer sweep. */
export function Skeleton({ width, height, radius = 6, style }: { width: number | `${number}%`; height: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce || !w) return;
    x.setValue(0);
    const anim = Animated.loop(Animated.timing(x, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: NATIVE }));
    anim.start();
    return () => anim.stop();
  }, [reduce, w, x]);
  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: [-160, Math.max(w, 240)] });
  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={[{ width, height, borderRadius: radius, backgroundColor: '#EFECE6', overflow: 'hidden' }, style]}
    >
      {reduce ? null : (
        <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: 160, transform: [{ translateX }] }}>
          <Svg width={160} height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="seerShimmer" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#EFECE6" />
                <Stop offset="0.5" stopColor="#F8F6F2" />
                <Stop offset="1" stopColor="#EFECE6" />
              </LinearGradient>
            </Defs>
            <Rect width="160" height="100%" fill="url(#seerShimmer)" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

/** Black live-status pill used in the result headers. */
export function StatusPill({ label, ready }: { label: string; ready: boolean }) {
  return (
    <View style={styles.pill} accessibilityRole="text" accessibilityLiveRegion="polite" aria-live="polite">
      <Pulse style={[styles.dot, { backgroundColor: ready ? tokens.colors.sage : tokens.riso.inks.yellow }]} />
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  share: 'M12 3v12M7 8l5-5 5 5M5 13v6h14v-6',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  bag: 'M5 7h14l-1.5 12h-11zM9 7a3 3 0 0 1 6 0',
  tick: 'M6 12l4 4 8-8',
  play: 'M9 7l8 5-8 5z',
} as const;
export type LineIconName = keyof typeof ICONS;

export function LineIcon({ name, size = 19, color = tokens.colors.ink, width = 1.6, fill }: { name: LineIconName; size?: number; color?: string; width?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill={fill ?? 'none'} />
    </Svg>
  );
}

export function RoundIconButton({ icon, label, onPress }: { icon: LineIconName; label: string; onPress?: () => void }) {
  return (
    <PressScale onPress={onPress} style={styles.round} accessibilityRole="button" accessibilityLabel={label}>
      <LineIcon name={icon} />
    </PressScale>
  );
}

/** Back · live status · action header from the result screens. */
export function ResultHeader({ status, ready, onBack, action }: { status: string; ready: boolean; onBack: () => void; action: { icon: LineIconName; label: string } }) {
  return (
    <View style={styles.header}>
      <RoundIconButton icon="back" label="Back" onPress={onBack} />
      <StatusPill label={status} ready={ready} />
      <RoundIconButton icon={action.icon} label={action.label} />
    </View>
  );
}

export function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: tokens.radius.pill,
    backgroundColor: NIGHT,
  },
  dot: { width: 7, height: 7, borderRadius: 999 },
  pillText: { fontFamily: tokens.fonts.uiMedium, fontSize: 13, color: tokens.colors.white },
  round: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 44 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.white,
  },
  chipText: { fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: tokens.colors.ink },
});
