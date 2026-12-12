import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

export type EyeMotion = 'none' | 'scan' | 'glance' | 'blink' | 'wink';

interface EyeEProps {
  size?: number;
  ink?: string;
  sclera?: string;
  pupil?: string;
  /** Turn off below ~48px. */
  catchlight?: boolean;
  motion?: EyeMotion;
  /** Accessible name; omit when decorative. */
  title?: string;
  style?: StyleProp<ViewStyle>;
}

const VIEW = 88; // viewBox "6 6 88 88"

/** The Seer eye-e. Its upper bowl is an eye with a pupil and catchlight. */
export function EyeE({
  size = 48,
  ink = tokens.colors.ink,
  sclera = tokens.colors.white,
  pupil = tokens.colors.ink,
  catchlight = size >= 48,
  motion = 'none',
  title,
  style,
}: EyeEProps) {
  const pupilX = useRef(new Animated.Value(0)).current;
  const lid = useRef(new Animated.Value(1)).current;
  const unit = size / VIEW;

  useEffect(() => {
    let cancelled = false;
    let anim: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled || reduce || motion === 'none') return;
        if (motion === 'scan') {
          pupilX.setValue(-5);
          anim = Animated.loop(
            Animated.sequence([
              Animated.timing(pupilX, { toValue: 3, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
              Animated.timing(pupilX, { toValue: -5, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
            ]),
          );
        } else if (motion === 'glance') {
          anim = Animated.loop(
            Animated.sequence([
              Animated.delay(2800),
              Animated.timing(pupilX, { toValue: -4, duration: 500, useNativeDriver: true }),
              Animated.delay(2100),
              Animated.timing(pupilX, { toValue: 0, duration: 500, useNativeDriver: true }),
              Animated.delay(1100),
            ]),
          );
        } else {
          const close = Animated.timing(lid, { toValue: 0.08, duration: 110, useNativeDriver: true });
          const open = Animated.timing(lid, { toValue: 1, duration: 140, useNativeDriver: true });
          anim =
            motion === 'wink'
              ? Animated.sequence([Animated.delay(150), close, Animated.delay(120), open])
              : Animated.sequence([Animated.delay(350), close, open]);
        }
        anim.start();
      });
    return () => {
      cancelled = true;
      anim?.stop();
    };
  }, [motion, pupilX, lid]);

  const translateX = Animated.multiply(pupilX, unit);
  const lidOriginY = `${((47 - 6) / VIEW) * 100}%`;
  const pupilCx = motion === 'scan' ? 52 : 54;

  return (
    <View
      style={[{ width: size, height: size }, style]}
      accessible={!!title}
      accessibilityRole={title ? 'image' : undefined}
      accessibilityLabel={title}
      importantForAccessibility={title ? 'yes' : 'no-hide-descendants'}
    >
      <Animated.View
        style={[
          { position: 'absolute', width: size, height: size },
          { transformOrigin: `50% ${lidOriginY}`, transform: [{ scaleY: lid }] },
        ]}
      >
        <Svg width={size} height={size} viewBox="6 6 88 88">
          <Path d="M26.19 47 A24 24 0 0 1 73.81 47 Z" fill={sclera} />
        </Svg>
        <Animated.View
          style={{ position: 'absolute', width: size, height: size, transform: [{ translateX }] }}
        >
          <Svg width={size} height={size} viewBox="6 6 88 88">
            <Circle cx={pupilCx} cy={37} r={catchlight ? 7.5 : 9} fill={pupil} />
            {catchlight ? <Circle cx={pupilCx + 2.6} cy={34.3} r={2.6} fill="#FFFBF4" /> : null}
          </Svg>
        </Animated.View>
      </Animated.View>
      <Svg width={size} height={size} viewBox="6 6 88 88" style={{ position: 'absolute' }}>
        <Path d="M16 47 H93.9 A44 44 0 0 1 92.6 61 H16 Z" fill={ink} />
        <Path d="M83.76 54 A34 34 0 1 0 75.27 72.75" fill="none" stroke={ink} strokeWidth={20} />
      </Svg>
    </View>
  );
}
