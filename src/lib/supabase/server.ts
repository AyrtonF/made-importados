import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

/** Cliente com a sessão da administradora (cookies). Só em Server Actions/Route Handlers. */
export async function getServerClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // chamado de um Server Component: ignorar
        }
      },
    },
  });
}

/** Garante que quem chama é administradora. Lança erro caso contrário. */
export async function requireAdmin() {
  if (!isSupabaseConfigured) throw new Error("Supabase não configurado");
  const supabase = await getServerClient();
  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) throw new Error("Sessão expirada. Entre de novo.");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("Acesso negado");
  return { supabase, user: userData.user };
}
