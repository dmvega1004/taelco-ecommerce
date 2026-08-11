import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// 1. Inicializamos la fuente tipográfica limpia
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// 2. Configuración SEO para que Google te encuentre
export const metadata: Metadata = {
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
        {children}
      </body>
    </html>
  );
}