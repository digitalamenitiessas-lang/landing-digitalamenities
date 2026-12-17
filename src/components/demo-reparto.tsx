"use client";

import { useEffect, useId, useState } from "react";

const SERVICIOS = [
  { id: "balayage", nombre: "Balayage", precio: 115000 },
  { id: "color", nombre: "Color completo", precio: 62000 },
  { id: "corte", nombre: "Corte y brushing", precio: 28000 }
];

const EQUIPO = [
  { id: "noelia", nombre: "Noelia", comision: 30 },
  { id: "daiana", nombre: "Daiana", comision: 35 },
  { id: "gisela", nombre: "Gisela", comision: 40 }
];

// A mano y no con toLocaleString: el servidor y el navegador tienen que
// escribir exactamente lo mismo.
const pesos = (n: number) => `$ ${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

/**
 * Recreación del reparto de un ticket de Malala: servicio + profesional =
 * comisión y lo que queda para el salón. Arranca sin profesional; el scroll la
 * elige y el ticket se reparte. Importes y porcentajes de ejemplo.
 */
export function DemoReparto({ paso }: { paso: number }) {
  const base = useId();
  const [servicio, setServicio] = useState(SERVICIOS[0]);
  const [persona, setPersona] = useState<(typeof EQUIPO)[number] | null>(null);

  useEffect(() => {
    setPersona(paso === 0 ? null : EQUIPO[0]);
  }, [paso]);

  const comision = persona ? (servicio.precio * persona.comision) / 100 : 0;

  return (
    <div className="demo demo-reparto">
      <fieldset>
        <legend>Servicio</legend>
        {SERVICIOS.map((s) => (
          <label key={s.id}>
            <input
              type="radio"
              name={`${base}-servicio`}
              checked={s.id === servicio.id}
              onChange={() => setServicio(s)}
            />
            <span>
              {s.nombre} <small>{pesos(s.precio)}</small>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset data-onda={paso < 2 ? "" : undefined}>
        <legend>Lo hizo</legend>
        {EQUIPO.map((p) => (
          <label key={p.id}>
            <input
              type="radio"
              name={`${base}-persona`}
              checked={p.id === persona?.id}
              onChange={() => setPersona(p)}
            />
            <span>
              {p.nombre} <small>{p.comision}%</small>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="demo-ticket">
        <p className="demo-total">
          Total del ticket <b>{pesos(servicio.precio)}</b>
        </p>
        <div className="demo-reparto-barra" aria-hidden="true">
          <span style={{ transform: `scaleX(${(persona?.comision ?? 0) / 100})` }} />
        </div>
        <dl>
          <div>
            <dt>{persona ? `Para ${persona.nombre}` : "Para quien atendió"}</dt>
            <dd>{persona ? pesos(comision) : "Elegí quién"}</dd>
          </div>
          <div>
            <dt>Para el salón</dt>
            <dd>{persona ? pesos(servicio.precio - comision) : "–"}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
