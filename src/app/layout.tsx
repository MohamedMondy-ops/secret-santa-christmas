import type { Metadata } from "next";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import { LanguageProvider } from "@/components/LanguageContext";
import { ChristmasAtmosphere } from "@/components/ChristmasAtmosphere";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secret Santa | سكرت سنتا - قرعة هدايا الكريسمس السرية",
  description:
    "تطبيق سكرت سنتا لقرعة هدايا الكريسمس السرية من شيت الأسماء بحساب خاص لكل مشارك وخصوصية تامة.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <LanguageProvider>
          <ChristmasAtmosphere />
          <div className="site-shell">
            <Navbar />
            <main className="main-container">{children}</main>
            <footer className="site-footer">
              Secret Santa Christmas Exchange &bull; Powered by Next.js &amp; Supabase
            </footer>
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
