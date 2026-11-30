"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { medirVista } from "@/lib/medir";

/** Cuenta una vista cada vez que cambia la página (también al navegar sin recargar). */
export function Medicion() {
  const pathname = usePathname();

  useEffect(() => {
    medirVista();
  }, [pathname]);

  return null;
}
