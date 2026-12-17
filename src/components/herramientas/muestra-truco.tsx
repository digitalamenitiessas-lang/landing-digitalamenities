"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  CLAVE_TRUCO,
  esPartida,
  Fosforos,
  nombreDe,
  sumarPunto,
  type Equipo,
  type Partida
} from "@/components/herramientas/truco-partida";
import { Icon } from "@/components/icon";

/** La partida de ejemplo, mano por mano: quién sumó y cuánto. Termina 11 a 9. */
const MANOS: [Equipo, number][] = [
  [0, 2], [1, 1], [0, 1], [1, 3], [0, 3], [1, 1],
  [0, 2], [1, 2], [0, 2], [1, 1], [0, 1], [1, 1]
];

const ejemplo = (manos: number): Partida => {
  const puntos: [number, number] = [0, 0];
  for (const [equipo, suma] of MANOS.slice(0, manos)) puntos[equipo] += suma;
  return { meta: 15, nombres: ["Nosotros", "Ellos"], puntos, historial: [] };
};

/** La partida empezada y sin terminar que haya en este teléfono. */
function partidaGuardada(): Partida | null {
  try {
    const leida: unknown = JSON.parse(window.localStorage.getItem(CLAVE_TRUCO) ?? "null");
    if (!esPartida(leida)) return null;
    const empezada = leida.puntos.some((p) => p > 0);
    const terminada = leida.puntos.some((p) => p >= leida.meta);
    return empezada && !terminada ? leida : null;
  } catch {
    // Sin almacenamiento: queda el ejemplo.
    return null;
  }
}

/**
 * El anotador, en chico, dentro de la home. Muestra una partida de ejemplo que
 * el scroll va anotando y que no se guarda. Si la persona ya tiene una partida
 * empezada en este teléfono, muestra esa y lo que anote acá le queda guardado.
 */
export function MuestraTruco({ href }: { href: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [partida, setPartida] = useState<Partida>(() => ejemplo(MANOS.length));
  const [modo, setModo] = useState<"ejemplo" | "tocada" | "propia">("ejemplo");
  const [anuncio, setAnuncio] = useState("");

  // Primero lo guardado: si hay una partida empezada, el ejemplo no corre nunca.
  // Si no, el ejemplo se anota solo mientras la tarjeta sube, hasta el primer toque.
  useEffect(() => {
    if (modo !== "ejemplo") return;

    const propia = partidaGuardada();
    if (propia) {
      setPartida(propia);
      setModo("propia");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pedido = 0;
    const anotar = () => {
      pedido = 0;
      const r = caja.current?.getBoundingClientRect();
      if (!r) return;
      const desde = window.innerHeight * 0.95;
      const hasta = Math.max(0, (window.innerHeight - r.height) / 2);
      const avance = Math.min(1, Math.max(0, (desde - r.top) / (desde - hasta)));
      setPartida(ejemplo(Math.round(avance * MANOS.length)));
    };
    const alMover = () => {
      pedido ||= requestAnimationFrame(anotar);
    };

    anotar();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
    };
  }, [modo]);

  const { meta, puntos } = partida;
  const ganador: Equipo | null = puntos[0] >= meta ? 0 : puntos[1] >= meta ? 1 : null;

  const aplicar = (siguiente: Partida) => {
    if (siguiente === partida) return;
    setPartida(siguiente);
    setAnuncio(
      `${nombreDe(siguiente, 0)} ${siguiente.puntos[0]}, ${nombreDe(siguiente, 1)} ${siguiente.puntos[1]}`
    );
    if (modo === "propia") {
      try {
        window.localStorage.setItem(CLAVE_TRUCO, JSON.stringify(siguiente));
      } catch {
        // No poder guardar no rompe la muestra.
      }
    } else {
      setModo("tocada");
    }
  };

  const deshacer = () => {
    const ultimo = partida.historial[partida.historial.length - 1];
    if (!ultimo) return;
    const nuevos: [number, number] = [...puntos];
    nuevos[ultimo.equipo] = Math.max(0, Math.min(meta, nuevos[ultimo.equipo] - ultimo.delta));
    aplicar({ ...partida, puntos: nuevos, historial: partida.historial.slice(0, -1) });
  };

  const estado =
    ganador !== null
      ? `Ganó ${nombreDe(partida, ganador)}, ${puntos[ganador]} a ${puntos[ganador === 0 ? 1 : 0]}.`
      : modo === "propia"
        ? "Es la partida que dejaste empezada."
        : "Partida de ejemplo. Sumá un punto.";

  return (
    <>
      <div className="muestra-truco" ref={caja}>
        {([0, 1] as const).map((e) => (
          <div key={e} className="muestra-equipo">
            <p className="muestra-nombre">{nombreDe(partida, e)}</p>
            <p className="muestra-puntos">
              {puntos[e]}
              <span className="sr-only"> puntos de {meta}</span>
            </p>
            <Fosforos puntos={puntos[e]} meta={meta} enFila />
            <button
              type="button"
              className="button button-secondary"
              onClick={() => aplicar(sumarPunto(partida, e, 1))}
              disabled={ganador !== null}
              aria-label={`Sumar un punto a ${nombreDe(partida, e)}`}
            >
              +1
            </button>
          </div>
        ))}
      </div>

      <div className="muestra-estado">
        <p>{estado}</p>
        <button type="button" onClick={deshacer} disabled={!partida.historial.length}>
          Deshacer
        </button>
      </div>

      <Link className="button button-primary" href={href}>
        {modo === "propia" ? "Seguir la partida" : "Abrir el anotador"}
        <Icon name="arrow" />
      </Link>

      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </>
  );
}
