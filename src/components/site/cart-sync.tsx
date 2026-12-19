"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";

/** Alinha a sacola salva no navegador com preços e estoque atuais. */
export function CartSync({ fresh }: { fresh: Record<string, { unitPrice: number; stock: number }> }) {
  const sync = useCart((s) => s.sync);
  useEffect(() => {
    const run = () => sync(fresh);
    if (useCart.persist.hasHydrated()) run();
    return useCart.persist.onFinishHydration(run);
  }, [fresh, sync]);
  return null;
}
