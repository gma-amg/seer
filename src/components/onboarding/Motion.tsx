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
