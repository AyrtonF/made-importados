import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/site/icons";
import type { Settings } from "@/lib/types";
import { CONTACT_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { Logo } from "./logo";

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="pattern-star relative mt-24 bg-ebano text-marfim/80">
      <div className="absolute inset-0 bg-ebano/95" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-3 lg:px-8">
        <div className="flex flex-col items-center gap-4 sm:items-start">
          <Logo light />
          <p className="max-w-xs text-center text-sm leading-relaxed sm:text-left">
            Perfumaria árabe e importada, com atendimento personalizado.
          </p>
        </div>
        <div className="text-center sm:text-left">
          <p className="eyebrow mb-4 text-dourado">Navegue</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-dourado" href="/perfumes">Todos os perfumes</Link></li>
            <li><Link className="hover:text-dourado" href="/perfumes?promo=1">Promoções</Link></li>
            <li><Link className="hover:text-dourado" href="/sobre">Sobre e contato</Link></li>
          </ul>
        </div>
        <div className="text-center sm:text-left">
          <p className="eyebrow mb-4 text-dourado">Atendimento</p>
          <ul className="space-y-3 text-sm">
            <li>
              <a className="inline-flex items-center gap-2 hover:text-dourado" href={whatsappLink(settings.whatsapp_number, CONTACT_MESSAGE)} target="_blank" rel="noopener">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 hover:text-dourado" href={`https://www.instagram.com/${settings.instagram_handle}/`} target="_blank" rel="noopener">
                <InstagramIcon className="size-4" /> @{settings.instagram_handle}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10 px-6 py-5 text-center text-xs text-marfim/50">
        © {new Date().getFullYear()} Made Importados. Preços e estoque sujeitos a confirmação no atendimento.
      </div>
    </footer>
  );
}
