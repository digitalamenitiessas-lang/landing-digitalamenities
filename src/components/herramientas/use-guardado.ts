"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * useState que se guarda en localStorage. Arranca con `inicial` (igual en el
 * servidor y en el cliente, así no hay error de hidratación) y recién después
 * de montar carga lo guardado. Si lo guardado no pasa `esValido` (de una
 * versión vieja, o tocado a mano), se ignora.
 *
 * localStorage puede fallar (modo privado, almacenamiento lleno o bloqueado):
 * en ese caso la herramienta funciona igual, solo que no recuerda.
 */
export function useGuardado<T>(
  clave: string,
  inicial: T,
  esValido: (valor: unknown) => valor is T
): [T, (valor: T | ((anterior: T) => T)) => void, boolean] {
  const [valor, setValor] = useState<T>(inicial);
  const [cargado, setCargado] = useState(false);
  const validar = useRef(esValido);

  useEffect(() => {
    try {
      const crudo = window.localStorage.getItem(clave);
      if (crudo) {
        const leido: unknown = JSON.parse(crudo);
        if (validar.current(leido)) setValor(leido);
      }
    } catch {
      // Sin almacenamiento: seguimos con el valor inicial.
    }
    setCargado(true);
  }, [clave]);

  useEffect(() => {
    if (!cargado) return;
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Ídem: no poder guardar no rompe la herramienta.
    }
  }, [clave, valor, cargado]);

  const actualizar = useCallback((nuevo: T | ((anterior: T) => T)) => setValor(nuevo), []);

  return [valor, actualizar, cargado];
}

/** Abre WhatsApp con el texto listo para elegir a quién mandarlo. */
export const linkCompartirWhatsApp = (texto: string) =>
  `https://wa.me/?text=${encodeURIComponent(texto)}`;
