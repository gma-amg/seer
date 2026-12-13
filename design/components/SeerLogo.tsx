import React from "react";
import { EyeE } from "./EyeE";

/** Wordmark (eyes blink + glance by default; pass animate={false} for static): "s" + eye-e + eye-e + "r" in Fraunces 600 (Soft 100, Wonk on). Needs theme.css fonts. */
export function SeerLogo({
  size = 48, ink = "var(--ink)", sclera = "#FFFFFF", pupil = "var(--ink)", animate = true,
}: { size?: number; ink?: string; sclera?: string; pupil?: string; animate?: boolean }) {
  const e = { size: "0.52em", ink, sclera, pupil, animate, catchlight: size >= 32,
    style: { verticalAlign: "-0.015em", margin: "0 0.015em" } as React.CSSProperties };
  return (
    <span role="img" aria-label="Seer" style={{
      fontFamily: "Fraunces, Georgia, serif", fontWeight: 600, fontVariationSettings: '"SOFT" 100, "WONK" 1',
      fontSize: size, lineHeight: 1, letterSpacing: "-0.02em", color: ink, whiteSpace: "nowrap", display: "inline-block",
    }}>
      <span aria-hidden>s</span><EyeE {...e} /><EyeE {...e} /><span aria-hidden>r</span>
    </span>
  );
}

/* Colourways
   Light:   <SeerLogo />                                         ink e, milk eye
   Cobalt:  <SeerLogo ink="#F6EEE1" sclera="#F5CE5A" />          on #2F4DB0
   Cocoa:   <SeerLogo ink="#F6EEE1" sclera="#A9D6DB" />          on #5B2418
   Tomato:  <SeerLogo />                                         on #D8452B
*/
