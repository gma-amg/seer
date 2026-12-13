import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import { tokens } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';

export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => live && setReduce(v))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

interface DropInProps {
  children: React.ReactNode;
  delay?: number;
  /** Start offset in px (negative = falls from above). */
  from?: number;
  /** Extra rotation at the start, settles to 0 (the piece keeps its own rotation). */
  spin?: number;
  style?: StyleProp<ViewStyle>;
}

/** Kit motion: a piece drops into place with a soft spring. Static with reduced motion. */
export function DropIn({ children, delay = 0, from = -18, spin = 0, style }: DropInProps) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const anim = Animated.spring(v, { toValue: 1, delay, ...tokens.motion.drop, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [reduce, delay, v]);

  const opacity = v.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: 'clamp' });
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: [`${spin}deg`, '0deg'] });

  return <Animated.View style={[style, { opacity, transform: [{ translateY }, { rotate }] }]}>{children}</Animated.View>;
}

/** Slow paper-float bob used for prints scattered on the welcome screen. */
export function Float({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.sin);
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 1800, easing: ease, useNativeDriver: NATIVE }),
        Animated.timing(v, { toValue: 0, duration: 1800, easing: ease, useNativeDriver: NATIVE }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [reduce, delay, v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  return <Animated.View style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}

const NO_SHRINK = { flexShrink: 0, whiteSpace: 'nowrap' } as TextStyle;

/** Endless ticker line (static and left-aligned with reduced motion). */
export function Marquee({ text, style, speed = 40 }: { text: string; style?: StyleProp<TextStyle>; speed?: number }) {
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce || width === 0) return;
    x.setValue(0);
    const anim = Animated.loop(
      Animated.timing(x, { toValue: -width, duration: (width / speed) * 1000, easing: Easing.linear, useNativeDriver: NATIVE }),
    );
    anim.start();
    return () => anim.stop();
  }, [reduce, width, speed, x]);
  return (
    <View style={{ overflow: 'hidden' }} accessible accessibilityLabel={text}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: x }] }}>
        <Text style={[style, NO_SHRINK]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {text}
        </Text>
        <Text style={[style, NO_SHRINK]}>{text}</Text>
        <Text style={[style, NO_SHRINK]}>{text}</Text>
      </Animated.View>
    </View>
  );
}

/** Types `text` out character by character while `play` is true. */
export function useTypewriter(text: string, play: boolean, stepMs = 38): string {
  const reduce = useReduceMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!play) return setN(0);
    if (reduce) return setN(text.length);
    setN(0);
    const id = setInterval(() => setN((c) => (c >= text.length ? c : c + 1)), stepMs);
    return () => clearInterval(id);
  }, [text, play, reduce, stepMs]);
  return text.slice(0, n);
}

/** Counts up 0→count, one step every `stepMs`, to reveal list items one by one. */
export function useStagger(count: number, stepMs: number, startDelay = 0): number {
  const reduce = useReduceMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (reduce) return setShown(count);
    setShown(0);
    const timers = Array.from({ length: count }, (_, i) =>
      setTimeout(() => setShown(i + 1), startDelay + stepMs * (i + 1)),
    );
    return () => timers.forEach(clearTimeout);
  }, [count, stepMs, startDelay, reduce]);
  return shown;
}

/** Kit spring ease: cubic-bezier(.34,1.56,.64,1). */
export const SPRING_EASE = Easing.bezier(0.34, 1.56, 0.64, 1);

/** 0 → 1 when `on` flips true (kit "fill-in" beat: 550ms spring transform, 450ms fade). */
export function useArrive(on: boolean, duration = 550, appear = false): Animated.Value {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(on && !appear ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(on ? 1 : 0);
      return;
    }
    const anim = Animated.timing(v, { toValue: on ? 1 : 0, duration, easing: SPRING_EASE, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [on, reduce, duration, v]);
  return v;
}

interface ArriveProps {
  on: boolean;
  children?: React.ReactNode;
  /** Start offset (px). Negative = drops from above. */
  from?: number;
  /** Start scale. */
  scale?: number;
  rotate?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fades + springs a piece into place when its content arrives. */
export function Arrive({ on, children, from = 0, scale = 1, rotate = 0, style }: ArriveProps) {
  const v = useArrive(on);
  const opacity = v.interpolate({ inputRange: [0, 0.8, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  const s = v.interpolate({ inputRange: [0, 1], outputRange: [scale, 1] });
  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }, { scale: s }, { rotate: `${rotate}deg` }] }]}>
      {children}
    </Animated.View>
  );
}

function useLoop(duration: number, phase: number, reduce: boolean) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(0);
      return;
    }
    const ease = Easing.inOut(Easing.ease);
    const half = duration / 2;
    const there = Animated.timing(v, { toValue: 1, duration: half, easing: ease, useNativeDriver: NATIVE });
    const back = Animated.timing(v, { toValue: 0, duration: half, easing: ease, useNativeDriver: NATIVE });
    const start = (((phase % duration) + duration) % duration) / duration;
    let anim: Animated.CompositeAnimation;
    if (start > 0) {
      const lead =
        start < 0.5
          ? Animated.timing(v, { toValue: 1, duration: half * (1 - start * 2), easing: ease, useNativeDriver: NATIVE })
          : Animated.timing(v, { toValue: 0, duration: half * (2 - start * 2), easing: ease, useNativeDriver: NATIVE });
      v.setValue(start < 0.5 ? start * 2 : 2 - start * 2);
      anim = Animated.sequence([lead, Animated.loop(Animated.sequence(start < 0.5 ? [back, there] : [there, back]))]);
    } else {
      v.setValue(0);
      anim = Animated.loop(Animated.sequence([there, back]));
    }
    anim.start();
    return () => anim.stop();
  }, [duration, phase, reduce, v]);
  return v;
}

/** Sticker float (kit f1–f4): 0 → -9px → 0. `phase` = negative CSS delay in ms. */
export const FLOAT_LOOPS = [
  { duration: 3200, phase: 0 },
  { duration: 3800, phase: 1200 },
  { duration: 2900, phase: 600 },
  { duration: 4200, phase: 2000 },
] as const;

export function FloatLoop({
  children,
  loop = 0,
  amplitude = 9,
  style,
}: {
  children: React.ReactNode;
  loop?: number;
  amplitude?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReduceMotion();
  const { duration, phase } = FLOAT_LOOPS[loop % FLOAT_LOOPS.length];
  const v = useLoop(duration, phase, reduce);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -amplitude] });
  return <Animated.View style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Reading-card sway between two angles (kit: 3.6s). */
export function Sway({
  children,
  from,
  to,
  phase = 0,
  style,
}: {
  children: React.ReactNode;
  from: number;
  to: number;
  phase?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReduceMotion();
  const v = useLoop(3600, phase, reduce);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: [`${from}deg`, `${to}deg`] });
  return <Animated.View style={[style, { transform: [{ rotate }] }]}>{children}</Animated.View>;
}

/** Outlined sparkle twinkle (kit tw 1.8s / tw2 2.3s). */
export function Twinkle({ children, slow, style }: { children: React.ReactNode; slow?: boolean; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const v = useLoop(slow ? 2300 : 1800, slow ? 900 : 0, reduce);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '20deg'] });
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.4] });
  return <Animated.View style={[style, { opacity, transform: [{ scale }, { rotate }] }]}>{children}</Animated.View>;
}

/** Live dot pulse (opacity 1 → .35, 1.1s). */
export function Pulse({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const v = useLoop(1100, 0, reduce);
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] });
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}

/** Tweens a number toward `target` (for running totals). */
export function useCountUp(target: number, duration = 500): number {
  const reduce = useReduceMotion();
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduce) {
      from.current = target;
      setValue(target);
      return;
    }
    const start = from.current;
    const t0 = Date.now();
    let raf = 0;
    const tick = () => {
      const k = Math.min(1, (Date.now() - t0) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      const next = start + (target - start) * eased;
      from.current = next;
      setValue(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduce]);
  return value;
}
