import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import JsonLd from "@/components/JsonLd";

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aakarsh Singh — Full-Stack & Real-Time Systems Engineer",
  description:
    "Editorial portfolio of Aakarsh Singh, full-stack and real-time systems engineer building AI-augmented products and resilient interfaces.",
  authors: [{ name: "Aakarsh Singh" }],
  creator: "Aakarsh Singh",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Aakarsh Singh — Full-Stack & Real-Time Systems Engineer",
    description:
      "Real-time systems, AI-augmented products, clean interfaces.",
    type: "website",
    locale: "en_US",
  },
  icons: {
    icon: "/image.png",
    shortcut: "/image.png",
    apple: "/image.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${instrumentSerif.variable} ${jetbrainsMono.variable} min-h-screen antialiased`}
      >
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
