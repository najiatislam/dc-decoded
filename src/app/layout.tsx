import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DC Decoded — Comics-to-Screen Continuity Graph",
  description:
    "Explore how DC Comics arcs connect to live-action films, animated movies, and TV series across continuities with spoiler protection and fidelity breakdowns.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#090D16] font-sans text-slate-100">
        {children}
      </body>
    </html>
  );
}
