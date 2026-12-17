"use client";

import { useEffect, useState } from "react";

/** `avisada`: estaba en espera y el sistema le avisó que hay lugar. */
type Estado = "libre" | "reservada" | "espera" | "avisada";
type Clase = { hora: string; profesora: string; anotadas: number; estado: Estado };

const CUPO = 8;

const BASE: Clase[] = [
  { hora: "09:00", profesora: "Julia", anotadas: 8, estado: "espera" },
  { hora: "10:00", profesora: "Paula", anotadas: 5, estado: "libre" },
  { hora: "11:00", profesora: "Ana", anotadas: 7, estado: "libre" },
  { hora: "18:00", profesora: "Julia", anotadas: 6, estado: "libre" },
  { hora: "19:00", profesora: "Paula", anotadas: 4, estado: "libre" }
];

const cambiar = (clases: Clase[], hora: string, cambio: Partial<Clase>) =>
  clases.map((clase) => (clase.hora === hora ? { ...clase, ...cambio } : clase));

const CON_RESERVA = cambiar(BASE, "11:00", { estado: "reservada" });
const CON_AVISO = cambiar(CON_RESERVA, "09:00", { anotadas: 7, estado: "avisada" });

/** Qué pasa en cada tramo del scroll y qué clase cambió. */
const ESCENAS = [
  { clases: BASE, foco: "11:00" },
  { clases: CON_RESERVA, foco: "11:00" },
  { clases: CON_AVISO, foco: "09:00" }
];

const ETIQUETA: Record<Estado, string> = {
  libre: "",
  reservada: "Reservada",
  espera: "En lista de espera",
  avisada: "Se liberó un lugar"
};

/**
 * Recreación de una función real de Casa Fe: la alumna reserva en su teléfono
 * y la agenda del estudio se actualiza. El scroll la va moviendo y además se
 * puede tocar. No se conecta con nada.
 */
export function DemoReserva({ paso }: { paso: number }) {
  const [clases, setClases] = useState(BASE);
  const [aviso, setAviso] = useState("");
  const { foco } = ESCENAS[paso];

  useEffect(() => {
    setClases(ESCENAS[paso].clases);
    setAviso("");
  }, [paso]);

  const ocupados = (clase: Clase) => clase.anotadas + (clase.estado === "reservada" ? 1 : 0);

  function tocar(clase: Clase) {
    const tiene = clase.estado === "reservada" || clase.estado === "espera";
    const estado: Estado = tiene ? "libre" : clase.anotadas >= CUPO ? "espera" : "reservada";
    setClases((previas) => cambiar(previas, clase.hora, { estado }));
    setAviso(
      estado === "reservada"
        ? `Reserva confirmada a las ${clase.hora}. La agenda muestra ${clase.anotadas + 1} de ${CUPO} lugares ocupados.`
        : estado === "espera"
          ? `Quedaste en la lista de espera de las ${clase.hora}.`
          : `Cancelaste la clase de las ${clase.hora}.`
    );
  }

  return (
    <div className="demo demo-reserva">
      <section className="demo-tel" aria-label="El teléfono de la alumna">
        <div className="demo-tel-marco" data-aviso={paso === 2}>
          <p className="demo-push" data-visible={paso === 2} aria-hidden={paso !== 2}>
            <b>Se liberó un lugar</b>
            Pilates Reformer, miércoles 09:00

          </p>
          <p className="demo-tel-fecha">
            Reservar una clase <span>Mié 16</span>
          </p>
          <ul>
            {clases.map((clase) => {
              const libres = CUPO - ocupados(clase);
              const tiene = clase.estado === "reservada" || clase.estado === "espera";
              const llena = !tiene && clase.anotadas >= CUPO;
              const accion = tiene ? "Cancelar" : llena ? "Esperar" : "Reservar";
              return (
                <li key={clase.hora} data-estado={clase.estado}>
                  <span className="demo-hora">{clase.hora}</span>
                  <span className="demo-detalle">
                    <b>Pilates Reformer</b>
                    <small>
                      {ETIQUETA[clase.estado] ||
                        (llena ? "Completa" : `${libres} ${libres === 1 ? "lugar libre" : "lugares libres"}`)}
                    </small>
                  </span>
                  <button
                    type="button"
                    data-tipo={tiene ? "cancelar" : llena ? "espera" : "reservar"}
                    data-onda={clase.hora === foco ? "" : undefined}
                    aria-label={`${accion} la clase de las ${clase.hora}`}
                    onClick={() => tocar(clase)}
                  >
                    {accion}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="demo-agenda" aria-label="La agenda del estudio">
        <p className="demo-agenda-titulo">La agenda del estudio</p>
        <ul>
          {clases.map((clase) => {
            const total = ocupados(clase);
            const espera = clase.estado === "espera" || clase.estado === "avisada";
            return (
              <li key={clase.hora} data-cambio={paso > 0 && clase.hora === foco}>
                <p>
                  <b>{clase.hora}</b> {clase.profesora}
                  {total >= CUPO ? <span className="demo-llena">Llena</span> : null}
                </p>
                <div className="demo-barra" aria-hidden="true">
                  <span
                    data-llena={total >= CUPO || undefined}
                    style={{ transform: `scaleX(${total / CUPO})` }}
                  />
                </div>
                <p className="demo-ocupacion">
                  {total} de {CUPO}
                  {espera ? ", 1 en espera" : ""}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="sr-only" role="status">
        {aviso}
      </p>
    </div>
  );
}
