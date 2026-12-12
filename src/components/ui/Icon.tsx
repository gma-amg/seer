import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

export type IconName =
  | 'search'
  | 'home'
  | 'map'
  | 'plus'
  | 'bookmark'
  | 'profile'
  | 'back'
  | 'heart'
  | 'check'
  | 'close'
  | 'chevronRight'
  | 'cup'
  | 'bowl'
  | 'navigate'
  | 'external'
  | 'minus'
  | 'pin'
  | 'phone'
  | 'globe'
  | 'play'
  | 'tag'
  | 'star'
  | 'verified'
  | 'clock';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
}

/** Thin single-stroke icons (stroke 1.6) matching the reference Home screen. */
export function Icon({
  name,
  size = tokens.size.icon,
  color = tokens.colors.ink,
  strokeWidth = 1.6,
  filled = false,
}: IconProps) {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderIcon(name, common, filled, color)}
    </Svg>
  );
}

function renderIcon(
  name: IconName,
  p: Record<string, unknown>,
  filled: boolean,
  color: string,
) {
  switch (name) {
    case 'search':
      return (
        <>
          <Circle cx={11} cy={11} r={7} {...p} />
          <Path d="M20 20l-3.5-3.5" {...p} />
        </>
      );
    case 'home':
      return <Path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" {...p} />;
    case 'map':
      return (
        <>
          <Path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" {...p} />
          <Path d="M9 4v14M15 6v14" {...p} />
        </>
      );
    case 'plus':
      return <Path d="M12 5v14M5 12h14" {...p} />;
    case 'minus':
      return <Path d="M5 12h14" {...p} />;
    case 'bookmark':
      return <Path d="M6 3h12v18l-6-4-6 4z" {...p} />;
    case 'profile':
      return (
        <>
          <Circle cx={12} cy={8} r={4} {...p} />
          <Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" {...p} />
        </>
      );
    case 'back':
      return <Path d="M15 5l-7 7 7 7" {...p} />;
    case 'chevronRight':
      return <Path d="M9 5l7 7-7 7" {...p} />;
    case 'heart':
      return (
        <Path
          d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
          {...p}
          fill={filled ? color : 'none'}
        />
      );
    case 'check':
      return <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />;
    case 'close':
      return <Path d="M6 6l12 12M18 6L6 18" {...p} />;
    case 'cup':
      return (
        <>
          <Path d="M5 9h11v5a5 5 0 0 1-10 0z" {...p} />
          <Path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" {...p} />
        </>
      );
    case 'bowl':
      return (
        <>
          <Path d="M4 11h16a8 8 0 0 1-16 0z" {...p} />
          <Path d="M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4" {...p} />
        </>
      );
    case 'navigate':
      return <Path d="M3 11l18-7-7 18-3-8z" {...p} />;
    case 'external':
      return (
        <>
          <Path d="M14 4h6v6" {...p} />
          <Path d="M20 4l-9 9" {...p} />
          <Path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" {...p} />
        </>
      );
    case 'pin':
      return (
        <>
          <Path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" {...p} />
          <Circle cx={12} cy={10} r={2.2} {...p} />
        </>
      );
    case 'phone':
      return (
        <Path
          d="M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"
          {...p}
        />
      );
    case 'globe':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" {...p} />
        </>
      );
    case 'play':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M10 8.5v7l6-3.5z" {...p} />
        </>
      );
    case 'tag':
      return (
        <>
          <Path d="M3 12V4h8l10 10-8 8z" {...p} />
          <Circle cx={7.5} cy={8.5} r={1.4} {...p} />
        </>
      );
    case 'star':
      return (
        <Path
          d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"
          {...p}
          fill={filled ? color : 'none'}
        />
      );
    case 'verified':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M8 12.5l2.7 2.7L16 9.8" {...p} />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M12 7v5l3 2" {...p} />
        </>
      );
    default:
      return null;
  }
}
