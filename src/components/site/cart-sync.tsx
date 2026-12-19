"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";

/** Alinha a sacola salva no navegador com preços e estoque atuais. */
export function CartSync({ fresh, maxQty }: { fresh: Record<string, { unitPrice: number; stock: number }>; maxQty: number }) {
  const sync = useCart((s) => s.sync);
  useEffect(() => {
    const run = () => sync(fresh, maxQty);
    if (useCart.persist.hasHydrated()) run();
    return useCart.persist.onFinishHydration(run);
  }, [fresh, maxQty, sync]);
  return null;
}
