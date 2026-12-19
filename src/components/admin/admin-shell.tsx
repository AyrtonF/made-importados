"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  BadgeDollarSign, Boxes, ExternalLink, Image as ImageIcon, LayoutDashboard, Loader2, LogOut, Menu,
  Package, Percent, Receipt, Settings, Tags, Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/site/logo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";
import { errorMessage, sb } from "@/lib/admin/client";

const NAV = [
  { href: "/admin", label: "Início", icon: LayoutDashboard },
  { href: "/admin/pedidos", label: "Pedidos", icon: Receipt },
  { href: "/admin/caixa", label: "Caixa", icon: Wallet },
  { href: "/admin/produtos", label: "Produtos", icon: Package },
  { href: "/admin/estoque", label: "Estoque", icon: Boxes },
  { href: "/admin/promocoes", label: "Promoções", icon: Percent },
  { href: "/admin/dolar", label: "Dólar", icon: BadgeDollarSign },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/catalogo", label: "Categorias e marcas", icon: Tags },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

type State = "loading" | "signed-out" | "not-admin" | "ok";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>("loading");
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const client = sb();
    const check = async (s: Session | null) => {
      setSession(s);
      if (!s) return setState("signed-out");
      const { data } = await client.rpc("is_admin");
      setState(data ? "ok" : "not-admin");
    };
    client.auth.getSession().then(({ data }) => check(data.session));
    const { data } = client.auth.onAuthStateChange((_e, s) => {
      void check(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <Centered>
        <h1 className="font-display text-3xl">Painel em modo demonstração</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> e <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (veja o README) para usar o painel.
        </p>
      </Centered>
    );
  }
  if (state === "loading") {
    return (
      <Centered>
        <Loader2 className="mx-auto size-8 animate-spin text-dourado" />
      </Centered>
    );
  }
  if (state === "signed-out") return <LoginForm />;
  if (state === "not-admin") {
    return (
      <Centered>
        <h1 className="font-display text-3xl">Acesso não autorizado</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          A conta {session?.user.email} não está cadastrada como administradora.
        </p>
        <Button className="mt-6 rounded-full" variant="outline" onClick={() => sb().auth.signOut()}>
          Sair
        </Button>
      </Centered>
    );
  }

  return (
    <div className="min-h-svh bg-[#f7f2ef] lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-svh flex-col border-r border-border bg-white lg:flex">
        <div className="flex justify-center border-b border-border py-6">
          <Logo />
        </div>
        <SideNav />
        <SideFooter email={session?.user.email} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-white/90 px-4 backdrop-blur lg:hidden">
          <MobileNav email={session?.user.email} />
          <span className="font-display text-xl tracking-[0.18em]">MADE</span>
          <Link href="/" target="_blank" className="inline-flex size-10 items-center justify-center" aria-label="Ver site">
            <ExternalLink className="size-4" />
          </Link>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
              active ? "bg-marrom text-marfim" : "text-marrom hover:bg-rose-nevoa",
            )}
          >
            <Icon className="size-4" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SideFooter({ email }: { email?: string }) {
  return (
    <div className="space-y-1 border-t border-border p-3 text-sm">
      <Link href="/" target="_blank" className="flex h-10 items-center gap-3 rounded-lg px-3 hover:bg-rose-nevoa">
        <ExternalLink className="size-4" /> Ver site
      </Link>
      <button onClick={() => sb().auth.signOut()} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-rose-nevoa">
        <LogOut className="size-4" /> Sair
      </button>
      {email && <p className="truncate px-3 pt-1 text-xs text-muted-foreground">{email}</p>}
    </div>
  );
}

function MobileNav({ email }: { email?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="-ml-2 inline-flex size-10 items-center justify-center" aria-label="Abrir menu do painel">
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-display text-2xl font-normal">Painel</SheetTitle>
        </SheetHeader>
        <SideNav onNavigate={() => setOpen(false)} />
        <SideFooter email={email} />
      </SheetContent>
    </Sheet>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-[#f7f2ef] px-6">
      <div className="w-full max-w-md text-center">{children}</div>
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="pattern-star relative hidden items-center justify-center bg-ebano lg:flex">
        <div className="absolute inset-0 bg-ebano/90" />
        <div className="relative text-center">
          <Logo light />
          <p className="mt-6 text-sm text-marfim/70">Painel administrativo</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-marfim px-6 py-16">
        <form
          className="w-full max-w-sm space-y-5"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError(null);
            const { error } = await sb().auth.signInWithPassword({ email, password });
            if (error) setError(error.message === "Invalid login credentials" ? "E-mail ou senha incorretos" : errorMessage(error));
            setLoading(false);
          }}
        >
          <div className="text-center lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-3xl">Entrar no painel</h1>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <Input id="senha" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={loading} className="h-11 w-full rounded-full">
            {loading && <Loader2 className="size-4 animate-spin" />} Entrar
          </Button>
        </form>
      </div>
    </div>
  );
}
