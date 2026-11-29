import { defineTheme } from "@hyper-elements/react";

export const FONT_CDN = "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl";
export const serif = "'Instrument Serif', Georgia, 'Times New Roman', serif";
export const mono = "'IBM Plex Mono', Menlo, Consolas, monospace";
export const sans = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

export const webFonts = [
  { family: "Instrument Serif", src: `${FONT_CDN}/instrumentserif/InstrumentSerif-Regular.ttf`, format: "truetype" as const, weight: 400 },
  { family: "Instrument Serif", src: `${FONT_CDN}/instrumentserif/InstrumentSerif-Italic.ttf`, format: "truetype" as const, weight: 400, style: "italic" as const },
  { family: "IBM Plex Mono", src: `${FONT_CDN}/ibmplexmono/IBMPlexMono-Regular.ttf`, format: "truetype" as const, weight: 400 },
  { family: "IBM Plex Mono", src: `${FONT_CDN}/ibmplexmono/IBMPlexMono-SemiBold.ttf`, format: "truetype" as const, weight: 600 },
];

export const ink = {
  paper: "#f5f1e8", card: "#fffdf7", ink: "#17150f", muted: "#6d675b", rule: "#ddd6c6", wash: "#ece6d8",
  gold: "#b8892c", silver: "#8d929b", bronze: "#a3633b",
};
export const medal = (rank: number) => (rank === 1 ? ink.gold : rank === 2 ? ink.silver : rank === 3 ? ink.bronze : ink.rule);

export const podium = defineTheme({
  colors: {
    background: ink.paper, foreground: ink.ink, primary: ink.ink, primaryForeground: ink.card,
    muted: ink.muted, border: ink.rule, card: ink.card, wash: ink.wash, gold: ink.gold, silver: ink.silver, bronze: ink.bronze,
  },
  fonts: { body: sans, heading: serif, mono },
  fontSizes: { body: 15 },
  lineHeights: { body: 1.55 },
  elements: {
    Heading: {
      fontWeight: 400, lineHeight: 1.1,
      by: { level: { 1: { fontSize: 44, mobile: { fontSize: 34 } }, 2: { fontSize: 28 }, 3: { fontSize: 20 } } },
    },
    Button: { borderRadius: 2, padding: [12, 22], fontFamily: mono, fontSize: 13, letterSpacing: 0.5, hover: { backgroundColor: "#3a352b" } },
  },
  styles: {
    card: { backgroundColor: ink.card, padding: 28, gap: 16, border: `1px solid ${ink.rule}` },
    label: { fontFamily: mono, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: ink.muted },
    num: { fontFamily: mono },
  },
});
