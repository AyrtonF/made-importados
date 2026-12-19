import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true só no navegador, depois da hidratação (evita divergência com o HTML do servidor). */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
