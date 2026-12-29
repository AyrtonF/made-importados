import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : "localhost";

// O mesmo site abre com e sem www; o Google deve ver um endereço só.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null;

const nextConfig: NextConfig = {
  // Cache Components fica desligado: o adaptador OpenNext (Cloudflare) é mais
  // estável com o modelo de ISR clássico (revalidate + revalidatePath).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    if (!siteUrl || siteUrl.hostname.startsWith("www.")) return [];
    return [
      {
        // /api fica de fora: a rotina do dólar não segue redirecionamento.
        source: "/:path((?!api/).*)",
        has: [{ type: "host" as const, value: `www.${siteUrl.hostname}` }],
        destination: `${siteUrl.origin}/:path`,
        permanent: true,
      },
    ];
  },
  images: {
    // Cloudflare Workers não roda o otimizador de imagens do Next; as fotos já
    // sobem comprimidas em WebP pelo painel.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: supabaseHost }],
  },
};

export default nextConfig;
