import Link from "next/link";

import { Agua } from "@/components/agua";
import { ContactTrigger } from "@/components/contact-trigger";
import { MuestraGastos } from "@/components/herramientas/muestra-gastos";
import { MuestraTruco } from "@/components/herramientas/muestra-truco";
import { MARGEN, matrizQr } from "@/components/herramientas/qr";
import { Icon } from "@/components/icon";
import { SectionHead } from "@/components/section-head";
import { herramientas } from "@/data/herramientas";
import { siteUrl } from "@/data/site-content";

const ruta = (slug: string) => `/herramientas/${slug}`;

const [truco, gastos, whatsapp] = ["anotador-de-truco", "dividir-gastos", "link-de-whatsapp"].map(
  (slug) => {
    const herramienta = herramientas.find((h) => h.slug === slug);
    if (!herramienta) throw new Error(`Falta la herramienta ${slug}`);
    return herramienta;
  }
);

/** Se arma al compilar: la home no descarga la librería de QR. */
const qr = matrizQr(`${siteUrl}/herramientas`);
const ladoQr = qr.n + MARGEN * 2;

/** Las herramientas gratis, en la home y andando. */
export function HerramientasHome() {
  return (
    <section className="herramientas-home plano" id="herramientas" aria-labelledby="herramientas-title">
      <Agua />
      <div className="container">
        <SectionHead
          titleId="herramientas-title"
          title={
            <>
              Herramientas gratis, <strong>para usar ya.</strong>
            </>
          }
          lead="Funcionan desde el celular, sin registrarse y sin instalar nada."
        />

        <div className="muestras">
          <article className="muestra muestra-grande">
            <p className="muestra-para">{truco.para}</p>
            <h3>{truco.nombre}</h3>
            <MuestraTruco href={ruta(truco.slug)} />
          </article>

          <article className="muestra">
            <p className="muestra-para">{gastos.para}</p>
            <h3>{gastos.nombre}</h3>
            <MuestraGastos />
            <Link className="button button-secondary" href={ruta(gastos.slug)}>
              Dividir los nuestros
              <Icon name="arrow" />
            </Link>
          </article>

          <article className="muestra muestra-whatsapp">
            <div>
              <p className="muestra-para">{whatsapp.para}</p>
              <h3>{whatsapp.nombre}</h3>
              <p className="muestra-texto">
                Escribís tu número y sale el QR para imprimir. Este es de verdad: abre las
                herramientas.
              </p>
              <Link className="button button-secondary" href={ruta(whatsapp.slug)}>
                Hacer el mío
                <Icon name="arrow" />
              </Link>
            </div>
            <svg
              className="muestra-qr"
              viewBox={`0 0 ${ladoQr} ${ladoQr}`}
              role="img"
              aria-label="Código QR que abre las herramientas de Digital Amenities"
              shapeRendering="crispEdges"
            >
              <rect width={ladoQr} height={ladoQr} fill="#fff" />
              <path d={qr.d} />
            </svg>
          </article>
        </div>

        <p className="herramientas-puente">
          ¿Necesitás una así, pero hecha para tu negocio?{" "}
          <ContactTrigger variant="amenity">Contanos tu proyecto</ContactTrigger>
        </p>
      </div>
    </section>
  );
}
