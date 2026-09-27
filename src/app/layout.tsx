import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { localBusinessSchema } from "@/lib/schema";
import JsonLd from "@/components/seo/JsonLd";
import GoogleAnalytics from "@/components/seo/GoogleAnalytics";
import OrigenAnuncio from "@/components/seo/OrigenAnuncio";
import "./globals.css";

// 1. Inicializamos la fuente tipográfica limpia
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// 2. Configuración SEO para que Google te encuentre
export const metadata: Metadata = {
  // Resuelve las URLs relativas de Open Graph a absolutas
  metadataBase: new URL(SITE_URL),
  title: "TAELCO E-commerce | Seguridad Electrónica",
  description: "Equipos premium de automatización, motores BFT, LiftMaster y biometría.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 3. Tu solución contra las extensiones del navegador
    <html lang="es" suppressHydrationWarning> 
      <body className={`${inter.variable} font-sans`}>
        <JsonLd data={localBusinessSchema()} />
        {children}
        {/* Solo carga con NEXT_PUBLIC_GA_ID, con consentimiento y fuera del panel */}
        <GoogleAnalytics />
        {/* Marca las visitas desde Google Ads para identificarlas en WhatsApp */}
        <OrigenAnuncio />
      </body>
    </html>
  );
}