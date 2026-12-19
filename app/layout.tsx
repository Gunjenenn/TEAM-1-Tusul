import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./_components/authContext";
import { LanguageProvider } from "./_components/languageContext";
import Navbar from "./_components/navbar";
import LoadingState from "./_components/loadingState";
import ScrollBackdrop from "./_components/scrollBackdrop";

const display = Playfair_Display({ subsets: ["latin", "cyrillic"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Tanii Minii kiichen",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${display.variable} ${sans.variable}`}>
      <body>
        <ScrollBackdrop />
        <Suspense fallback={<LoadingState />}>
          <LanguageProvider>
            <AuthProvider>
              <Navbar />
              <main className="container main">{children}</main>
            </AuthProvider>
          </LanguageProvider>
        </Suspense>
      </body>
    </html>
  );
}
