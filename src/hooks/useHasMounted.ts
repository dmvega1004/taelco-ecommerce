import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Devuelve true solo después de que el componente se hidrató en el cliente.
// Evita el patrón setState-dentro-de-useEffect (renders en cascada) usado
// anteriormente para el mismo propósito.
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
