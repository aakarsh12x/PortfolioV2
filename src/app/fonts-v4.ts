import localFont from "next/font/local";

export const fontDisplay = localFont({
  src: [
    {
      path: "./fonts/Gambetta-Variable.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "./fonts/Gambetta-VariableItalic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-display",
  display: "swap",
  preload: true,
  adjustFontFallback: "Times New Roman",
});

export const fontMono = localFont({
  src: [
    {
      path: "./fonts/DepartureMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-mono",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
});

export const fontLabel = localFont({
  src: [
    {
      path: "./fonts/IMFellEnglish-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-label",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

