/**
 * Ayudas para la mesa: valor de las cartas, envido, cantos y señas.
 * Son <details>: se abren sin JavaScript y Google lee todo el texto.
 */

type Palo = "espada" | "basto" | "oro" | "copa";

function IconoPalo({ palo }: { palo: Palo }) {
  const t = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className="palo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {palo === "espada" ? (
        <>
          <path d="M12 3 V15" {...t} strokeWidth={2.4} />
          <path d="M7 15 H17" {...t} />
          <path d="M12 15 V19" {...t} strokeWidth={2.8} />
          <circle cx="12" cy="21" r="1.6" fill="currentColor" />
        </>
      ) : palo === "basto" ? (
        <>
          <path d="M10.5 21 L9.5 9 Q9.5 3.5 12 3 Q14.5 3.5 14.5 9 L13.5 21 Z" {...t} />
          <path d="M10 10 L11.5 11 M14 14 L12.5 15" {...t} />
        </>
      ) : palo === "oro" ? (
        <>
          <circle cx="12" cy="12" r="8" {...t} />
          <circle cx="12" cy="12" r="3.5" {...t} />
        </>
      ) : (
        <>
          <path d="M6 4 H18 Q18 12 12 13 Q6 12 6 4 Z" {...t} />
          <path d="M12 13 V18 M8 20 H16" {...t} />
        </>
      )}
    </svg>
  );
}

const NOMBRE_PALO: Record<Palo, string> = { espada: "espada", basto: "basto", oro: "oro", copa: "copa" };

/** Un naipe chiquito. Sin palo = vale lo mismo en cualquier palo. */
function Naipe({ numero, palo }: { numero: number; palo?: Palo }) {
  return (
    <span className="naipe" role="img" aria-label={palo ? `${numero} de ${NOMBRE_PALO[palo]}` : `${numero} de cualquier palo`}>
      <b>{numero}</b>
      {palo ? <IconoPalo palo={palo} /> : <span className="naipe-todos">todos</span>}
    </span>
  );
}

const JERARQUIA: { cartas: [number, Palo?][]; nombre: string }[] = [
  { cartas: [[1, "espada"]], nombre: "El ancho de espada (el macho)" },
  { cartas: [[1, "basto"]], nombre: "El ancho de basto (la hembra)" },
  { cartas: [[7, "espada"]], nombre: "El siete de espada" },
  { cartas: [[7, "oro"]], nombre: "El siete de oro" },
  { cartas: [[3]], nombre: "Los tres" },
  { cartas: [[2]], nombre: "Los dos" },
  { cartas: [[1, "copa"], [1, "oro"]], nombre: "Los anchos falsos" },
  { cartas: [[12]], nombre: "Los doce" },
  { cartas: [[11]], nombre: "Los once" },
  { cartas: [[10]], nombre: "Los diez" },
  { cartas: [[7, "copa"], [7, "basto"]], nombre: "Los sietes falsos" },
  { cartas: [[6]], nombre: "Los seis" },
  { cartas: [[5]], nombre: "Los cincos" },
  { cartas: [[4]], nombre: "Los cuatros" }
];

const CANTOS: [string, string, string][] = [
  ["Truco", "2", "1"],
  ["Retruco", "3", "2"],
  ["Vale cuatro", "4", "3"],
  ["Envido", "2", "1"],
  ["Envido, envido", "4", "2"],
  ["Real envido", "3", "1"],
  ["Envido, real envido", "5", "2"],
  ["Envido, envido, real envido", "7", "4"],
  ["Falta envido", "Lo que le falta al que va ganando para terminar la partida", "1, o lo que ya se venía cantando"],
  ["Flor (si se juega con flor)", "3", "—"]
];

const SENAS: [string, string][] = [
  ["Levantar las cejas", "Ancho de espada"],
  ["Guiñar un ojo", "Ancho de basto"],
  ["Torcer la boca hacia la derecha", "Siete de espada"],
  ["Torcer la boca hacia la izquierda", "Siete de oro"],
  ["Morderse el labio de abajo", "Un tres"],
  ["Hacer trompita, como un beso", "Un dos"],
  ["Abrir apenas la boca", "Un ancho falso"],
  ["Inflar los cachetes", "Flor"],
  ["Inclinar la cabeza", "Tengo buen envido"],
  ["Cerrar los ojos", "No tengo nada"]
];

export function AyudasTruco() {
  return (
    <section className="truco-ayudas" aria-labelledby="ayudas-titulo">
      <div className="container">
        <p className="label">Por si hay discusión</p>
        <h2 id="ayudas-titulo">
          Ayudas para <strong>la mesa.</strong>
        </h2>

        <div className="ayudas">
          <details open>
            <summary>
              <span>Qué carta le gana a cuál</span>
            </summary>
            <div className="ayuda-cuerpo">
              <p>
                De la que más vale a la que menos. Se juega con el mazo español de 40 cartas (sin 8, 9 ni
                comodines). Dos cartas del mismo nivel empatan: es <strong>parda</strong>.
              </p>
              <ol className="jerarquia">
                {JERARQUIA.map((nivel, i) => (
                  <li key={nivel.nombre}>
                    <span className="jerarquia-pos" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="jerarquia-naipes">
                      {nivel.cartas.map(([n, p]) => (
                        <Naipe key={`${n}-${p ?? "todos"}`} numero={n} palo={p} />
                      ))}
                    </span>
                    <span className="jerarquia-nombre">{nivel.nombre}</span>
                  </li>
                ))}
              </ol>
            </div>
          </details>

          <details>
            <summary>
              <span>Cómo se cuenta el envido</span>
            </summary>
            <div className="ayuda-cuerpo">
              <ul className="ayuda-lista">
                <li>Las cartas del 1 al 7 valen su número. El 10, el 11 y el 12 valen 0.</li>
                <li>
                  Con <strong>dos cartas del mismo palo</strong>, se suman y se agregan 20. Un 7 y un 6 de oro
                  son 33, el envido más alto.
                </li>
                <li>Con tres del mismo palo se cuentan las dos más altas (o es flor, si se juega con flor).</li>
                <li>Sin dos cartas del mismo palo, vale solo la carta más alta: como mucho, 7.</li>
                <li>Si hay empate, gana el que es mano.</li>
              </ul>
              <div className="ejemplos-envido">
                <p>
                  <Naipe numero={7} palo="oro" />
                  <Naipe numero={6} palo="oro" />
                  <span>
                    7 + 6 + 20 = <strong>33</strong>
                  </span>
                </p>
                <p>
                  <Naipe numero={5} palo="copa" />
                  <Naipe numero={12} palo="copa" />
                  <span>
                    5 + 0 + 20 = <strong>25</strong>
                  </span>
                </p>
                <p>
                  <Naipe numero={7} palo="basto" />
                  <Naipe numero={3} palo="espada" />
                  <span>
                    Distinto palo: <strong>7</strong>
                  </span>
                </p>
              </div>
            </div>
          </details>

          <details>
            <summary>
              <span>Cuántos puntos vale cada canto</span>
            </summary>
            <div className="ayuda-cuerpo">
              <table className="ayuda-tabla">
                <thead>
                  <tr>
                    <th scope="col">Canto</th>
                    <th scope="col">Querido</th>
                    <th scope="col">No querido</th>
                  </tr>
                </thead>
                <tbody>
                  {CANTOS.map(([canto, si, no]) => (
                    <tr key={canto}>
                      <th scope="row">{canto}</th>
                      <td>{si}</td>
                      <td>{no}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="ayuda-nota">
                En el truco, «no querido» significa que el que no quiso se va al mazo y el otro se lleva esos
                puntos.
              </p>
            </div>
          </details>

          <details>
            <summary>
              <span>Las señas más comunes</span>
            </summary>
            <div className="ayuda-cuerpo">
              <table className="ayuda-tabla">
                <thead>
                  <tr>
                    <th scope="col">Seña</th>
                    <th scope="col">Quiere decir</th>
                  </tr>
                </thead>
                <tbody>
                  {SENAS.map(([sena, significado]) => (
                    <tr key={sena}>
                      <th scope="row">{sena}</th>
                      <td>{significado}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="ayuda-nota">
                Las señas cambian según la mesa y la zona: conviene acordarlas con tu compañero antes de
                empezar.
              </p>
            </div>
          </details>

          <details>
            <summary>
              <span>Reglas rápidas</span>
            </summary>
            <div className="ayuda-cuerpo">
              <ul className="ayuda-lista">
                <li>Cada ronda se juega a tres manos: gana la ronda el que gana dos.</li>
                <li>Si la primera mano es parda, gana la ronda el que gana la segunda.</li>
                <li>Si uno ganó la primera y la segunda es parda, gana el que ganó la primera.</li>
                <li>Si las tres manos son pardas, gana el que es mano.</li>
                <li>
                  El envido se canta en la primera mano. Si te cantan truco antes de que hables, todavía podés
                  decir «el envido está primero».
                </li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
