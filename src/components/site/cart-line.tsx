"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { useCart, type CartItem } from "@/store/cart";
import { ProductImage } from "./product-image";

export function CartLine({ item, onNavigate }: { item: CartItem; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const maxQty = useCart((s) => s.maxQty);
  return (
    <div className="flex gap-4 py-4">
      <Link href={`/perfume/${item.slug}`} onClick={onNavigate} className="w-20 shrink-0 sm:w-24">
        <ProductImage src={item.image} alt={item.name} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        {item.brand && <p className="eyebrow text-[10px] text-dourado-escuro">{item.brand}</p>}
        <p className="mt-1 text-sm font-medium leading-snug">
          {item.name}
          {item.volume_ml ? <span className="text-muted-foreground"> · {item.volume_ml}ml</span> : null}
        </p>
        <p className="mt-1 text-sm">{formatBRL(item.unitPrice)}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="inline-flex items-center rounded-full border border-border bg-white">
            <button
              className="inline-flex size-9 items-center justify-center rounded-full hover:bg-rose-nevoa"
              onClick={() => setQuantity(item.id, item.quantity - 1)}
              aria-label={`Diminuir quantidade de ${item.name}`}
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-6 text-center text-sm font-medium" aria-live="polite">{item.quantity}</span>
            <button
              className="inline-flex size-9 items-center justify-center rounded-full hover:bg-rose-nevoa disabled:opacity-30"
              onClick={() => setQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= Math.min(item.stock, maxQty)}
              aria-label={`Aumentar quantidade de ${item.name}`}
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <button
            className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-rose-nevoa hover:text-destructive"
            onClick={() => remove(item.id)}
            aria-label={`Remover ${item.name}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
