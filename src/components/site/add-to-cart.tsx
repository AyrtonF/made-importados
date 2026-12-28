"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart, type CartItem } from "@/store/cart";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  item,
  className,
  size = "default",
  label = "Adicionar à sacola",
  openDrawer = true,
}: {
  item: Omit<CartItem, "quantity">;
  className?: string;
  size?: "default" | "sm" | "lg";
  label?: string;
  openDrawer?: boolean;
}) {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const inCart = useCart((s) => s.items.find((i) => i.id === item.id)?.quantity ?? 0);
  const maxQty = useCart((s) => s.maxQty);
  const soldOut = item.stock <= 0;
  const maxed = !soldOut && inCart >= Math.min(item.stock, maxQty);

  return (
    <Button
      type="button"
      size={size}
      disabled={soldOut || maxed}
      className={cn("rounded-full tracking-wide", className)}
      onClick={() => {
        const ok = add(item);
        if (ok) {
          // A gaveta já mostra o item; o aviso por cima cobriria o título dela.
          if (openDrawer) setOpen(true);
          else toast.success(`${item.name} foi para a sacola`);
        }
      }}
    >
      <ShoppingBag className="size-4" aria-hidden />
      {soldOut ? "Esgotado" : maxed ? (inCart >= item.stock ? "Limite do estoque" : "Limite por pedido") : label}
    </Button>
  );
}
