import type { Metadata, Viewport } from "next";
import { Italiana, Poppins } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const italiana = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-italiana", display: "swap" });
const poppins = Poppins({ weight: ["300", "400", "500", "600"], subsets: ["latin"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Made Importados · Perfumaria árabe e importada", template: "%s · Made Importados" },
  description: "Perfumes árabes e importados selecionados, com atendimento personalizado pelo WhatsApp.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "Made Importados" },
};

export const viewport: Viewport = { themeColor: "#1E1614" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${italiana.variable} ${poppins.variable}`}>
      <body className="min-h-svh">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
