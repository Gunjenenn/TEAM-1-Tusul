import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "./_components/authContext";
import { LanguageProvider } from "./_components/languageContext";
import Navbar from "./_components/navbar";
import LoadingState from "./_components/loadingState";

export const metadata: Metadata = {
  title: "Tanii Minii kiichen",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn">
      <body>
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
