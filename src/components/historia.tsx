"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Agua } from "@/components/agua";
import { Captura } from "@/components/captura";
import { Celular } from "@/components/celular";
import { DemoFudo } from "@/components/demo-fudo";
import { DemoPedido } from "@/components/demo-pedido";
import { DemoReparto } from "@/components/demo-reparto";
import { DemoReserva } from "@/components/demo-reserva";
import { Icon } from "@/components/icon";
import type { Caso } from "@/data/casos";

export type DatosHistoria = Pick<Caso, "slug" | "nombre" | "rubro" | "titular" | "historia">;

/** Texto y escena lado a lado. La misma condición está en globals.css. */
const LADO_A_LADO =
  "(min-width: 1024px), (min-width: 768px) and (orientation: landscape) and (min-height: 480px)";

type HistoriaProps = {
  caso: DatosHistoria;
  /** Pie de la escena: qué es captura y qué es recreación. */
  nota: (paso: number) => string;
  escena: (paso: number) => ReactNode;
  /** Escena a la izquierda y texto a la derecha, para alternar. */
  espejo?: boolean;
};

/**
 * Un caso contado con el scroll: la escena queda fija y cada bloque de texto
 * que cruza la línea de lectura cambia lo que pasa en ella. El texto está
 * siempre en la página, así que sin JavaScript se lee igual.
 */
function Historia({ caso, nota, escena, espejo = false }: HistoriaProps) {
  const texto = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState(0);

  useEffect(() => {
    const bloques = texto.current?.querySelectorAll<HTMLElement>("[data-paso]");
    if (!bloques || typeof IntersectionObserver === "undefined") return;

    const ancho = window.matchMedia(LADO_A_LADO);
    let observador: IntersectionObserver;

    const observar = () => {
      observador?.disconnect();
      observador = new IntersectionObserver(
        (entradas) => {
          for (const entrada of entradas) {
            if (entrada.isIntersecting) {
              setPaso(Number((entrada.target as HTMLElement).dataset.paso));
            }
          }
        },
        // Línea de lectura: media pantalla. En el celular la escena ocupa la
        // mitad de arriba, así que la línea baja.
        { rootMargin: ancho.matches ? "-54% 0px -45% 0px" : "-76% 0px -23% 0px" }
      );
      bloques.forEach((bloque) => observador.observe(bloque));
    };

    observar();
    ancho.addEventListener("change", observar);

    return () => {
      observador.disconnect();
      ancho.removeEventListener("change", observar);
    };
  }, []);

  const ultimo = caso.historia.pasos.length;
  const clase = (indice: number) => `historia-paso${indice === paso ? " es-activo" : ""}`;

  return (
    <article className={`historia historia-${caso.slug}${espejo ? " historia-espejo" : ""}`}>
      <div className="historia-texto" ref={texto}>
        <div className={clase(0)} data-paso={0}>
          <p className="historia-rubro">{caso.rubro}</p>
          <h3>{caso.nombre}</h3>
          <p className="historia-titular">{caso.titular}</p>
          <p>{caso.historia.problema}</p>
        </div>

        {caso.historia.pasos.map((bloque, indice) => (
          <div key={bloque.titulo} className={clase(indice + 1)} data-paso={indice + 1}>
            <h4>{bloque.titulo}</h4>
            <p>{bloque.texto}</p>
            {indice + 1 === ultimo ? (
              <>
                <p className="historia-ademas">{caso.historia.ademas}</p>
                <Link className="button button-secondary" href={`/casos/${caso.slug}`}>
                  Ver el caso de {caso.nombre}
                  <Icon name="arrow" />
                </Link>
              </>
            ) : null}
          </div>
        ))}
      </div>

      <figure className="historia-escena plano" data-en={paso}>
        <Agua pulso={paso} />
        {escena(paso)}
        <figcaption>{nota(paso)}</figcaption>
      </figure>
    </article>
  );
}

export function HistoriaCasaFe({ caso }: { caso: DatosHistoria }) {
  return (
    <Historia
      caso={caso}
      nota={() => "Datos de ejemplo. Podés tocar los botones."}
      escena={(paso) => <DemoReserva paso={paso} />}
    />
  );
}

const ANCHO_ESCENA = "(min-width: 1024px) 70vw, 90vw";

export function HistoriaMiska({ caso }: { caso: DatosHistoria }) {
  return (
    <Historia
      caso={caso}
      nota={(paso) =>
        paso === 2
          ? "Chat y pedido de ejemplo. Podés marcar el comprobante."
          : "Chat de ejemplo. Podés elegir la torta."
      }
      escena={(paso) => <DemoPedido paso={paso} />}
    />
  );
}

export function HistoriaLaViejaEscuela({ caso }: { caso: DatosHistoria }) {
  return (
    <Historia
      caso={caso}
      espejo
      nota={(paso) =>
        paso === 2 ? "Datos de ejemplo." : "Datos de ejemplo. Podés vender otro."
      }
      escena={(paso) => (
        <div className="escena-lve">
          <div className="lve-venta">
            <DemoFudo paso={paso} />
          </div>
          <div
            className="entra entra-producir"
            data-visible={paso === 2}
            data-onda={paso === 2 ? "" : undefined}
          >
            <Celular
              src="/assets/casos/lve-cel-producir.webp"
              alt="Qué producir, en el celular de la cocina: medialunas, pan y bollitos con lo que falta para el mínimo en cada sucursal y el botón Lo hice."
              sizes="(min-width: 640px) 260px, 90vw"
            />
          </div>
        </div>
      )}
    />
  );
}

export function HistoriaHotel({ caso }: { caso: DatosHistoria }) {
  return (
    <Historia
      caso={caso}
      nota={(paso) => (paso === 2 ? "Datos y respuesta de ejemplo." : "Datos de ejemplo.")}
      escena={(paso) => (
        <div className="escena-hotel">
          <div className="marco sin-menu" data-onda={paso === 0 ? "" : undefined}>
            <div className="capa" data-visible={paso !== 1}>
              <Captura
                escritorio="/assets/casos/hotel-reservas.webp"
                celular="/assets/casos/hotel-cel-reservas.webp"
                alt="Calendario de reservas del hotel: una fila por habitación y una barra de color por reserva."
                sizes={ANCHO_ESCENA}
              />
            </div>
            <div className="capa capa-limpieza" data-visible={paso === 1}>
              <Captura
                escritorio="/assets/casos/hotel-limpieza.webp"
                celular="/assets/casos/hotel-cel-limpieza.webp"
                alt="Tablero de limpieza con las habitaciones en limpieza y listas, quién hizo cada una y cuánto tardó."
                sizes={ANCHO_ESCENA}
              />
            </div>
          </div>

          <div
            className="entra entra-celular"
            data-visible={paso === 1}
            data-onda={paso === 1 ? "" : undefined}
          >
            <Celular
              src="/assets/casos/hotel-cel-limpieza.webp"
              alt="El teléfono de quien limpia muestra el aviso: nueva tarea, habitación 301."
              sizes="260px"
            />
          </div>

          <div
            className="entra entra-chat"
            data-visible={paso === 2}
            data-onda={paso === 2 ? "" : undefined}
          >
            <div className="marco">
              <Image
                src="/assets/casos/hotel-atlas-panel.webp"
                alt="El asistente responde qué habitaciones dobles hay libres del viernes al domingo y pregunta a nombre de quién cargar la reserva."
                width={752}
                height={1036}
                sizes="380px"
              />
            </div>
          </div>
        </div>
      )}
    />
  );
}

export function HistoriaMalala({ caso }: { caso: DatosHistoria }) {
  return (
    <Historia
      caso={caso}
      nota={(paso) => (paso === 2 ? "Datos de ejemplo." : "Datos de ejemplo. Podés tocar el ticket.")}
      escena={(paso) => (
        <div className="escena-malala">
          <div className="malala-ticket">
            <DemoReparto paso={paso} />
          </div>
          <div
            className="entra entra-liquidacion"
            data-visible={paso === 2}
            data-onda={paso === 2 ? "" : undefined}
          >
            <div className="marco sin-menu">
              <Captura
                escritorio="/assets/casos/malala-liquidaciones.webp"
                celular="/assets/casos/malala-cel-liquidaciones.webp"
                alt="Liquidaciones de Malala con la comisión acumulada de cada profesional y el total a pagar."
                sizes={ANCHO_ESCENA}
              />
            </div>
          </div>
        </div>
      )}
    />
  );
}
