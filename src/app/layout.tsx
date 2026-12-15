import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import JsonLd from "@/components/JsonLd";
import "./globals.css";

const sans = localFont({
  src: "./fonts/SpaceGrotesk.woff2",
  variable: "--font-sans",
  weight: "300 700",
  display: "swap",
});

const display = localFont({
  src: "./fonts/Jersey20.woff2",
  variable: "--font-display",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

const mono = localFont({
  src: "./fonts/DepartureMono-Regular.woff2",
  variable: "--font-mono",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

const title = "Aakarsh Singh — Full-stack & AI Engineer";
const description =
  "Full-stack and AI engineer at Foyer Tech working on Merlin AI and Thine. Explore my skills in AI agents, React Native, TypeScript, databases and cloud infrastructure.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aakarshsingh.in"),
  title,
  description,
  authors: [{ name: "Aakarsh Singh" }],
  openGraph: {
    title,
    description,
    type: "website",
    images: [{ url: "/valley.webp", width: 1672, height: 941, alt: "A developer overlooking a mountain valley" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/valley.webp"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#a8dcff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
