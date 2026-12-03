import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HideOnAdmin from "@/components/layout/HideOnAdmin";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import WhatsAppWidget from "@/components/layout/home/WhatsAppWidget";

export const metadata: Metadata = {
  title: "अखिल भारतीय हिन्दू महासभा",
  description: "राष्ट्र सेवा, समाज सेवा और संगठन की शक्ति — अखिल भारतीय हिन्दू महासभा",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi">
      <body>
        <LanguageProvider>
          
          <HideOnAdmin>
            <Header />
          </HideOnAdmin>
          
          {children}
          
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>

          {/* 2. Place the WhatsApp Widget here, wrapped in HideOnAdmin */}
          <HideOnAdmin>
            <WhatsAppWidget />
          </HideOnAdmin>

        </LanguageProvider>
      </body>
    </html>
  );
}