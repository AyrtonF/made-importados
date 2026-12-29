import { CartSheet } from "@/components/site/cart-sheet";
import { CartSync } from "@/components/site/cart-sync";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { ReloadOnStale } from "@/components/reload-on-stale";
import { getCatalog, getSettings } from "@/lib/data";
import { effectivePrice } from "@/lib/format";

export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, { products }] = await Promise.all([getSettings(), getCatalog()]);
  const fresh = Object.fromEntries(products.map((p) => [p.id, { unitPrice: effectivePrice(p), stock: p.stock }]));
  return (
    <>
      <ReloadOnStale />
      <Header announcement={settings.announcement} />
      <main>{children}</main>
      <Footer settings={settings} />
      <CartSheet />
      <CartSync fresh={fresh} maxQty={settings.max_qty_per_item ?? 3} />
    </>
  );
}
