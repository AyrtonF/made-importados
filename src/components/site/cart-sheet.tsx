"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useHydrated } from "@/lib/use-hydrated";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatBRL } from "@/lib/format";
import { cartSubtotal, useCart } from "@/store/cart";
import { CartLine } from "./cart-line";

export function CartSheet() {
  const { items, open, setOpen } = useCart();
  const hydrated = useHydrated();
  if (!hydrated) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col bg-marfim sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-display text-2xl font-normal">Sua sacola</SheetTitle>
          <SheetDescription className="sr-only">Itens escolhidos</SheetDescription>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="size-10 text-dourado" />
            <p className="text-sm text-muted-foreground">Sua sacola está vazia.</p>
            <Button asChild variant="outline" className="rounded-full" onClick={() => setOpen(false)}>
              <Link href="/perfumes">Ver perfumes</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-border overflow-y-auto px-4">
              {items.map((i) => (
                <CartLine key={i.id} item={i} onNavigate={() => setOpen(false)} />
              ))}
            </div>
            <SheetFooter className="border-t border-border bg-white/60">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-lg font-semibold">{formatBRL(cartSubtotal(items))}</span>
              </div>
              <p className="text-xs text-muted-foreground">Frete e pagamento são combinados no WhatsApp.</p>
              <Button asChild size="lg" className="rounded-full" onClick={() => setOpen(false)}>
                <Link href="/sacola">Finalizar pedido</Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
