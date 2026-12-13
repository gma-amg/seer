import React from "react";

/** The Seer eye-e. Its upper bowl is an eye with a pupil and catchlight. */
export type EyeEProps = {
  size?: number | string;      // px number or CSS length (e.g. "0.52em" inside the wordmark)
  ink?: string;                // letter colour
  sclera?: string;             // eye white
  pupil?: string;
  catchlight?: boolean;        // turn off below ~48px
  animate?: boolean;           // blink + glance (logo)
  scan?: boolean;              // pupil scans left/right (AI is reading)
  title?: string;              // accessible name; omit when decorative
  style?: React.CSSProperties;
};

export function EyeE({
  size = 48, ink = "var(--ink)", sclera = "#FFFFFF", pupil = "var(--ink)",
  catchlight = true, animate = false, scan = false, title, style,
}: EyeEProps) {
  const s = typeof size === "number" ? `${size}px` : size;
  return (
    <svg viewBox="6 6 88 88" width={s} height={s} style={style}
      role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}
      className={"seer-eye" + (animate ? " seer-eye--animate" : "") + (scan ? " seer-eye--scan" : "")}>
      <g className="seer-eye__lid">
        <path d="M26.19 47 A24 24 0 0 1 73.81 47 Z" fill={sclera} />
        <g className="seer-eye__pupil">
          <circle cx="54" cy="37" r={catchlight ? 7.5 : 9} fill={pupil} />
          {catchlight && <circle cx="56.6" cy="34.3" r="2.6" fill="#FFFBF4" />}
        </g>
      </g>
      <path d="M16 47 H93.9 A44 44 0 0 1 92.6 61 H16 Z" fill={ink} />
      <path d="M83.76 54 A34 34 0 1 0 75.27 72.75" fill="none" stroke={ink} strokeWidth={20} />
    </svg>
  );
}

/* Keyframes live in theme.css (seerBlink, seerGlance, seerScan). Reduced motion turns them off. */
