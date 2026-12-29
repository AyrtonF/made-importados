import type { Metadata, Viewport } from "next";
import { Italiana, Poppins } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { SITE_DESCRIPTION, SITE_INDEXABLE, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const italiana = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-italiana", display: "swap" });
const poppins = Poppins({ weight: ["300", "400", "500", "600"], subsets: ["latin"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { type: "website", locale: "pt_BR", siteName: SITE_NAME },
  ...(!SITE_INDEXABLE && { robots: { index: false } }),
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
