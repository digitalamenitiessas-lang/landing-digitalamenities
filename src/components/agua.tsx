"use client";

import { useEffect, useRef } from "react";

/** Igual que el dibujo de venecitas.svg: 26px de venecita y 2 de junta. */
const PASO = 28;
const LADO = 26;
const VELOCIDAD = 420; // px por segundo
const ANCHO = 40; // grosor del anillo

type Onda = { x: number; y: number; nace: number; alcance: number; fuerza: number };

type AguaProps = {
  /** Cada vez que cambia, sale una onda desde el elemento con `data-onda`. */
  pulso?: number;
};

/**
 * Ondas sobre las venecitas del contenedor. Marcan de dónde sale un cambio
 * (una reserva, una comisión) y responden al puntero. El dibujo corre solo
 * mientras hay ondas vivas; con movimiento reducido no hace nada.
 */
export function Agua({ pulso = 0 }: AguaProps) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const lanzar = useRef<((x: number, y: number, alcance: number, fuerza: number) => void) | null>(
    null
  );

  useEffect(() => {
    const canvas = lienzo.current;
    const fondo = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !fondo || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ondas: Onda[] = [];
    let cuadro = 0;
    let ultimo = { x: -999, y: -999 };

    const medir = () => {
      canvas.width = fondo.clientWidth;
      canvas.height = fondo.clientHeight;
    };
    const observador = new ResizeObserver(medir);
    observador.observe(fondo);

    const dibujar = (ahora: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ondas = ondas.filter((o) => ((ahora - o.nace) / 1000) * VELOCIDAD < o.alcance + ANCHO * 2);

      const luz = new Map<number, number>();
      const columnas = Math.ceil(canvas.width / PASO);
      const filas = Math.ceil(canvas.height / PASO);

      for (const onda of ondas) {
        const radio = Math.max(0, ((ahora - onda.nace) / 1000) * VELOCIDAD);
        const resto = Math.max(0, 1 - radio / onda.alcance);
        const borde = radio + ANCHO * 2;
        const desdeX = Math.max(0, Math.floor((onda.x - borde) / PASO));
        const hastaX = Math.min(columnas - 1, Math.ceil((onda.x + borde) / PASO));
        const desdeY = Math.max(0, Math.floor((onda.y - borde) / PASO));
        const hastaY = Math.min(filas - 1, Math.ceil((onda.y + borde) / PASO));

        for (let fila = desdeY; fila <= hastaY; fila++) {
          for (let columna = desdeX; columna <= hastaX; columna++) {
            const distancia = Math.hypot(
              columna * PASO + PASO / 2 - onda.x,
              fila * PASO + PASO / 2 - onda.y
            );
            const anillo = Math.exp(-(((distancia - radio) / ANCHO) ** 2));
            if (anillo < 0.05) continue;
            const clave = fila * columnas + columna;
            luz.set(clave, (luz.get(clave) ?? 0) + anillo * resto * onda.fuerza);
          }
        }
      }

      for (const [clave, valor] of luz) {
        const columna = clave % columnas;
        const fila = (clave - columna) / columnas;
        // Cada venecita refleja distinto, como las de verdad.
        const brillo = 0.65 + ((clave * 7919) % 100) / 285;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.7, valor * brillo)})`;
        ctx.fillRect(columna * PASO + 1, fila * PASO + 1, LADO, LADO);
      }

      cuadro = ondas.length > 0 ? requestAnimationFrame(dibujar) : 0;
    };

    lanzar.current = (x, y, alcance, fuerza) => {
      ondas = [...ondas.slice(-7), { x, y, nace: performance.now(), alcance, fuerza }];
      if (!cuadro) cuadro = requestAnimationFrame(dibujar);
    };

    const tocar = (evento: PointerEvent) => {
      const caja = canvas.getBoundingClientRect();
      const x = evento.clientX - caja.left;
      const y = evento.clientY - caja.top;
      const apreto = evento.type === "pointerdown";
      if (!apreto && Math.hypot(x - ultimo.x, y - ultimo.y) < 70) return;
      ultimo = { x, y };
      lanzar.current?.(x, y, apreto ? 320 : 150, apreto ? 0.6 : 0.35);
    };

    fondo.addEventListener("pointermove", tocar, { passive: true });
    fondo.addEventListener("pointerdown", tocar, { passive: true });

    return () => {
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      fondo.removeEventListener("pointermove", tocar);
      fondo.removeEventListener("pointerdown", tocar);
      lanzar.current = null;
    };
  }, []);

  useEffect(() => {
    const fondo = lienzo.current?.parentElement;
    const origen = fondo?.querySelector("[data-onda]");
    if (!fondo || !origen) return;

    // Espera a que la escena termine de acomodarse.
    const espera = window.setTimeout(() => {
      const caja = fondo.getBoundingClientRect();
      const punto = origen.getBoundingClientRect();
      if (caja.bottom < 0 || caja.top > window.innerHeight) return;
      lanzar.current?.(
        punto.left + punto.width / 2 - caja.left,
        punto.top + punto.height / 2 - caja.top,
        Math.max(520, caja.width * 0.8),
        0.75
      );
    }, 320);

    return () => window.clearTimeout(espera);
  }, [pulso]);

  return <canvas ref={lienzo} className="agua" aria-hidden="true" />;
}
