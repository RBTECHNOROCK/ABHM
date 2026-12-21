import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HideOnAdmin from "@/components/layout/HideOnAdmin";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import WhatsAppWidget from "@/components/layout/home/WhatsAppWidget";
import BackButton from "@/components/layout/BackButton";
import HtmlLangSync from "@/components/providers/HtmlLangSync";

export const metadata: Metadata = {
  title: "अखिल भारतीय हिन्दू महासभा",
  description: "राष्ट्र सेवा, समाज सेवा और संगठन की शक्ति — अखिल भारतीय हिन्दू महासभा",
  
  // ADDED: Favicon configuration
  icons: {
    icon: "/images/favicon_io/favicon.ico",      // Standard browser tab icon
    shortcut: "/images/favicon_io/favicon.ico",  // Older browsers
    apple: "/images/favicon_io/favicon.png",     // Apple devices (iPhone/iPad home screen)
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <body>
        <LanguageProvider>
           <HtmlLangSync />  
          <HideOnAdmin>
            <Header />
          </HideOnAdmin>
          
             {/* ✅ ADDED BACK BUTTON HERE */}
          <HideOnAdmin>
            <BackButton />
          </HideOnAdmin>
          
          {children}
          
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>

          <HideOnAdmin>
            <WhatsAppWidget />
          </HideOnAdmin>

        </LanguageProvider>
      </body>
    </html>
  );
}