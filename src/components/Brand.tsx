import React, { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

/** Native adaptation of the supplied EyeE SVG. */
export function EyeE({
  size = 48,
  animate = false,
}: {
  size?: number;
  animate?: boolean;
}) {
  const scan = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animate) return;
    let loop: Animated.CompositeAnimation | undefined;
    let disposed = false;
    const update = (reduce: boolean) => {
      loop?.stop();
      scan.setValue(0);
      if (reduce || disposed) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scan, {
            toValue: -3,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(scan, {
            toValue: 3,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      );
      loop.start();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(update);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      update,
    );
    return () => {
      disposed = true;
      loop?.stop();
      subscription.remove();
    };
  }, [animate, scan]);
  return (
    <Animated.View
      style={{ width: size, height: size, transform: [{ translateX: scan }] }}
      accessible={false}
    >
      <Svg width={size} height={size} viewBox="6 6 88 88">
        <G>
          <Path d="M26.19 47 A24 24 0 0 1 73.81 47 Z" fill="#FFFFFF" />
          <Circle cx="54" cy="37" r="7.5" fill={tokens.colors.textPrimary} />
          {size >= 32 && <Circle cx="56.6" cy="34.3" r="2.6" fill="#FFFFFF" />}
        </G>
        <Path
          d="M16 47 H93.9 A44 44 0 0 1 92.6 61 H16 Z"
          fill={tokens.colors.textPrimary}
        />
        <Path
          d="M83.76 54 A34 34 0 1 0 75.27 72.75"
          fill="none"
          stroke={tokens.colors.textPrimary}
          strokeWidth="20"
        />
      </Svg>
    </Animated.View>
  );
}

export function SeerLogo({ size = 32 }: { size?: number }) {
  return (
    <View
      style={styles.wordmark}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Seer"
    >
      <Text
        style={[styles.letter, { fontSize: size, lineHeight: size * 1.25 }]}
      >
        s
      </Text>
      <View style={{ marginTop: size * 0.19 }}>
        <EyeE size={size * 0.52} />
      </View>
      <View style={{ marginTop: size * 0.19 }}>
        <EyeE size={size * 0.52} />
      </View>
      <Text
        style={[styles.letter, { fontSize: size, lineHeight: size * 1.25 }]}
      >
        r
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  wordmark: { flexDirection: 'row', alignItems: 'center' },
  letter: {
    fontFamily: tokens.fonts.brand,
    color: tokens.colors.textPrimary,
    letterSpacing: -0.64,
  },
});
