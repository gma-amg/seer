import React, { useMemo } from 'react';
import { Platform, StyleProp, ViewStyle } from 'react-native';
import { RawSvg } from './RawSvg';
import { RISO_ART_MARKUP, RisoArt } from './riso/art';
import { tokens } from '@/theme/tokens';

export type { RisoArt } from './riso/art';

const DEFS = `<defs>
<filter id="seerRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="seerGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.10  0 0 0 2.4 -1.15"/></filter>
<filter id="seerSpeck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="21" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.8 -1.55"/></filter>
<filter id="seerLift" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="2.2" flood-color="#5B2418" flood-opacity="0.22"/></filter>
</defs>`;

/** Riso filters (hand-cut edges, print grain). Render once at the app root. */
export function RisoDefs() {
  if (Platform.OS !== 'web') return null;
  return React.createElement('svg', {
    width: 0,
    height: 0,
    'aria-hidden': true,
    style: { position: 'absolute', width: 0, height: 0 },
    dangerouslySetInnerHTML: { __html: DEFS },
  });
}

/** Grain + white speck layers laid over a 160x120 print. */
export const PRINT_GRAIN = `<rect width="160" height="120" filter="url(#seerGrain)" opacity="0.45" style="mix-blend-mode:multiply"/><rect width="160" height="120" filter="url(#seerSpeck)" opacity="0.5"/>`;

export function risoMarkup(art: RisoArt | 'pending', bg?: string) {
  const fill = bg ?? tokens.riso.tiles[art];
  const shapes =
    art === 'pending' ? '<circle cx="80" cy="60" r="34" fill="#F7F4EF"/>' : RISO_ART_MARKUP[art];
  return `<rect width="160" height="120" fill="${fill}"/><g filter="url(#seerRough)">${shapes}</g>${PRINT_GRAIN}`;
}

interface RisoTileProps {
  art: RisoArt | 'pending';
  width: number | string;
  height: number | string;
  bg?: string;
  style?: StyleProp<ViewStyle>;
}

/** A riso print tile: flat inks, hand-cut edges and grain. The art crops to fill. */
export function RisoTile({ art, width, height, bg, style }: RisoTileProps) {
  const markup = useMemo(() => risoMarkup(art, bg), [art, bg]);
  return (
    <RawSvg
      markup={markup}
      viewBox="0 0 160 120"
      preserveAspectRatio="xMidYMid slice"
      width={width}
      height={height}
      style={style}
    />
  );
}
