import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Barlow_Condensed, Playfair_Display } from "next/font/google";
import "./globals.css";

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const displayFont = Barlow_Condensed({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const serifFont = Playfair_Display({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ResolveMate — Autonomous AI Customer Resolution Teammate",
  description: "Enterprise platform coordinating employee investigations, policy-compliant actions, and verified customer resolutions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sansFont.variable} ${displayFont.variable} ${serifFont.variable}`}>
      <body className="min-h-screen overflow-x-hidden bg-brand-cream text-brand-deep antialiased selection:bg-brand-rock/30 selection:text-brand-deep">
        {children}
      </body>
    </html>
  );
}
