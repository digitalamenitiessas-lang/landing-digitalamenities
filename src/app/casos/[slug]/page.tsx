import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Captura } from "@/components/captura";
import { Celular } from "@/components/celular";
import { ContactTrigger } from "@/components/contact-trigger";
import { Icon } from "@/components/icon";
import { OptionalLink } from "@/components/optional-link";
import { VisorPantallas } from "@/components/visor-pantallas";
import { casos, getCaso, notaCapturas } from "@/data/casos";
import { caseStudies } from "@/data/site-content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => casos.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const caso = getCaso((await params).slug);
  if (!caso) return {};

  const title = `${caso.nombre}: ${caso.rubro.toLowerCase()}`;
  const url = `/casos/${caso.slug}`;
  // JPG y no webp: WhatsApp no siempre muestra la vista previa en webp.
  const images = [
    { url: `/assets/casos/og-${caso.slug}.jpg`, width: 1200, height: 630, alt: caso.portada.alt }
  ];

  return {
    title,
    description: caso.metaDescripcion,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "es_AR",
      siteName: "Digital Amenities",
      url,
      title,
      description: caso.metaDescripcion,
      images
    },
    twitter: { card: "summary_large_image", title, description: caso.metaDescripcion, images }
  };
}

export default async function CasoPage({ params }: Props) {
  const caso = getCaso((await params).slug);
  if (!caso) notFound();

  const siguiente = casos[(casos.indexOf(caso) + 1) % casos.length];
  const instagram = caseStudies.find((proyecto) => proyecto.slug === caso.slug)?.link;

  return (
    <article className={`ficha ficha-${caso.slug}`}>
      <header className="ficha-portada">
        <div className="container">
          <nav className="ficha-migas" aria-label="Ubicación">
            <Link href="/#proyectos">Proyectos</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{caso.nombre}</span>
          </nav>
          <h1>{caso.titular}</h1>
          <p className="lead">
            <b>
              {caso.nombre}, {caso.rubro.charAt(0).toLowerCase() + caso.rubro.slice(1)}.
            </b>{" "}
            {caso.bajada}
          </p>
        </div>
        <div className="ficha-escena">
          <figure className="container">
            <div className="marco">
              <Captura
                escritorio={caso.portada.escritorio}
                celular={caso.portada.celular}
                alt={caso.portada.alt}
                sizes="(min-width: 1280px) 1200px, 92vw"
                priority
              />
            </div>
            <figcaption>
              <b>{caso.portada.titulo}.</b> {caso.portada.texto}
            </figcaption>
          </figure>
        </div>
      </header>

      <section className="container ficha-relato" aria-label="El proyecto">
        <div>
          <h2>El problema</h2>
          <p>{caso.problema}</p>
        </div>
        <div>
          <h2>Lo que hicimos</h2>
          <p>{caso.solucion}</p>
        </div>
      </section>

      {caso.recorrido ? (
        <section className="section band-white" aria-labelledby="recorrido-title">
          <div className="container">
            <div className="ficha-head">
              <h2 id="recorrido-title">{caso.recorrido.titulo}</h2>
              <p>{caso.recorrido.bajada}</p>
            </div>
            <ol className="recorrido">
              {caso.recorrido.pasos.map((paso, index) => (
                <li key={paso.titulo}>
                  <div className="plano">
                    <Celular src={paso.imagen} alt={paso.alt} sizes="(min-width: 1024px) 270px, 240px" />
                  </div>
                  <h3>
                    <span aria-hidden="true">{index + 1}.</span> {paso.titulo}
                  </h3>
                  <p>{paso.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="pantallas-title">
        <div className="container">
          <div className="ficha-head">
            <h2 id="pantallas-title">El sistema por dentro</h2>
            <p>{notaCapturas}</p>
          </div>
          <div className="plano">
            <VisorPantallas
              pantallas={caso.pantallas}
              etiqueta={`Pantallas de ${caso.nombre}`}
              sizes="(min-width: 1280px) 1104px, 90vw"
            />
          </div>
        </div>
      </section>

      <section className="section band-white" aria-labelledby="funciones-title">
        <div className="container">
          <div className="ficha-head">
            <h2 id="funciones-title">Qué hace el sistema</h2>
          </div>
          <div className="ficha-funciones">
            {caso.funciones.map((grupo) => (
              <div key={grupo.titulo}>
                <h3>{grupo.titulo}</h3>
                <ul>
                  {grupo.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {caso.documentado ? (
            <div className="ficha-resultado">
              <h2>Resultado</h2>
              <p>
                <b>{caso.documentado.dato}</b> {caso.documentado.texto}
              </p>
            </div>
          ) : null}

          {instagram ? (
            <OptionalLink className="link-arrow ficha-instagram" href={instagram}>
              Ver la publicación en Instagram
              <Icon name="arrow-up-right" />
            </OptionalLink>
          ) : null}
        </div>
      </section>

      <section className="section contact on-dark ficha-cierre" id="contacto" aria-labelledby="cierre-title">
        <div className="container">
          <h2 id="cierre-title">
            ¿Tu negocio necesita <strong>algo parecido?</strong>
          </h2>
          <div className="contact-actions">
            <ContactTrigger className="button button-invert" variant="amenity">
              Contanos tu proyecto
              <Icon name="arrow" />
            </ContactTrigger>
            <Link className="button button-ghost" href={`/casos/${siguiente.slug}`}>
              Ver {siguiente.nombre}
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
