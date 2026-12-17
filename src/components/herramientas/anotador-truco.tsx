"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/icon";
import { linkCompartirWhatsApp, useGuardado } from "@/components/herramientas/use-guardado";
import {
  CLAVE_TRUCO,
  esPartida,
  Fosforos,
  nombreDe,
  PARTIDA_INICIAL,
  sumarPunto,
  type Equipo,
  type Partida
} from "@/components/herramientas/truco-partida";
import { medir } from "@/lib/medir";

export function AnotadorTruco() {
  const [partida, setPartida, cargado] = useGuardado(CLAVE_TRUCO, PARTIDA_INICIAL, esPartida);
  const [pantallaPrendida, setPantallaPrendida] = useState(true);
  const [anuncio, setAnuncio] = useState("");
  const [hayWakeLock, setHayWakeLock] = useState(false);

  useEffect(() => setHayWakeLock("wakeLock" in navigator), []);

  const { meta, puntos } = partida;
  const ganador: Equipo | null = puntos[0] >= meta ? 0 : puntos[1] >= meta ? 1 : null;
  const empezada = puntos[0] > 0 || puntos[1] > 0;

  // Pantalla siempre prendida mientras se juega: el celular queda en la mesa.
  useEffect(() => {
    if (!pantallaPrendida || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelado = false;
    const pedir = async () => {
      try {
        const l = await navigator.wakeLock.request("screen");
        if (cancelado) void l.release();
        else lock = l;
      } catch {
        // Batería baja o permiso denegado: no es grave.
      }
    };
    const alVolver = () => {
      if (document.visibilityState === "visible") void pedir();
    };
    void pedir();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      cancelado = true;
      document.removeEventListener("visibilitychange", alVolver);
      void lock?.release();
    };
  }, [pantallaPrendida]);

  // Sin updater funcional: cada toque es un evento suelto y así el anuncio
  // para lectores de pantalla sale del mismo cálculo, sin efectos dentro de
  // setState.
  const aplicar = (siguiente: Partida, mensaje: string) => {
    setPartida(siguiente);
    setAnuncio(`${mensaje}${nombreDe(siguiente, 0)} ${siguiente.puntos[0]}, ${nombreDe(siguiente, 1)} ${siguiente.puntos[1]}`);
  };

  const anotar = (equipo: Equipo, delta: 1 | -1) => {
    const siguiente = sumarPunto(partida, equipo, delta);
    if (siguiente === partida) return;
    aplicar(siguiente, "");
    if (siguiente.puntos[equipo] === meta) medir("truco_partida_terminada");
    else if (!partida.historial.length) medir("truco_partida_empezada");
  };

  const deshacer = () => {
    const ultimo = partida.historial[partida.historial.length - 1];
    if (!ultimo) return;
    const nuevos: [number, number] = [...puntos] as [number, number];
    nuevos[ultimo.equipo] = Math.max(0, Math.min(meta, nuevos[ultimo.equipo] - ultimo.delta));
    aplicar({ ...partida, puntos: nuevos, historial: partida.historial.slice(0, -1) }, "Deshecho. ");
  };

  const nuevaPartida = (confirmar: boolean) => {
    if (confirmar && empezada && ganador === null && !window.confirm("¿Empezar una partida nueva? Se borra el tanteador.")) {
      return;
    }
    setPartida((p) => ({ ...p, puntos: [0, 0], historial: [] }));
    setAnuncio("Partida nueva");
  };

  const cambiarNombre = (equipo: Equipo, nombre: string) =>
    setPartida((p) => {
      const nombres: [string, string] = [...p.nombres] as [string, string];
      nombres[equipo] = nombre.slice(0, 18);
      return { ...p, nombres };
    });

  const textoResultado =
    ganador !== null
      ? `Truco a ${meta}: ganó ${nombreDe(partida, ganador)}, ${puntos[ganador]} a ${puntos[ganador === 0 ? 1 : 0]}.`
      : `Truco a ${meta}: ${nombreDe(partida, 0)} ${puntos[0]}, ${nombreDe(partida, 1)} ${puntos[1]}.`;
  const compartir = `${textoResultado}\nAnotado con digitalamenities.com.ar/herramientas/anotador-de-truco`;

  return (
    <div className={`truco${cargado ? "" : " is-cargando"}`}>
      <div className="truco-barra">
        <fieldset className="segmentado" disabled={empezada && ganador === null}>
          <legend className="sr-only">Partida a</legend>
          {([15, 30] as const).map((m) => (
            <label key={m}>
              <input
                type="radio"
                name="truco-meta"
                checked={meta === m}
                onChange={() => setPartida((p) => ({ ...p, meta: m, puntos: [0, 0], historial: [] }))}
              />
              <span>A {m}</span>
            </label>
          ))}
        </fieldset>
        {empezada && ganador === null ? (
          <p className="truco-hint">Para cambiar a 15 o 30, empezá una partida nueva.</p>
        ) : null}
      </div>

      {ganador !== null ? (
        <div className="truco-ganador" role="status">
          <p>
            Ganó <strong>{nombreDe(partida, ganador)}</strong>, {puntos[ganador]} a{" "}
            {puntos[ganador === 0 ? 1 : 0]}.
          </p>
          <div className="truco-ganador-acciones">
            <button type="button" className="button button-invert" onClick={() => nuevaPartida(false)}>
              Revancha
            </button>
            <a className="button button-ghost" href={linkCompartirWhatsApp(compartir)} target="_blank" rel="noreferrer">
              Compartir por WhatsApp
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </div>
        </div>
      ) : null}

      <div className="truco-mesa">
        {([0, 1] as const).map((e) => {
          const p = puntos[e];
          const enBuenas = meta === 30 && p > 15;
          const faltan = meta - p;
          return (
            <section key={e} className={`truco-equipo${ganador === e ? " is-ganador" : ""}`} aria-label={nombreDe(partida, e)}>
              <label className="truco-nombre">
                <span className="sr-only">Nombre del equipo {e + 1}</span>
                <input
                  type="text"
                  value={partida.nombres[e]}
                  onChange={(ev) => cambiarNombre(e, ev.target.value)}
                  onBlur={(ev) => {
                    if (!ev.target.value.trim()) cambiarNombre(e, e === 0 ? "Nosotros" : "Ellos");
                  }}
                  maxLength={18}
                  autoComplete="off"
                />
              </label>

              <p className="truco-puntos">
                <span className="truco-numero">{p}</span>
                <span className="truco-estado">
                  {meta === 30 ? (enBuenas ? "En buenas" : "En malas") : `A ${meta}`}
                  {ganador === null ? ` · faltan ${faltan}` : ""}
                </span>
              </p>

              <Fosforos puntos={p} meta={meta} />

              <div className="truco-botones">
                <button
                  type="button"
                  className="button button-primary truco-mas"
                  onClick={() => anotar(e, 1)}
                  disabled={ganador !== null}
                  aria-label={`Sumar un punto a ${nombreDe(partida, e)}`}
                >
                  +1
                </button>
                <button
                  type="button"
                  className="button button-secondary truco-menos"
                  onClick={() => anotar(e, -1)}
                  disabled={p === 0}
                  aria-label={`Restar un punto a ${nombreDe(partida, e)}`}
                >
                  −1
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <div className="truco-pie">
        <button type="button" className="link-arrow" onClick={deshacer} disabled={!partida.historial.length}>
          Deshacer el último punto
        </button>
        <button type="button" className="link-arrow" onClick={() => nuevaPartida(true)} disabled={!empezada}>
          Partida nueva
        </button>
        {hayWakeLock ? (
          <label className="check">
            <input
              type="checkbox"
              checked={pantallaPrendida}
              onChange={(ev) => setPantallaPrendida(ev.target.checked)}
            />
            <span>Mantener la pantalla prendida</span>
          </label>
        ) : null}
        {empezada && ganador === null ? (
          <a className="link-arrow" href={linkCompartirWhatsApp(compartir)} target="_blank" rel="noreferrer">
            Compartir cómo va
            <Icon name="arrow-up-right" size={14} />
            <span className="sr-only"> (abre en una pestaña nueva)</span>
          </a>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </div>
  );
}
