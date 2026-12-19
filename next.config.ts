import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : "localhost";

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
  images: {
    // Cloudflare Workers não roda o otimizador de imagens do Next; as fotos já
    // sobem comprimidas em WebP pelo painel.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: supabaseHost }],
  },
};

export default nextConfig;
