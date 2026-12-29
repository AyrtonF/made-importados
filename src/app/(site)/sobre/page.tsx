import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/site/icons";
import { SectionTitle } from "@/components/site/ornament";
import { getSettings } from "@/lib/data";
import { SITE_NAME } from "@/lib/site";
import { CONTACT_MESSAGE, whatsappLink } from "@/lib/whatsapp";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Sobre e contato",
  description: `Conheça a ${SITE_NAME} e fale com a loja pelo WhatsApp ou Instagram para escolher seu perfume.`,
  alternates: { canonical: "/sobre" },
};

export default async function SobrePage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <SectionTitle eyebrow="Nossa história" title="Sobre a Made" as="h1" />
      <p className="mt-10 whitespace-pre-line text-center text-lg leading-relaxed text-marrom/90">{s.about_text}</p>
      {s.delivery_text && (
        <div className="mt-12 rounded-2xl border border-border bg-white p-6 text-center">
          <p className="eyebrow mb-2 text-dourado-escuro">Entregas</p>
          <p className="text-sm leading-relaxed">{s.delivery_text}</p>
        </div>
      )}
      <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
        <a href={whatsappLink(s.whatsapp_number, CONTACT_MESSAGE)} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-marrom px-8 text-sm text-marfim hover:bg-ebano">
          <MessageCircle className="size-4" /> Falar no WhatsApp
        </a>
        <a href={`https://www.instagram.com/${s.instagram_handle}/`} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-marrom px-8 text-sm hover:bg-marrom hover:text-marfim">
          <InstagramIcon className="size-4" /> @{s.instagram_handle}
        </a>
      </div>
    </div>
  );
}
