import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import SupabaseProvider from "./providers/supabase-provider";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

const titleFont = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-title",
});

const textFont = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-text",
});

export const metadata: Metadata = {
  title: "Big Factory",
  description: "Développement culturel & hip-hop",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body
        className={`
          ${titleFont.variable}
          ${textFont.variable}
          font-text
          antialiased
          text-white
          bg-black
        `}
      >
        <SupabaseProvider>
          <div className="relative min-h-screen overflow-hidden">

            {/* BACKGROUND GLOBAL - IDENTIQUE AU HOME */}
            <div className="fixed inset-0 z-0">
              <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black" />
              <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-cyan-900/30 to-black/80" />
            </div>

            <div className="relative z-10 min-h-screen flex flex-col">
              <Header />

              <main className="flex-1">
                {children}
              </main>

              <Footer />
            </div>
          </div>
        </SupabaseProvider>
      </body>
    </html>
  );
}