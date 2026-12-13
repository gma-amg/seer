/** Seer – Tailwind theme extension. Colours read the CSS variables in theme.css so dark mode works. */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)", surface: { 1: "var(--surface-1)", 2: "var(--surface-2)" },
        ink: "var(--ink)", muted: "var(--muted)", hairline: "var(--hairline)", glass: "var(--glass)",
        tomato: "var(--tomato)", cobalt: "var(--cobalt)", butter: "var(--butter)", sky: "var(--sky)", cocoa: "var(--cocoa)",
        sage: "var(--sage)", blush: "var(--blush)", "cobalt-tint": "var(--cobalt-tint)", "butter-tint": "var(--butter-tint)",
      },
      fontFamily: { display: ["Fraunces", "Georgia", "serif"], sans: ["DM Sans", "system-ui", "sans-serif"], hand: ["Caveat Brush", "cursive"] },
      fontSize: {
        "display-xl": ["34px", "38px"], "display-l": ["28px", "32px"], section: ["24px", "28px"], title: ["18px", "22px"], headline: ["18px", "24px"],
        body: ["16px", "24px"], small: ["14px", "20px"], caption: ["12px", "16px"], label: ["11px", { lineHeight: "14px", letterSpacing: "0.12em" }],
      },
      borderRadius: { sm: "10px", md: "14px", card: "20px", lg: "24px" },
      boxShadow: { soft: "var(--shadow-soft)", folder: "var(--shadow-folder)", thumb: "var(--shadow-thumb)", nav: "var(--shadow-nav)" },
      backdropBlur: { glass: "14px", nav: "18px" },
      transitionTimingFunction: { pop: "cubic-bezier(.34,1.56,.64,1)" },
    },
  },
};
