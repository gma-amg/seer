import React from "react";

/* Seer riso-print illustrations: flat bold shapes, hand-cut edges (seerRough) and print grain.
   Render <RisoDefs /> ONCE near the app root so the filters exist. */

export function RisoDefs() {
  return (
    <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
      <defs>
        <filter id="seerRough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="seerGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={9} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.10  0 0 0 2.4 -1.15" />
        </filter>
        <filter id="seerSpeck" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={1} seed={21} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.8 -1.55" />
        </filter>
      </defs>
    </svg>
  );
}

export type RisoArt = "pasta" | "coffee" | "torii" | "plant";
export const RISO_BG: Record<RisoArt, string> = {"pasta": "#F6A6B8", "coffee": "#9CC7F0", "torii": "#F5CE5A", "plant": "#CFE3C8"};

const ART: Record<RisoArt, JSX.Element> = {
  pasta: <><ellipse cx="83" cy="82" rx="58" ry="26" fill="#D8452B" opacity="0.35"/><ellipse cx="80" cy="78" rx="58" ry="26" fill="#FFF6E8"/><ellipse cx="80" cy="74" rx="44" ry="17" fill="#F5CE5A"/><path d="M46 74 q8 -10 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#D9A21E" strokeWidth="4" strokeLinecap="round"/><path d="M52 82 q8 -8 16 0 t16 0 t16 0" fill="none" stroke="#D9A21E" strokeWidth="4" strokeLinecap="round"/><circle cx="64" cy="66" r="10" fill="#D8452B"/><circle cx="95" cy="70" r="9" fill="#D8452B"/><circle cx="82" cy="58" r="8" fill="#B8331F"/><circle cx="61" cy="63" r="2.6" fill="#FFF6E8"/><circle cx="92" cy="67" r="2.4" fill="#FFF6E8"/><path d="M100 54 q14 -10 22 2 q-12 8 -22 -2 z" fill="#2E7D4F"/><path d="M70 50 q6 -14 18 -10 q-6 12 -18 10 z" fill="#3E9A5E"/><rect x="124" y="40" width="6" height="64" rx="3" fill="#5B2418" transform="rotate(18 127 72)"/></>,
  coffee: <><ellipse cx="82" cy="102" rx="42" ry="8" fill="#2F4DB0"/><path d="M106 50 q20 2 15 20 q-4 11 -18 8" fill="none" stroke="#FFF6E8" strokeWidth="8"/><path d="M50 38 L110 38 L102 96 Q80 104 58 96 Z" fill="#FFF6E8"/><rect x="52" y="62" width="56" height="11" fill="#2F4DB0" transform="skewX(-2)"/><ellipse cx="80" cy="38" rx="30" ry="8" fill="#6B3B22"/><path d="M76 37 q-4 -5 0 -6 q4 1 4 4 q0 -3 4 -4 q4 1 0 6 l-4 3 z" fill="#F3D9B8"/><path d="M66 26 q-6 -8 0 -14 q6 -6 0 -12 M82 24 q-6 -8 0 -14 q6 -6 0 -12 M98 26 q-6 -8 0 -14" fill="none" stroke="#FFF6E8" strokeWidth="4" strokeLinecap="round"/></>,
  torii: <><circle cx="114" cy="38" r="24" fill="#F2A99B"/><path d="M22 32 Q80 20 138 32 L138 42 Q80 32 22 42 Z" fill="#D8452B"/><rect x="38" y="52" width="84" height="8" fill="#D8452B"/><rect x="48" y="38" width="10" height="70" fill="#D8452B"/><rect x="102" y="38" width="10" height="70" fill="#D8452B"/><rect x="76" y="40" width="8" height="14" fill="#B8331F"/><rect x="0" y="104" width="160" height="16" fill="#5B2418"/></>,
  plant: <><path d="M58 84 L102 84 L96 114 L64 114 Z" fill="#C8553D"/><rect x="54" y="78" width="52" height="9" rx="2" fill="#B8462F"/><path d="M80 80 C 78 60, 80 44, 78 30" fill="none" stroke="#2E7D4F" strokeWidth="3"/><path d="M78 46 C 56 46, 40 34, 42 18 C 62 18, 76 30, 78 46 Z" fill="#2E7D4F"/><path d="M80 40 C 100 38, 116 24, 112 10 C 94 12, 82 24, 80 40 Z" fill="#3E9A5E"/><path d="M80 62 C 100 62, 118 56, 124 42 C 104 40, 86 48, 80 62 Z" fill="#2E7D4F"/><path d="M54 30 l10 8 M50 24 l12 6 M100 20 l-10 8" stroke="#CFE3C8" strokeWidth="3" strokeLinecap="round"/><circle cx="128" cy="96" r="12" fill="#F5CE5A"/></>
};

/** A riso print tile. The art crops to fill ("slice"). */
export function RisoTile({ art, width, height, bg, style }: { art: RisoArt; width: number | string; height: number | string; bg?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden width={width} height={height} style={{ display: "block", ...style }}>
      <rect width="160" height="120" fill={bg ?? RISO_BG[art]} />
      <g filter="url(#seerRough)">{ART[art]}</g>
      <rect width="160" height="120" filter="url(#seerGrain)" opacity={0.45} style={{ mixBlendMode: "multiply" }} />
      <rect width="160" height="120" filter="url(#seerSpeck)" opacity={0.5} />
    </svg>
  );
}
