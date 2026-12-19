"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cartCount, useCart } from "@/store/cart";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/perfumes", label: "Perfumes" },
  { href: "/perfumes?promo=1", label: "Promoções" },
  { href: "/sobre", label: "Sobre e contato" },
];

export function Header({ announcement }: { announcement?: string }) {
  const pathname = usePathname();
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const [menuOpen, setMenuOpen] = useState(false);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;

  return (
    <header className="sticky top-0 z-40">
      {announcement && (
        <div className="bg-ebano px-4 py-2 text-center text-[11px] tracking-[0.12em] text-dourado sm:text-xs">{announcement}</div>
      )}
      <div className="border-b border-border/70 bg-marfim/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-20 sm:px-6 lg:px-8">
          <div className="justify-self-start">
            <Logo />
          </div>
          <div className="justify-self-center">
            <nav className="hidden items-center gap-7 lg:flex xl:gap-10" aria-label="Principal">
              {NAV.map((n) => {
                const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href.split("?")[0]) && !n.href.includes("?");
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={cn(
                      "eyebrow text-[11px] transition-colors hover:text-rose",
                      active ? "text-marrom underline decoration-dourado decoration-1 underline-offset-8" : "text-marrom/80",
                    )}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="-mr-2 flex items-center justify-end">
            <button
              onClick={() => setOpen(true)}
              className="relative inline-flex size-11 items-center justify-center rounded-full hover:bg-rose-nevoa"
              aria-label={`Abrir sacola, ${count} ${count === 1 ? "item" : "itens"}`}
            >
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="absolute right-1 top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-marrom px-1 text-[10px] font-semibold text-marfim">
                  {count}
                </span>
              )}
            </button>
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button className="inline-flex size-11 items-center justify-center rounded-full hover:bg-rose-nevoa lg:hidden" aria-label="Abrir menu">
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[82vw] max-w-sm bg-marfim">
                <SheetHeader>
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <Logo className="mt-2" />
                </SheetHeader>
                <nav className="mt-4 flex flex-col px-4">
                  {NAV.map((n) => (
                    <Link
                      key={n.href}
                      href={n.href}
                      onClick={() => setMenuOpen(false)}
                      className="border-b border-border py-4 font-display text-2xl text-marrom"
                    >
                      {n.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
