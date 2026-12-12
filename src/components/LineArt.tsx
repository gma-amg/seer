import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { ReelCategory } from '@/types/reel';
import { tokens } from '@/theme/tokens';

/** Single-colour drawings adapted from the approved Home reference. */
export function LineArt({
  category,
  alternate = false,
  width = 120,
  height = 90,
}: {
  category: ReelCategory;
  alternate?: boolean;
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 120 90" accessible={false}>
      <G
        fill="none"
        stroke={tokens.colors.category[category].text}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {category === 'recipe' &&
          (alternate ? (
            <>
              <Circle cx="60" cy="45" r="24" />
              <Circle cx="60" cy="45" r="17" />
              <Path d="M60 33 v13 l8 5" />
            </>
          ) : (
            <>
              <Path d="M16 52 H104 M20 54 Q60 100 100 54 M34 48 q5-18 12-4 q8-18 16-2 q8-16 16-1 q8-14 14 7" />
              <Circle cx="40" cy="29" r="7" />
              <Circle cx="72" cy="27" r="7" />
              <Path d="M56 18 q8-12 16-6 q-4 7-16 6 M58 32 q-4 3-2 8" />
            </>
          ))}
        {category === 'place' &&
          (alternate ? (
            <Path d="M30 76 V40 L60 20 L90 40 V76 Z M54 76 V58 H66 V76 M40 48 h10 M70 48 h10" />
          ) : (
            <>
              <Path d="M40 36 L44 72 Q60 78 76 72 L80 36 M80 44 q12 0 10 12 q-2 8-12 7 M52 26 q-4-6 0-12 M62 26 q-4-6 0-12 M72 26 q-4-6 0-12" />
              <Ellipse cx="60" cy="36" rx="20" ry="4" />
              <Ellipse cx="60" cy="78" rx="30" ry="4" />
            </>
          ))}
        {category === 'itinerary' &&
          (alternate ? (
            <Path d="M28 62 L92 30 M60 46 L70 70 L76 52 M44 54 L40 66" />
          ) : (
            <>
              <Path d="M24 26 Q60 18 96 26 M30 34 H90 M40 24 V80 M80 24 V80 M60 34 V26 M18 80 H102" />
              <Circle cx="98" cy="14" r="6" />
            </>
          ))}
        {category === 'course' &&
          (alternate ? (
            <Path d="M28 26 Q44 20 60 30 Q76 20 92 26 V72 Q76 66 60 76 Q44 66 28 72 Z M60 30 V76 M38 38 l12 2 M70 40 l12-2 M38 48 l12 2 M70 50 l12-2" />
          ) : (
            <>
              <Path d="M46 60 H74 L70 82 H50 Z M60 60 C58 44 62 32 60 18 M60 46 C48 42 42 34 44 26 C54 30 58 38 60 46 Z M60 40 C72 36 78 28 76 20 C66 24 62 32 60 40 Z" />
            </>
          ))}
      </G>
    </Svg>
  );
}
