import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

export type LineArtName =
  | 'bowl'
  | 'plate'
  | 'cup'
  | 'house'
  | 'torii'
  | 'plane'
  | 'plant'
  | 'lamp'
  | 'book'
  | 'bulb';

interface LineArtProps {
  name: LineArtName;
  color: string;
  width: number;
  height: number;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Single-colour naive line drawings (viewBox 120×90, stroke 1.5, round caps,
 * no fills). Never mix colours inside one drawing.
 */
export function LineArt({
  name,
  color,
  width,
  height,
  strokeWidth = tokens.lineArt.strokeWidth,
  style,
}: LineArtProps) {
  const p = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={width} height={height} viewBox="0 0 120 90" style={style}>
      {renderArt(name, p)}
    </Svg>
  );
}

function renderArt(name: LineArtName, p: Record<string, unknown>) {
  switch (name) {
    case 'bowl':
      return (
        <>
          <Path d="M22 50 H98" {...p} />
          <Path d="M24 50 Q60 90 96 50" {...p} />
          <Path d="M36 48 q6 -12 12 -2 q6 -12 12 -2 q6 -12 12 -2 q6 -12 12 -2" {...p} />
          <Circle cx={48} cy={34} r={5} {...p} />
          <Circle cx={70} cy={32} r={5} {...p} />
          <Path d="M58 26 c4 -6 10 -6 12 -4 c-3 5 -8 6 -12 4z" {...p} />
        </>
      );
    case 'plate':
      return (
        <>
          <Circle cx={60} cy={48} r={24} {...p} />
          <Circle cx={60} cy={48} r={16} {...p} />
          <Path d="M52 44 l6 6 M64 42 l2 8" {...p} />
        </>
      );
    case 'cup':
      return (
        <>
          <Path d="M40 36 L44 72 Q60 78 76 72 L80 36" {...p} />
          <Ellipse cx={60} cy={36} rx={20} ry={4} {...p} />
          <Path d="M80 44 q12 0 10 12 q-2 8 -12 7" {...p} />
          <Path d="M52 26 q-4 -6 0 -12 M62 26 q-4 -6 0 -12 M72 26 q-4 -6 0 -12" {...p} />
          <Ellipse cx={60} cy={78} rx={30} ry={4} {...p} />
        </>
      );
    case 'house':
      return (
        <>
          <Path d="M30 76 V40 L60 20 L90 40 V76 Z" {...p} />
          <Path d="M54 76 V58 H66 V76" {...p} />
          <Path d="M40 48 h10 M70 48 h10" {...p} />
        </>
      );
    case 'torii':
      return (
        <>
          <Path d="M24 26 Q60 18 96 26" {...p} />
          <Path d="M30 34 H90" {...p} />
          <Path d="M40 24 V80 M80 24 V80" {...p} />
          <Path d="M60 34 V26" {...p} />
          <Path d="M18 80 H102" {...p} />
          <Circle cx={98} cy={14} r={6} {...p} />
        </>
      );
    case 'plane':
      return (
        <>
          <Path d="M28 62 L92 30" {...p} />
          <Path d="M60 46 L70 70 L76 52" {...p} />
          <Path d="M44 54 L40 66" {...p} />
        </>
      );
    case 'plant':
      return (
        <>
          <Path d="M46 60 H74 L70 82 H50 Z" {...p} />
          <Path d="M60 60 C 58 44, 62 32, 60 18" {...p} />
          <Path d="M60 46 C 48 42, 42 34, 44 26 C 54 30, 58 38, 60 46 Z" {...p} />
          <Path d="M60 40 C 72 36, 78 28, 76 20 C 66 24, 62 32, 60 40 Z" {...p} />
        </>
      );
    case 'lamp':
      return (
        <>
          <Path d="M32 70 H88" {...p} />
          <Path d="M40 70 V46 Q40 36 50 36 H70 Q80 36 80 46 V70" {...p} />
          <Path d="M60 24 V36" {...p} />
          <Path d="M50 24 H70" {...p} />
        </>
      );
    case 'book':
      return (
        <>
          <Path d="M60 30 C 50 24, 36 24, 26 28 V72 C 36 68, 50 68, 60 74 Z" {...p} />
          <Path d="M60 30 C 70 24, 84 24, 94 28 V72 C 84 68, 70 68, 60 74" {...p} />
          <Path d="M34 40 q10 -3 18 0 M34 50 q10 -3 18 0 M68 40 q10 -3 18 0" {...p} />
        </>
      );
    case 'bulb':
      return (
        <>
          <Path d="M60 18 C 46 18, 38 28, 38 40 C 38 50, 46 54, 48 62 H72 C 74 54, 82 50, 82 40 C 82 28, 74 18, 60 18 Z" {...p} />
          <Path d="M50 70 H70 M53 77 H67" {...p} />
          <Path d="M56 50 l4 -6 l4 6" {...p} />
        </>
      );
    default:
      return null;
  }
}
