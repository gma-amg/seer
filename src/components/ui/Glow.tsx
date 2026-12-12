import React, { useId } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

interface GlowProps {
  color: string;
  /** Diameter of the blob before blur (design spec: 70 / 56 px). */
  size: number;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Soft colour blob that glows through frosted panels. Rendered as a radial
 * falloff (≈ blur 22) so it looks the same on web, iOS and Android.
 */
export function Glow({ color, size, opacity = 0.85, style }: GlowProps) {
  const id = `glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const blur = tokens.blur.glow;
  const full = size + blur * 2;
  const inner = size / 2 / (full / 2);
  return (
    <Svg
      width={full}
      height={full}
      style={[{ position: 'absolute', marginLeft: -blur, marginTop: -blur }, style]}
      pointerEvents="none"
    >
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset={String(inner * 0.55)} stopColor={color} stopOpacity={opacity * 0.85} />
          <Stop offset={String(inner)} stopColor={color} stopOpacity={opacity * 0.45} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={full / 2} cy={full / 2} r={full / 2} fill={`url(#${id})`} />
    </Svg>
  );
}
