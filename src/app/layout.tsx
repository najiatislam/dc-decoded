import type { Metadata } from "next";
import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Bebas_Neue, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import AppShell from "@/components/AppShell";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dc-decoded.vercel.app"),
  title: {
    default: "DC Decoded — Every DC Story, Explained.",
    template: "%s | DC Decoded",
  },
  description:
    "Explore how DC Comics arcs connect to live-action films, animated movies, and TV series across continuities with spoiler protection and fidelity breakdowns.",
  alternates: {
    canonical: '/',
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: '#F6F1E7',
  viewportFit: 'cover',
};

const themeInitScript = `
(function() {
  var choice = 'system';
  try {
    var stored = localStorage.getItem('dc-decoded-theme-v1');
    if (stored === 'system' || stored === 'dark' || stored === 'light') {
      choice = stored;
    }
  } catch (error) {}
  var resolved = choice === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : choice;
  document.documentElement.setAttribute('data-theme', resolved);
  var colorScheme = document.querySelector('meta[name="color-scheme"]');
  if (colorScheme) colorScheme.setAttribute('content', resolved);
  var themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute('content', resolved === 'dark' ? '#070911' : '#F6F1E7');
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${bebasNeue.variable} ${jetBrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
      </head>
      <body className="bg-corner-glow bg-halftone flex min-h-full flex-col bg-[var(--bg)] font-sans text-[var(--text-primary)]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
