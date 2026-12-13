import React from "react";
import { RisoTile, RisoArt } from "./Riso";

/* Collage pieces that peek out of folders. Each takes a rotation; place them absolutely. */
type Pos = { rotate?: number; style?: React.CSSProperties };
const wrap = (rotate = 0, style?: React.CSSProperties): React.CSSProperties =>
  ({ position: "absolute", transform: `rotate(${rotate}deg)`, ...style });

/** White-bordered riso print with a number pill, e.g. "01". */
export function PrintCard({ art, num, w = 92, h = 100, rotate = -6, style }: Pos & { art: RisoArt; num?: string; w?: number; h?: number }) {
  return (
    <div style={{ ...wrap(rotate, style), width: w, height: h, borderRadius: 10, overflow: "hidden", border: "3px solid #fff",
      boxSizing: "border-box", boxShadow: "0 6px 14px rgba(43,33,29,.12)" }}>
      <RisoTile art={art} width={w} height={h} />
      {num && <span style={{ position: "absolute", left: 6, top: 6, fontSize: 9, fontWeight: 700, letterSpacing: ".06em",
        lineHeight: "12px", padding: "1px 6px", borderRadius: 999, background: "#fff", color: "#2B211D" }}>{num}</span>}
    </div>
  );
}

/** Handwritten sticky note with a doodled heart-and-arrow. */
export function StickyNote({ text, bg = "#F7D774", rotate = 8, style }: Pos & { text: React.ReactNode; bg?: string }) {
  return (
    <div style={{ ...wrap(rotate, style), width: 78, height: 82, background: bg, borderRadius: 6, padding: "7px 8px",
      boxSizing: "border-box", boxShadow: "0 6px 14px rgba(43,33,29,.12)" }}>
      <p style={{ margin: 0, fontFamily: "'Caveat Brush', cursive", fontSize: 15, lineHeight: "15px", color: "#5B2418" }}>{text}</p>
      <svg width="52" height="30" viewBox="0 0 52 30" aria-hidden style={{ display: "block", marginTop: 4 }} fill="none"
        stroke="#8A4A1E" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 26 C 6 16, 6 6, 13 5 C 18 4, 20 9, 20 11 C 21 7, 25 3, 29 6 C 34 10, 28 19, 20 26 Z" />
        <path d="M4 22 L46 6" /><path d="M40 4 L47 6 L43 12" /><path d="M6 24 l-3 -4 M8 25 l-4 -1" />
      </svg>
    </div>
  );
}

/** Tomato ticket stub with a scalloped tear. */
export function TicketStub({ name, price, area, rotate = 9, style }: Pos & { name: string; price: string; area: string }) {
  const scallop = "M0 0 H74 V2 " + Array.from({ length: 12 }, () => "q-3.08 4 -6.17 0").join(" ") + " Z";
  return (
    <div style={{ ...wrap(rotate, style), width: 74, filter: "drop-shadow(0 6px 10px rgba(43,33,29,.14))" }}>
      <div style={{ background: "#D8452B", borderRadius: "8px 8px 0 0", padding: "8px 8px 6px", color: "#fff" }}>
        <p style={{ margin: 0, fontSize: 9, lineHeight: "11px", fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase" }}>{name}</p>
        <div style={{ height: 1, background: "rgba(255,255,255,.5)", margin: "6px 0 4px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", gap: 4, fontSize: 8, lineHeight: "10px", fontWeight: 700, whiteSpace: "nowrap" }}>
          <span>{price}</span><span>{area}</span>
        </div>
      </div>
      <svg width="74" height="6" viewBox="0 0 74 6" aria-hidden style={{ display: "block" }}><path d={scallop} fill="#D8452B" /></svg>
    </div>
  );
}

/** Perforated postage stamp with a small riso print and a value. */
export function Stamp({ art, value, edge = "#F8EDC9", rotate = 8, style }: Pos & { art: RisoArt; value: string; edge?: string }) {
  return (
    <div style={{ ...wrap(rotate, style), width: 66, height: 80, filter: "drop-shadow(0 6px 10px rgba(43,33,29,.14))" }}>
      <svg width="66" height="80" viewBox="0 0 66 80" aria-hidden style={{ display: "block" }}>
        <rect x="2" y="2" width="62" height="76" fill="#fff" />
        <rect x="2" y="2" width="62" height="76" fill="none" stroke={edge} strokeWidth={5} strokeDasharray="0 6.2" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 7, top: 7, width: 52, height: 52, overflow: "hidden" }}><RisoTile art={art} width={52} height={52} bg="#F2A99B" /></div>
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 7, textAlign: "center", fontFamily: "Fraunces, serif", fontSize: 11, lineHeight: "12px", color: "#D8452B" }}>{value}</span>
    </div>
  );
}

/** Paint-chip strip for home/interior saves. */
export function PaintChips({ chips = [["#C8553D", "CLAY 04", "#fff"], ["#E7D8C2", "OAT 11", "#5B2418"], ["#6F9A6B", "SAGE 12", "#fff"]], rotate = 7, style }: Pos & { chips?: [string, string, string][] }) {
  return (
    <div style={{ ...wrap(rotate, style), width: 52, background: "#fff", padding: "4px 4px 12px", borderRadius: 4, display: "flex",
      flexDirection: "column", gap: 3, boxShadow: "0 6px 14px rgba(43,33,29,.12)" }}>
      {chips.map(([c, n, t]) => (
        <div key={n} style={{ height: 22, background: c, display: "flex", alignItems: "flex-end", padding: "0 5px 2px" }}>
          <span style={{ fontSize: 7, lineHeight: "9px", fontWeight: 700, color: t }}>{n}</span>
        </div>
      ))}
    </div>
  );
}
