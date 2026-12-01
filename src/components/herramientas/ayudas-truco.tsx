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

type Gesto =
  | "cejas"
  | "guino"
  | "boca-derecha"
  | "boca-izquierda"
  | "labio"
  | "trompita"
  | "boca-abierta"
  | "oreja"
  | "oliendo"
  | "ojos-cerrados";

const SENAS: { gesto: Gesto; sena: string; significa: string; carta?: [number, Palo?] }[] = [
  { gesto: "cejas", sena: "Levantar las cejas", significa: "Ancho de espada", carta: [1, "espada"] },
  { gesto: "guino", sena: "Guiñar un ojo", significa: "Ancho de basto", carta: [1, "basto"] },
  { gesto: "boca-derecha", sena: "Torcer la boca a la derecha", significa: "Siete de espada", carta: [7, "espada"] },
  { gesto: "boca-izquierda", sena: "Torcer la boca a la izquierda", significa: "Siete de oro", carta: [7, "oro"] },
  { gesto: "labio", sena: "Morderse el labio de abajo", significa: "Un tres", carta: [3] },
  { gesto: "trompita", sena: "Hacer trompita, como un beso", significa: "Un dos", carta: [2] },
  { gesto: "boca-abierta", sena: "Abrir apenas la boca", significa: "Un ancho falso" },
  { gesto: "oreja", sena: "Tocarse la oreja", significa: "Flor" },
  { gesto: "oliendo", sena: "Fruncir la cara, como oliendo algo", significa: "Tengo buen envido" },
  { gesto: "ojos-cerrados", sena: "Cerrar los ojos", significa: "No tengo nada" }
];

/**
 * Una cara de línea haciendo la seña. Está dibujada como en un espejo: la
 * «derecha» del dibujo es la derecha de quien lo mira, así se copia tal cual.
 * Lo que cambia respecto de la cara quieta va con trazo más grueso.
 */
function Cara({ gesto }: { gesto: Gesto }) {
  const t = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const fuerte = { ...t, strokeWidth: 3 };

  const cejasQuietas = <path d="M19 24 Q24 22 29 24 M35 24 Q40 22 45 24" {...t} />;
  const ojosAbiertos = (
    <>
      <circle cx="24" cy="31" r="2.3" fill="currentColor" />
      <circle cx="40" cy="31" r="2.3" fill="currentColor" />
    </>
  );
  const bocaQuieta = <path d="M27 45 H37" {...t} />;

  const cabezaQuieta = <circle cx="32" cy="33" r="23" {...t} />;

  let cejas = cejasQuietas;
  let ojos = ojosAbiertos;
  let boca = bocaQuieta;
  let extra: React.ReactNode = null;
  let extraQuieto: React.ReactNode = null;
  let mano = false;
  let subeCejas = false;

  switch (gesto) {
    case "cejas":
      cejas = <path d="M18 19 Q24 13 30 18 M34 18 Q40 13 46 19" {...fuerte} />;
      subeCejas = true;
      ojos = (
        <>
          <circle cx="24" cy="30" r="3" {...t} />
          <circle cx="40" cy="30" r="3" {...t} />
          <circle cx="24" cy="30" r="1.2" fill="currentColor" />
          <circle cx="40" cy="30" r="1.2" fill="currentColor" />
        </>
      );
      break;
    case "guino":
      cejas = <path d="M19 23 Q24 21 29 23 M35 26 Q40 25 45 27" {...t} />;
      ojos = (
        <>
          <circle cx="24" cy="31" r="2.3" fill="currentColor" />
          <path d="M35 31 Q40 35 45 31" {...fuerte} />
        </>
      );
      boca = <path d="M26 44 Q33 48 38 43" {...t} />;
      break;
    case "boca-derecha":
      boca = <path d="M31 46 Q38 46 44 41" {...fuerte} />;
      break;
    case "boca-izquierda":
      boca = <path d="M33 46 Q26 46 20 41" {...fuerte} />;
      break;
    case "labio":
      boca = (
        <>
          {/* Los dos dientes de arriba apoyados sobre el labio de abajo */}
          <path d="M26 46 Q32 49.5 38 46" {...fuerte} />
          <path d="M25 43.5 Q32 42 39 43.5" {...t} />
          <path d="M29 43 V48 H35 V43 Z" {...t} strokeWidth={1.5} fill="#fff" />
          <path d="M32 43 V48" {...t} strokeWidth={1.3} />
        </>
      );
      break;
    case "trompita":
      boca = (
        <>
          <path d="M28.5 46 Q28.5 41.5 32 41.5 Q35.5 41.5 35.5 46 Q35.5 50 32 50 Q28.5 50 28.5 46 Z" {...fuerte} />
          <path d="M30.5 46 H33.5" {...t} strokeWidth={1.6} />
        </>
      );
      extra = <path d="M52 15 Q54 12 56 15 Q58 12 60 15 Q60 18 56 21 Q52 18 52 15 Z" {...t} strokeWidth={1.6} />;
      break;
    case "boca-abierta":
      boca = <ellipse cx="32" cy="45.5" rx="4" ry="2.6" {...fuerte} />;
      break;
    case "oreja":
      // Las orejas están siempre; la mano sube desde abajo hasta la oreja.
      extraQuieto = <path d="M10 27 Q4 27 4 33 Q4 39 10 39 M54 27 Q60 27 60 33 Q60 39 54 39" {...t} />;
      mano = true;
      break;
    case "oliendo":
      // Cejas juntas, ojos achinados, la nariz arrugada y oliendo.
      cejas = <path d="M19 24 L28.5 27.5 M45 24 L35.5 27.5" {...fuerte} />;
      ojos = <path d="M21 32 Q24 30.5 27 32 M37 32 Q40 30.5 43 32" {...fuerte} />;
      boca = <path d="M27.5 46.5 Q30 44 32 45.5 Q34 44 36.5 46.5" {...fuerte} />;
      extra = (
        <path
          d="M29.5 31.5 Q32 30.5 34.5 31.5 M30 34 Q32 33.2 34 34 M26.5 39 Q24.5 40.5 25.5 43 M37.5 39 Q39.5 40.5 38.5 43"
          {...t}
          strokeWidth={1.5}
        />
      );
      break;
    case "ojos-cerrados":
      ojos = <path d="M20 31 Q24 34.5 28 31 M36 31 Q40 34.5 44 31" {...fuerte} />;
      boca = <path d="M28 46 Q32 44 36 46" {...t} />;
      break;
  }

  /**
   * La animación va y viene entre la cara quieta y la seña. Lo que no cambia
   * se dibuja una vez; lo que cambia, dos veces (quieto y seña) y se funden.
   * Sin animación (o con «reducir movimiento») queda la seña.
   */
  const capa = (quieto: React.ReactNode, sena: React.ReactNode) =>
    quieto === sena ? (
      sena
    ) : (
      <>
        <g className="cara-quieto">{quieto}</g>
        <g className="cara-sena">{sena}</g>
      </>
    );

  return (
    <svg className="sena-cara" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {extraQuieto}
      <g>
        {cabezaQuieta}
        {subeCejas ? <g className="cara-sube">{cejas}</g> : capa(cejasQuietas, cejas)}
        {capa(ojosAbiertos, ojos)}
        <path d="M32 34 L30 40 H33" {...t} strokeWidth={1.6} />
        {capa(bocaQuieta, boca)}
      </g>
      {extra ? <g className="cara-sena">{extra}</g> : null}
      {mano ? (
        <g className="cara-mano">
          {/* El índice apoyado en la oreja, con el puño abajo */}
          <path
            d="M53 64 L53.5 38 Q53.5 34.5 56.5 34.5 Q59.5 34.5 59.5 38 L60 50 Q64 50 64 55 L64 64 Z"
            {...t}
            fill="#fff"
          />
          <path d="M54 52 Q57 50.5 60 52" {...t} strokeWidth={1.5} />
        </g>
      ) : null}
    </svg>
  );
}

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
              <p>Los dibujos están como en un espejo: copiá la cara tal cual la ves.</p>
              <ul className="senas">
                {SENAS.map(({ gesto, sena, significa, carta }, i) => (
                  // Cada cara arranca en otro momento, para que no se muevan todas juntas.
                  <li key={gesto} className="sena" style={{ "--retraso": `${-i * 0.45}s` } as React.CSSProperties}>
                    <div className="sena-dibujo">
                      <Cara gesto={gesto} />
                      {carta ? (
                        <span className="sena-naipe">
                          <Naipe numero={carta[0]} palo={carta[1]} />
                        </span>
                      ) : null}
                    </div>
                    <p className="sena-gesto">{sena}</p>
                    <p className="sena-significa">{significa}</p>
                  </li>
                ))}
              </ul>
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
