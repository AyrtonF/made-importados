"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { Loader2, MessageCircle, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { checkout } from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { cartSubtotal, useCart } from "@/store/cart";
import { CartLine } from "./cart-line";

export function CheckoutForm({ deliveryText }: { deliveryText?: string }) {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-96" />;
  return <CheckoutFormInner deliveryText={deliveryText} />;
}

function CheckoutFormInner({ deliveryText }: { deliveryText?: string }) {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(() => localStorage.getItem("made-nome") ?? "");
  const [method, setMethod] = useState<"entrega" | "retirada">("entrega");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-16 text-center">
        <ShoppingBag className="size-12 text-dourado" />
        <h1 className="font-display text-3xl">Sua sacola está vazia</h1>
        <p className="text-sm text-muted-foreground">Escolha seus perfumes e finalize o pedido pelo WhatsApp.</p>
        <Button asChild className="rounded-full" size="lg">
          <Link href="/perfumes">Ver perfumes</Link>
        </Button>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await checkout({
        customerName: name,
        deliveryMethod: method,
        location,
        notes,
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      });
      if (!res.ok) {
        setError(res.error);
        toast.error(res.error);
        return;
      }
      localStorage.setItem("made-nome", name.trim());
      clear();
      // navegação direta: não é bloqueada como pop-up no celular
      window.location.href = res.url;
    });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <section aria-labelledby="itens">
        <h2 id="itens" className="eyebrow mb-2 text-dourado-escuro">Itens</h2>
        <div className="divide-y divide-border border-y border-border">
          {items.map((i) => (
            <CartLine key={i.id} item={i} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="text-xl font-semibold">{formatBRL(cartSubtotal(items))}</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          O valor final é confirmado no atendimento. Frete e forma de pagamento são combinados no WhatsApp.
        </p>
      </section>

      <form onSubmit={submit} className="h-fit rounded-2xl border border-border bg-white p-5 sm:p-7" noValidate>
        <h2 className="font-display text-2xl">Finalizar pelo WhatsApp</h2>
        <p className="mt-1 text-sm text-muted-foreground">Seu pedido chega pronto na conversa com a Made.</p>

        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="nome">Seu nome</Label>
            <Input id="nome" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required className="h-11" />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Como prefere receber?</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["entrega", "retirada"] as const).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMethod(m)}
                  aria-pressed={method === m}
                  className={cn(
                    "h-11 rounded-full border text-sm transition-colors",
                    method === m ? "border-marrom bg-marrom text-marfim" : "border-input bg-white hover:bg-rose-nevoa",
                  )}
                >
                  {m === "entrega" ? "Entrega" : "Retirada"}
                </button>
              ))}
            </div>
            {deliveryText && <p className="text-xs text-muted-foreground">{deliveryText}</p>}
          </fieldset>

          {method === "entrega" && (
            <div className="space-y-2">
              <Label htmlFor="local">Bairro e cidade</Label>
              <Input id="local" autoComplete="address-level2" placeholder="Ex.: Boa Viagem, Recife" value={location} onChange={(e) => setLocation(e.target.value)} maxLength={120} className="h-11" />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="obs">Observação (opcional)</Label>
            <Textarea id="obs" placeholder="Ex.: é para presente" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={400} rows={3} />
          </div>

          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

          <Button type="submit" size="lg" disabled={pending} className="h-12 w-full rounded-full bg-[#1f7a4d] text-white hover:bg-[#19663f]">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <MessageCircle className="size-4" />}
            Enviar pedido no WhatsApp
          </Button>
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Seu nome e bairro são usados só para atender este pedido.
          </p>
        </div>
      </form>
    </div>
  );
}
