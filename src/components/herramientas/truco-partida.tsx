/**
 * Lo que comparten el anotador de truco y su muestra en la home: la partida,
 * cómo se guarda y el dibujo de los fósforos.
 */

/** Dónde queda guardada la partida en el teléfono de cada uno. */
export const CLAVE_TRUCO = "da:truco";

export type Equipo = 0 | 1;
export type Meta = 15 | 30;

export type Partida = {
  meta: Meta;
  nombres: [string, string];
  puntos: [number, number];
  /** Para deshacer: cada anotación, en orden. */
  historial: { equipo: Equipo; delta: 1 | -1 }[];
};

export const PARTIDA_INICIAL: Partida = {
  meta: 30,
  nombres: ["Nosotros", "Ellos"],
  puntos: [0, 0],
  historial: []
};

export const esPartida = (v: unknown): v is Partida => {
  const p = v as Partida;
  return (
    !!p &&
    (p.meta === 15 || p.meta === 30) &&
    Array.isArray(p.nombres) && p.nombres.length === 2 && p.nombres.every((n) => typeof n === "string") &&
    Array.isArray(p.puntos) && p.puntos.length === 2 &&
    p.puntos.every((n) => Number.isInteger(n) && n >= 0 && n <= p.meta) &&
    Array.isArray(p.historial)
  );
};

export const nombreDe = (p: Partida, e: Equipo) => p.nombres[e].trim() || (e === 0 ? "Nosotros" : "Ellos");

/** La misma partida con un punto más o menos. Si no cambia nada, devuelve la misma. */
export function sumarPunto(partida: Partida, equipo: Equipo, delta: 1 | -1): Partida {
  const actual = partida.puntos[equipo];
  const siguiente = Math.max(0, Math.min(partida.meta, actual + delta));
  if (siguiente === actual) return partida;
  const puntos: [number, number] = [...partida.puntos];
  puntos[equipo] = siguiente;
  return { ...partida, puntos, historial: [...partida.historial, { equipo, delta }] };
}

const LADO = 30;
const GAP = 10;
/** Espacio de más entre las malas y las buenas. */
const CORTE = 14;

const TRAZOS = [
  [3, 2, LADO - 3, 2],
  [LADO - 2, 3, LADO - 2, LADO - 3],
  [LADO - 3, LADO - 2, 3, LADO - 2],
  [2, LADO - 3, 2, 3],
  [4, 4, LADO - 4, LADO - 4]
];

type FosforosProps = {
  puntos: number;
  meta: Meta;
  /** Tres grupos por fila, para que entre en poco alto: a 30, arriba las malas y abajo las buenas. */
  enFila?: boolean;
};

/**
 * Los porotos: grupos de 5 dibujados como un cuadrado (4 lados) cruzado por la
 * diagonal, como se anota en la mesa. A 30, la raya separa las malas de las
 * buenas.
 */
export function Fosforos({ puntos, meta, enFila = false }: FosforosProps) {
  const grupos = meta / 5;
  const porFila = enFila ? 3 : 1;
  const filas = grupos / porFila;
  // Fila que arranca las buenas: la 4.ª si van de a uno, la 2.ª si van de a tres.
  const corte = meta === 30 ? 3 / porFila : -1;
  const ancho = porFila * (LADO + GAP) - GAP;
  const alto = filas * (LADO + GAP) + (corte > 0 ? CORTE : 0);

  return (
    <svg
      className="fosforos"
      viewBox={`-2 -2 ${ancho + 4} ${alto + 2}`}
      width={ancho + 4}
      height={alto + 2}
      aria-hidden="true"
      focusable="false"
    >
      {Array.from({ length: grupos }, (_, g) => {
        const enGrupo = Math.max(0, Math.min(5, puntos - g * 5));
        const fila = Math.floor(g / porFila);
        const x = (g % porFila) * (LADO + GAP);
        const y = fila * (LADO + GAP) + (corte > 0 && fila >= corte ? CORTE : 0);
        return (
          <g key={g} transform={`translate(${x} ${y})`}>
            <rect className="fosforos-guia" x="0" y="0" width={LADO} height={LADO} />
            {TRAZOS.slice(0, enGrupo).map(([x1, y1, x2, y2], i) => (
              <line key={i} pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} />
            ))}
          </g>
        );
      })}
      {corte > 0 ? (
        <line
          className="fosforos-corte"
          x1="-2"
          x2={ancho + 2}
          y1={corte * (LADO + GAP) + 2}
          y2={corte * (LADO + GAP) + 2}
        />
      ) : null}
    </svg>
  );
}
