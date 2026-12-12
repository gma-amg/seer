import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleProp, View, ViewStyle } from 'react-native';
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
  /** 'glance' = logo idle loop (blink + look around); 'scan' = reading/loading (use ≥56px). */
  motion?: EyeMotion;
  /** Pupil offset in viewBox units, eased over 300ms (reading "looking around"). Overrides `motion`'s pupil. */
  look?: [number, number];
  /** Accessible name; omit when decorative. */
  title?: string;
  style?: StyleProp<ViewStyle>;
}

const VIEW = 88; // viewBox "6 6 88 88"
const NATIVE = Platform.OS !== 'web';
const EASE = Easing.inOut(Easing.ease);
const LINEAR = Easing.linear;

type Frames = [percent: number, value: number][];
// Keyframes from the design kit (theme.css), in viewBox units.
const BLINK: Frames = [[0, 1], [88, 1], [91, 0.08], [94, 1], [100, 1]];
const GLANCE: Frames = [[0, 0], [30, 0], [38, -5], [58, -5], [66, 2], [82, 2], [100, 0]];
const SCAN_X: Frames = [[0, -11], [14, -4], [28, 3], [42, 10], [48, 10], [56, -11], [70, -3], [84, 9], [92, 9], [100, -11]];
const SCAN_Y: Frames = [[0, -2], [48, -2], [56, 3], [92, 3], [100, -2]];
const READ_BLINK: Frames = [[0, 1], [93, 1], [96, 0.1], [100, 1]];

function keyframes(value: Animated.Value, frames: Frames, total: number, easing: (t: number) => number) {
  value.setValue(frames[0][1]);
  return Animated.sequence(
    frames.slice(1).map(([pct, v], i) =>
      Animated.timing(value, {
        toValue: v,
        duration: ((pct - frames[i][0]) / 100) * total,
        easing,
        useNativeDriver: NATIVE,
      }),
    ),
  );
}

/** The Seer eye-e. Its upper bowl is an eye with a pupil and catchlight. */
export function EyeE({
  size = 48,
  ink = tokens.colors.ink,
  sclera = tokens.colors.white,
  pupil = tokens.colors.ink,
  catchlight = size >= 48,
  motion = 'none',
  look,
  title,
  style,
}: EyeEProps) {
  const pupilX = useRef(new Animated.Value(0)).current;
  const pupilY = useRef(new Animated.Value(0)).current;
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
          // Reading two lines left-to-right, with a quick blink (kit: 2.4s loop).
          anim = Animated.parallel([
            Animated.loop(keyframes(pupilX, SCAN_X, 2400, EASE)),
            Animated.loop(keyframes(pupilY, SCAN_Y, 2400, EASE)),
            Animated.loop(keyframes(lid, READ_BLINK, 2400, LINEAR)),
          ]);
        } else if (motion === 'glance') {
          // Logo idle: blink every 4.5s, look left then right every 7s.
          anim = Animated.parallel([
            Animated.loop(keyframes(lid, BLINK, 4500, LINEAR)),
            Animated.loop(keyframes(pupilX, GLANCE, 7000, EASE)),
          ]);
        } else {
          const close = Animated.timing(lid, { toValue: 0.08, duration: 110, useNativeDriver: NATIVE });
          const open = Animated.timing(lid, { toValue: 1, duration: 140, useNativeDriver: NATIVE });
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
  }, [motion, pupilX, pupilY, lid]);

  const lookX = look?.[0] ?? 0;
  const lookY = look?.[1] ?? 0;
  const looking = !!look;
  useEffect(() => {
    if (!looking) return;
    let cancelled = false;
    let anim: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        const x = reduce ? 0 : lookX;
        const y = reduce ? 0 : lookY;
        anim = Animated.parallel([
          Animated.timing(pupilX, { toValue: x, duration: 300, easing: EASE, useNativeDriver: NATIVE }),
          Animated.timing(pupilY, { toValue: y, duration: 300, easing: EASE, useNativeDriver: NATIVE }),
        ]);
        anim.start();
      });
    return () => {
      cancelled = true;
      anim?.stop();
    };
  }, [looking, lookX, lookY, pupilX, pupilY]);

  const translateX = Animated.multiply(pupilX, unit);
  const translateY = Animated.multiply(pupilY, unit);
  const lidOriginY = `${((47 - 6) / VIEW) * 100}%`;
  const pupilCx = motion === 'scan' || looking ? 52 : 54;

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
          style={{ position: 'absolute', width: size, height: size, transform: [{ translateX }, { translateY }] }}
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
