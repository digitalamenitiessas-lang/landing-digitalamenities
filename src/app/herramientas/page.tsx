import type { Metadata } from "next";
import Link from "next/link";

import { ContactTrigger } from "@/components/contact-trigger";
import { Ilustracion } from "@/components/herramientas/ilustracion";
import { Icon } from "@/components/icon";
import { herramientas } from "@/data/herramientas";

const description =
  "Herramientas gratis de Digital Amenities para el celular: anotador de truco, dividir gastos entre amigos y generador de link de WhatsApp con QR. Sin registrarse.";

export const metadata: Metadata = {
  title: "Herramientas gratis",
  description,
  alternates: { canonical: "/herramientas" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "/herramientas",
    siteName: "Digital Amenities",
    title: "Herramientas gratis | Digital Amenities",
    description
  }
};

export default function HerramientasPage() {
  return (
    <>
      <section className="tool-hero" aria-labelledby="herramientas-title">
        <div className="container">
          <p className="label">Herramientas gratis</p>
          <h1 id="herramientas-title">
            Pequeños amenities digitales, <strong>para usar ya.</strong>
          </h1>
          <p className="lead">
            Herramientas simples que hicimos para el día a día. Funcionan desde el celular, sin
            registrarse y sin instalar nada.
          </p>
        </div>
      </section>

      <section className="tool-body" aria-label="Herramientas">
        <div className="container">
          <ul className="tool-list">
            {herramientas.map((h) => (
              <li key={h.slug}>
                <Link className="tool-card" href={`/herramientas/${h.slug}`}>
                  <span className="tool-card-art">
                    <Ilustracion slug={h.slug} />
                  </span>
                  <span className="tool-card-para">{h.para}</span>
                  <h2>{h.nombre}</h2>
                  <p>{h.bajada}</p>
                  <span className="tool-card-cta">
                    Abrir
                    <Icon name="arrow" size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="tool-list-cta">
            <p>¿Necesitás una herramienta así, pero hecha para tu negocio?</p>
            <ContactTrigger className="button button-primary" variant="amenity">
              Contanos tu proyecto
              <Icon name="arrow" />
            </ContactTrigger>
          </div>
        </div>
      </section>
    </>
  );
}
