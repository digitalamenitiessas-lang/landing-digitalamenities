"use client";

import { useId, useState } from "react";

import { calcular, leerMonto, pesos } from "@/components/herramientas/cuenta-gastos";

const PERSONAS = ["Caro", "Juli", "Nico"];

/** La cuenta de Dividir gastos con tres personas de ejemplo. No guarda nada. */
export function MuestraGastos() {
  const id = useId();
  const [puso, setPuso] = useState(["18.000", "6.000", "0"]);

  const montos = puso.map(leerMonto);
  const hayErrores = montos.some((m) => Number.isNaN(m));
  const cuenta = hayErrores
    ? null
    : calcular(PERSONAS.map((nombre, i) => ({ nombre, centavos: Math.round(montos[i] * 100) })));

  return (
    <div className="muestra-gastos">
      <div className="muestra-montos">
        {PERSONAS.map((nombre, i) => (
          <label key={nombre} htmlFor={`${id}-${i}`}>
            <span>
              {nombre}
              <span className="sr-only"> puso</span>
            </span>
            <input
              id={`${id}-${i}`}
              type="text"
              inputMode="decimal"
              value={puso[i]}
              onChange={(ev) => {
                const valor = ev.target.value.slice(0, 12);
                setPuso((p) => p.map((x, j) => (j === i ? valor : x)));
              }}
              aria-invalid={Number.isNaN(montos[i]) || undefined}
              autoComplete="off"
            />
          </label>
        ))}
      </div>

      <div className="muestra-cuenta" aria-live="polite">
        {!cuenta ? (
          <p>Revisá los montos: tienen que ser números, como 12.500.</p>
        ) : cuenta.total === 0 ? (
          <p>Cargá lo que puso cada uno.</p>
        ) : cuenta.transferencias.length ? (
          <ul>
            {cuenta.transferencias.map((t) => (
              <li key={`${t.de}-${t.a}`}>
                <span>
                  {t.de} le pasa a {t.a}
                </span>
                <b>{pesos(t.centavos)}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p>Están todos a mano.</p>
        )}
      </div>
    </div>
  );
}
