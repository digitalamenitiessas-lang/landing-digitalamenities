import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { ContactTrigger } from "@/components/contact-trigger";
import { Ilustracion } from "@/components/herramientas/ilustracion";
import { Icon } from "@/components/icon";
import { herramientaPorSlug, herramientas, type Herramienta } from "@/data/herramientas";
import { siteUrl } from "@/data/site-content";

const herramienta = (slug: string): Herramienta => {
  const h = herramientaPorSlug(slug);
  if (!h) throw new Error(`Herramienta desconocida: ${slug}`);
  return h;
};

/** Metadata de la página de una herramienta, con su propia URL canónica. */
export function metadataDeHerramienta(slug: string): Metadata {
  const h = herramienta(slug);
  const url = `/herramientas/${h.slug}`;
  return {
    title: h.tituloSeo,
    description: h.descripcionSeo,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "es_AR",
      url,
      siteName: "Digital Amenities",
      title: `${h.tituloSeo} | Digital Amenities`,
      description: h.descripcionSeo
    }
  };
}

type ToolPageProps = {
  slug: string;
  /** El h1; puede llevar una palabra en <strong>. */
  title: ReactNode;
  lead: ReactNode;
  /** La herramienta en sí (componente cliente). */
  children: ReactNode;
  /** Pasos de "Cómo se usa". */
  pasos: string[];
  /** Contenido extra entre la herramienta y "Cómo se usa" (ej. ayudas del truco). */
  extra?: ReactNode;
  /** Preguntas frecuentes: texto real para quien llega desde Google. */
  preguntas?: { pregunta: string; respuesta: string }[];
};

/**
 * Esqueleto común de cada herramienta: migas, título, la herramienta, cómo se
 * usa, preguntas y el puente hacia Digital Amenities.
 */
export function ToolPage({ slug, title, lead, children, extra, pasos, preguntas = [] }: ToolPageProps) {
  const h = herramienta(slug);
  const otras = herramientas.filter((x) => x.slug !== slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: h.nombre,
    url: `${siteUrl}/herramientas/${h.slug}`,
    description: h.descripcionSeo,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Cualquiera (navegador web)",
    inLanguage: "es-AR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" },
    publisher: { "@type": "Organization", name: "Digital Amenities", url: siteUrl }
  };

  return (
    <>
      <section className="tool-hero" aria-labelledby="tool-title">
        <div className="container tool-hero-grid">
          <div>
          <nav className="crumbs" aria-label="Migas de pan">
            <Link href="/herramientas">Herramientas</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{h.nombre}</span>
          </nav>
          <h1 id="tool-title">{title}</h1>
          <p className="lead">{lead}</p>
          </div>
          <Ilustracion slug={h.slug} className="tool-hero-art" />
        </div>
      </section>

      <section className="tool-body" aria-label={h.nombre}>
        <div className="container">{children}</div>
      </section>

      {extra}

      <section className="tool-info" aria-labelledby="como-se-usa">
        <div className="container tool-info-grid">
          <div>
            <h2 id="como-se-usa">Cómo se usa</h2>
            <ol className="tool-steps">
              {pasos.map((paso, i) => (
                <li key={i}>
                  <span className="label-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
            <p className="tool-privacy">
              Todo lo que cargás queda guardado en este navegador. No se manda a ningún servidor y
              no hace falta registrarse.
            </p>
          </div>

          {preguntas.length ? (
            <div>
              <h2>Preguntas frecuentes</h2>
              <dl className="tool-faq">
                {preguntas.map((p) => (
                  <div key={p.pregunta}>
                    <dt>{p.pregunta}</dt>
                    <dd>{p.respuesta}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </section>

      <section className="tool-promo on-dark" aria-labelledby="tool-promo-title">
        <div className="container tool-promo-grid">
          <div>
            <p className="label">Hecho por Digital Amenities</p>
            <h2 id="tool-promo-title">
              Esto es un amenity chiquito. <strong>Imaginate uno para tu negocio.</strong>
            </h2>
            <p className="lead">
              Hacemos sistemas a medida para comercios y empresas: turnos, stock, ventas, cobros y
              asistentes con IA.
            </p>
            <div className="tool-promo-actions">
              <ContactTrigger className="button button-invert" variant="amenity">
                Contanos tu proyecto
                <Icon name="arrow" />
              </ContactTrigger>
              <Link className="button button-ghost" href="/#casos">
                Ver casos
              </Link>
            </div>
          </div>

          {otras.length ? (
            <nav className="tool-others" aria-label="Otras herramientas">
              <p className="label">Otras herramientas</p>
              <ul>
                {otras.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/herramientas/${o.slug}`}>
                      <span>{o.nombre}</span>
                      <Icon name="arrow" size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </section>

      <script
        type="application/ld+json"
        // Contenido estático propio, no viene de entrada de usuario.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
