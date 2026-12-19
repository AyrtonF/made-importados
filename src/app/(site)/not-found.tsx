import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-28 text-center">
      <p className="eyebrow text-dourado-escuro">Página não encontrada</p>
      <h1 className="font-display text-4xl">Esse perfume saiu da vitrine</h1>
      <Link href="/perfumes" className="mt-4 rounded-full bg-marrom px-8 py-3 text-sm text-marfim">Ver perfumes</Link>
    </div>
  );
}
