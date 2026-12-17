"use client";

import { useEffect, useId, useState } from "react";

/** Lo que lleva un café con leche con dos medialunas. Cantidades de ejemplo. */
const INSUMOS = [
  { id: "leche", nombre: "Leche entera", unidad: "l", hay: 48.6, minimo: 40, porVenta: 0.2, decimales: 1 },
  { id: "cafe", nombre: "Café en grano", unidad: "kg", hay: 4.9, minimo: 4, porVenta: 0.018, decimales: 2 },
  { id: "medialunas", nombre: "Medialunas", unidad: "u.", hay: 141, minimo: 140, porVenta: 2, decimales: 0 }
];

// Coma decimal escrita a mano: servidor y navegador tienen que coincidir.
const numero = (n: number, decimales: number) => n.toFixed(decimales).replace(".", ",");

/**
 * Recreación de La Vieja Escuela: una venta en Fudo descuenta, según la
 * receta, los insumos del stock. "Vender otro" repite la venta para ver cómo
 * un insumo cruza el mínimo. Stock, mínimos y recetas de ejemplo; "cerca" es
 * el margen que usa el sistema para sugerir una compra, 20 % sobre el mínimo.
 */
export function DemoFudo({ paso }: { paso: number }) {
  const vendidos = useId();
  const [extra, setExtra] = useState(0);

  useEffect(() => {
    if (paso === 0) setExtra(0);
  }, [paso]);

  const ventas = paso === 0 ? 0 : 1 + extra;

  return (
    <div className="demo demo-fudo" data-vendido={ventas > 0}>
      <div className="fudo-ticket">
        <p className="fudo-origen">Venta en Fudo · Mesa 4</p>
        <ul>
          <li>
            <span>1</span> Café con leche
          </li>
          <li>
            <span>2</span> Medialunas
          </li>
        </ul>
        <button
          type="button"
          onClick={() => setExtra((n) => n + 1)}
          disabled={paso === 0}
          aria-describedby={vendidos}
        >
          Vender otro
        </button>
        <p id={vendidos} className="fudo-vendidos" aria-live="polite">
          {ventas === 0 ? "Recién cobrada" : ventas === 1 ? "1 venta" : `${ventas} ventas`}
        </p>
      </div>

      <div className="fudo-flecha" aria-hidden="true" />

      <div className="fudo-stock">
        <p className="fudo-origen">Stock de la sucursal</p>
        <ul>
          {INSUMOS.map((insumo) => {
            const queda = Math.max(0, insumo.hay - insumo.porVenta * ventas);
            const estado = queda < insumo.minimo ? "bajo" : queda < insumo.minimo * 1.2 ? "cerca" : "bien";
            return (
              <li key={insumo.id} data-estado={estado}>
                <span className="fudo-insumo">
                  <b>{insumo.nombre}</b>
                  <small>
                    {estado === "bajo"
                      ? `Bajo el mínimo (${insumo.minimo})`
                      : estado === "cerca"
                        ? `Cerca del mínimo (${insumo.minimo})`
                        : `Mínimo ${insumo.minimo}`}
                  </small>
                </span>
                <span className="fudo-cant">
                  {numero(queda, insumo.decimales)} <small>{insumo.unidad}</small>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
