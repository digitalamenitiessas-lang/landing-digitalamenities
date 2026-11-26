"use client";

/**
 * Año actual calculado en el navegador: la página se prerenderiza en el build,
 * así que un `new Date()` del servidor quedaría congelado hasta el próximo
 * deploy. El HTML estático trae el año del build y el cliente lo corrige.
 */
export function CurrentYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
