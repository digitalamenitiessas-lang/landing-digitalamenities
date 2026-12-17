"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import { Captura } from "@/components/captura";
import type { Pantalla } from "@/data/casos";

type VisorPantallasProps = {
  pantallas: Pantalla[];
  /** Nombre accesible del grupo de pestañas. */
  etiqueta: string;
  sizes: string;
};

/** Pestañas para recorrer las pantallas de un sistema. Flechas, Inicio y Fin. */
export function VisorPantallas({ pantallas, etiqueta, sizes }: VisorPantallasProps) {
  const base = useId();
  const [activa, setActiva] = useState(0);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  function mover(evento: KeyboardEvent) {
    const ultimo = pantallas.length - 1;
    const destino = {
      ArrowRight: activa === ultimo ? 0 : activa + 1,
      ArrowLeft: activa === 0 ? ultimo : activa - 1,
      Home: 0,
      End: ultimo
    }[evento.key];

    if (destino === undefined) return;
    evento.preventDefault();
    elegir(destino);
    botones.current[destino]?.focus({ preventScroll: true });
  }

  function elegir(indice: number) {
    setActiva(indice);
    const boton = botones.current[indice];
    const lista = boton?.parentElement;
    // En el celular las pestañas se deslizan: la elegida queda siempre a la vista.
    if (boton && lista) {
      lista.scrollTo({ left: boton.offsetLeft - lista.offsetLeft - 20, behavior: "smooth" });
    }
  }

  return (
    <div className="visor">
      <div className="visor-tabs" role="tablist" aria-label={etiqueta} onKeyDown={mover}>
        {pantallas.map((pantalla, indice) => (
          <button
            key={pantalla.id}
            ref={(nodo) => {
              botones.current[indice] = nodo;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${pantalla.id}`}
            aria-controls={`${base}-panel-${pantalla.id}`}
            aria-selected={indice === activa}
            tabIndex={indice === activa ? 0 : -1}
            onClick={() => elegir(indice)}
          >
            {pantalla.titulo}
          </button>
        ))}
      </div>

      {pantallas.map((pantalla, indice) => (
        <div
          key={pantalla.id}
          role="tabpanel"
          id={`${base}-panel-${pantalla.id}`}
          aria-labelledby={`${base}-tab-${pantalla.id}`}
          hidden={indice !== activa}
          className="visor-panel"
        >
          <p className="visor-texto">{pantalla.texto}</p>
          <div className="marco">
            <Captura
              escritorio={pantalla.escritorio}
              celular={pantalla.celular}
              alt={pantalla.alt}
              sizes={sizes}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
