import type { Metadata } from "next";
import { CheckoutForm } from "@/components/site/checkout-form";
import { SectionTitle } from "@/components/site/ornament";
import { getSettings } from "@/lib/data";

export const revalidate = 300;
export const metadata: Metadata = { title: "Sacola", robots: { index: false } };

export default async function SacolaPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionTitle eyebrow="Seu pedido" title="Sacola" className="mb-10" />
      <CheckoutForm deliveryText={settings.delivery_text} />
    </div>
  );
}
