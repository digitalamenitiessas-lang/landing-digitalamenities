"use client";

import { useState } from "react";

import { calcular, leerMonto, pesos } from "@/components/herramientas/cuenta-gastos";
import { Icon } from "@/components/icon";
import { linkCompartirWhatsApp, useGuardado } from "@/components/herramientas/use-guardado";
import { medir } from "@/lib/medir";

type Persona = { id: string; nombre: string; puso: string };
type Estado = { personas: Persona[]; redondear: boolean };

const INICIAL: Estado = {
  personas: [
    { id: "p1", nombre: "", puso: "" },
    { id: "p2", nombre: "", puso: "" },
    { id: "p3", nombre: "", puso: "" }
  ],
  redondear: false
};

const esEstado = (v: unknown): v is Estado => {
  const e = v as Estado;
  return (
    !!e &&
    typeof e.redondear === "boolean" &&
    Array.isArray(e.personas) &&
    e.personas.length >= 2 &&
    e.personas.every((p) => typeof p.id === "string" && typeof p.nombre === "string" && typeof p.puso === "string")
  );
};

let siguienteId = 0;
const nuevoId = () => `p${Date.now().toString(36)}${(siguienteId++).toString(36)}`;

export function DividirGastos() {
  const [estado, setEstado, cargado] = useGuardado("da:dividir-gastos", INICIAL, esEstado);
  const [copiado, setCopiado] = useState(false);
  const { personas, redondear } = estado;

  const nombreDe = (p: Persona, i: number) => p.nombre.trim() || `Persona ${i + 1}`;

  const montos = personas.map((p) => leerMonto(p.puso));
  const hayErrores = montos.some((m) => Number.isNaN(m));

  // Son unas pocas personas: se recalcula en cada render, sin memo.
  const lista = personas.map((p, i) => ({ nombre: nombreDe(p, i), centavos: Math.round(montos[i] * 100) }));
  const resultado =
    hayErrores || lista.every((p) => p.centavos === 0) ? null : calcular(lista, redondear ? 10000 : 1);

  const cambiar = (id: string, campo: "nombre" | "puso", valor: string) =>
    setEstado((e) => ({ ...e, personas: e.personas.map((p) => (p.id === id ? { ...p, [campo]: valor } : p)) }));

  const agregar = () =>
    setEstado((e) => ({ ...e, personas: [...e.personas, { id: nuevoId(), nombre: "", puso: "" }] }));

  const quitar = (id: string) =>
    setEstado((e) => (e.personas.length <= 2 ? e : { ...e, personas: e.personas.filter((p) => p.id !== id) }));

  const reiniciar = () => {
    if (!window.confirm("¿Borrar todo y empezar de nuevo?")) return;
    setEstado(INICIAL);
  };

  const resumen = resultado
    ? [
        `Gastos: ${pesos(resultado.total)} entre ${personas.length}. A cada uno le toca ${pesos(Math.round(resultado.porPersona))}.`,
        "",
        ...(resultado.transferencias.length
          ? resultado.transferencias.map((t) => `${t.de} le pasa ${pesos(t.centavos)} a ${t.a}`)
          : ["Están todos a mano."]),
        "",
        "Calculado con digitalamenities.com.ar/herramientas/dividir-gastos"
      ].join("\n")
    : "";

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resumen);
      setCopiado(true);
      medir("gastos_copiado");
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className={`gastos${cargado ? "" : " is-cargando"}`}>
      <div className="gastos-carga">
        <div className="gastos-cabecera" aria-hidden="true">
          <span>Quién</span>
          <span>Cuánto puso</span>
        </div>
        <ul className="gastos-lista">
          {personas.map((p, i) => {
            const error = Number.isNaN(montos[i]);
            return (
              <li key={p.id} className="gastos-fila">
                <label>
                  <span className="sr-only">Nombre de la persona {i + 1}</span>
                  <input
                    type="text"
                    value={p.nombre}
                    placeholder={`Persona ${i + 1}`}
                    onChange={(ev) => cambiar(p.id, "nombre", ev.target.value.slice(0, 24))}
                    autoComplete="off"
                  />
                </label>
                <label className={`gastos-monto${error ? " is-error" : ""}`}>
                  <span className="sr-only">Cuánto puso {nombreDe(p, i)}</span>
                  <span className="gastos-signo" aria-hidden="true">
                    $
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={p.puso}
                    placeholder="0"
                    onChange={(ev) => cambiar(p.id, "puso", ev.target.value.slice(0, 16))}
                    aria-invalid={error || undefined}
                    autoComplete="off"
                  />
                </label>
                <button
                  type="button"
                  className="gastos-quitar"
                  onClick={() => quitar(p.id)}
                  disabled={personas.length <= 2}
                  aria-label={`Quitar a ${nombreDe(p, i)}`}
                >
                  <Icon name="close" size={18} />
                </button>
              </li>
            );
          })}
        </ul>
        {hayErrores ? <p className="gastos-error">Revisá los montos marcados: tienen que ser números, como 12.500.</p> : null}
        <div className="gastos-acciones">
          <button type="button" className="button button-secondary" onClick={agregar}>
            Agregar persona
          </button>
          <label className="check">
            <input
              type="checkbox"
              checked={redondear}
              onChange={(ev) => setEstado((e) => ({ ...e, redondear: ev.target.checked }))}
            />
            <span>Redondear las transferencias a $ 100</span>
          </label>
        </div>
        <p className="gastos-nota">Si alguien no puso nada, igual va en la lista con $ 0: también le toca su parte.</p>
      </div>

      <div className="gastos-resultado" aria-live="polite">
        {resultado ? (
          <>
            <dl className="gastos-totales">
              <div>
                <dt>Total</dt>
                <dd>{pesos(resultado.total)}</dd>
              </div>
              <div>
                <dt>A cada uno le toca</dt>
                <dd>{pesos(Math.round(resultado.porPersona))}</dd>
              </div>
            </dl>

            <h2 className="gastos-titulo">Quién le transfiere a quién</h2>
            {resultado.transferencias.length ? (
              <ol className="gastos-transferencias">
                {resultado.transferencias.map((t, i) => (
                  <li key={i}>
                    <span>
                      <strong>{t.de}</strong> le pasa a <strong>{t.a}</strong>
                    </span>
                    <span className="gastos-importe">{pesos(t.centavos)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="gastos-mano">Están todos a mano: nadie le debe nada a nadie.</p>
            )}

            <div className="gastos-compartir">
              <a
                className="button button-primary"
                href={linkCompartirWhatsApp(resumen)}
                target="_blank"
                rel="noreferrer"
                onClick={() => medir("gastos_compartido")}
              >
                Mandar al grupo de WhatsApp
                <Icon name="arrow-up-right" size={16} />
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
              <button type="button" className="button button-secondary" onClick={copiar}>
                {copiado ? "Copiado" : "Copiar resumen"}
              </button>
            </div>
          </>
        ) : (
          <p className="gastos-vacio">Cargá lo que puso cada uno y acá aparece quién le transfiere a quién.</p>
        )}
        <button type="button" className="link-arrow gastos-reiniciar" onClick={reiniciar}>
          Empezar de nuevo
        </button>
      </div>
    </div>
  );
}
