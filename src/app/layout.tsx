import type { Metadata, Viewport } from "next";
import { fontDisplay, fontLabel, fontMono } from "./fonts-v4";
import "./globals.css";
import JsonLd from "@/components/JsonLd";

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
    <html
      lang="en"
      className={`dark ${fontDisplay.variable} ${fontMono.variable} ${fontLabel.variable}`}
    >
      <body className="min-h-screen antialiased">
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
