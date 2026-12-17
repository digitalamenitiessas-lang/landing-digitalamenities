"use client";

import { useEffect, useState } from "react";

const TORTAS = [
  { id: "chocoreo", nombre: "Torta chocoreo", corto: "chocoreo", precio: 54000 },
  { id: "red-velvet", nombre: "Torta red velvet", corto: "red velvet", precio: 46500 }
] as const;

type Torta = (typeof TORTAS)[number];

// A mano y no con toLocaleString: el servidor y el navegador tienen que
// escribir exactamente lo mismo.
const pesos = (n: number) => `$${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

type Mensaje = {
  de: "cliente" | "bot";
  /** Paso del scroll en el que aparece. */
  paso: number;
  texto: (torta: Torta) => string;
  opciones?: true;
};

const CHAT: Mensaje[] = [
  { de: "cliente", paso: 0, texto: () => "Hola! Quería encargar una torta para el cumple de mi mamá" },
  { de: "bot", paso: 1, texto: () => "¡Hola! Qué lindo 🥰 ¿Para qué día la necesitás?" },
  { de: "cliente", paso: 1, texto: () => "Para el sábado a la tarde" },
  {
    de: "bot",
    paso: 1,
    texto: () => "El sábado tenemos lugar. Para cumple, las que más salen son estas:",
    opciones: true
  },
  { de: "cliente", paso: 2, texto: (t) => `La ${t.corto}!` },
  {
    de: "bot",
    paso: 2,
    texto: (t) =>
      `Te anoto una ${t.nombre.toLowerCase()} para retirar el sábado de 16 a 18 💕 Son ${pesos(t.precio)}. Con el comprobante de la transferencia queda confirmada.`
  }
];

/**
 * Recreación de un pedido en Miska Muska. El chat se escribe solo a medida que
 * se hace scroll y, al final, el pedido aparece en el panel como borrador.
 * «Comprobante ✓» hace lo mismo que en el panel real: marca el pedido pagado y
 * lo confirma. Chat, nombre y fecha de ejemplo; precios del catálogo.
 */
export function DemoPedido({ paso }: { paso: number }) {
  const [torta, setTorta] = useState<Torta>(TORTAS[0]);
  const [pagado, setPagado] = useState(false);

  const objetivo = CHAT.filter((mensaje) => mensaje.paso <= paso).length;
  const [vistos, setVistos] = useState(objetivo);

  // Un mensaje por vez, con una pausa más larga cuando "escribe" el bot. Para
  // atrás, o sin animaciones, salta directo.
  useEffect(() => {
    if (vistos === objetivo) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (vistos > objetivo || quieto) {
      setVistos(objetivo);
      return;
    }
    const espera = CHAT[vistos].de === "bot" ? 1100 : 600;
    const reloj = window.setTimeout(() => setVistos((n) => n + 1), espera);
    return () => window.clearTimeout(reloj);
  }, [vistos, objetivo]);

  useEffect(() => {
    if (paso < 2) setPagado(false);
  }, [paso]);

  const escribiendo = vistos < objetivo && CHAT[vistos].de === "bot";
  const conPedido = paso >= 2 && vistos === CHAT.length;

  return (
    <div className="demo demo-pedido" data-pedido={conPedido}>
      <div className="pedido-chat">
        <p className="pedido-chat-titulo">
          <span aria-hidden="true">MM</span>
          Miska Muska <small>responde el bot</small>
        </p>
        <ol aria-live="polite">
          {/* De noche el bot sigue atendiendo: así está en sus reglas. */}
          <li data-de="hora">Hoy, 23:40</li>
          {CHAT.slice(0, vistos).map((mensaje, indice) => (
            <li key={indice} data-de={mensaje.de}>
              <span className="sr-only">{mensaje.de === "bot" ? "Bot: " : "Clienta: "}</span>
              {mensaje.texto(torta)}
              {mensaje.opciones ? (
                <span className="pedido-opciones">
                  {TORTAS.map((opcion) => (
                    <button
                      key={opcion.id}
                      type="button"
                      aria-pressed={opcion.id === torta.id}
                      onClick={() => setTorta(opcion)}
                    >
                      {opcion.nombre} <small>{pesos(opcion.precio)}</small>
                    </button>
                  ))}
                </span>
              ) : null}
            </li>
          ))}
          {escribiendo ? (
            <li data-de="bot" className="pedido-escribe" aria-label="El bot está escribiendo">
              <span />
              <span />
              <span />
            </li>
          ) : null}
        </ol>
      </div>

      <div className="pedido-panel" data-visible={conPedido} aria-hidden={!conPedido}>
        <p className="pedido-panel-titulo">Pedidos</p>
        <div className="pedido-fila">
          <p className="pedido-quien">
            <b>#3072</b> Lucía Cabrera
          </p>
          <p>1× {torta.nombre}</p>
          <p>Retira el sábado, de 16 a 18</p>
          <p className="pedido-plata">
            {pesos(torta.precio)}{" "}
            {pagado ? <span>pagado</span> : <span data-debe="">debe {pesos(torta.precio)}</span>}
          </p>
          <p className="pedido-estado">
            <span data-estado={pagado ? "confirmado" : "borrador"}>
              {pagado ? "Confirmado" : "Borrador"}
            </span>
            {pagado ? null : (
              <button type="button" onClick={() => setPagado(true)} tabIndex={conPedido ? 0 : -1}>
                Comprobante ✓
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
