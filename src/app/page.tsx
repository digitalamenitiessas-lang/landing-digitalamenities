import Image from "next/image";
import Link from "next/link";

import { Agua } from "@/components/agua";
import { CaseLogo } from "@/components/case-logo";
import { Celular } from "@/components/celular";
import { ContactModal } from "@/components/contact-modal";
import { ContactTrigger } from "@/components/contact-trigger";
import { HistoriaCasaFe, HistoriaHotel, HistoriaMalala } from "@/components/historia";
import { HerramientasHome } from "@/components/herramientas/herramientas-home";
import { Icon } from "@/components/icon";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { OptionalLink } from "@/components/optional-link";
import { Reveal } from "@/components/reveal";
import { SectionHead } from "@/components/section-head";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { brandAssets } from "@/data/brand-assets";
import { getCaso, type Caso } from "@/data/casos";
import {
  caseStudies,
  faqs,
  featuredProducts,
  instagramUrl,
  processSteps,
  solutions
} from "@/data/site-content";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer }
  }))
};

/** Solo lo que necesita la historia: el resto del caso no viaja al navegador. */
function datosHistoria(slug: Caso["slug"]) {
  const { nombre, rubro, titular, historia } = getCaso(slug)!;
  return { slug, nombre, rubro, titular, historia };
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Ir al contenido
      </a>

      <SiteHeader />
      <ContactModal />

      <main id="contenido">
        {/* ── Portada ──────────────────────────────────────── */}
        <section className="portada" id="top" aria-labelledby="hero-title">
          <div className="container portada-texto">
            <h1 id="hero-title">
              Software a medida para la forma en que <strong>trabaja tu negocio.</strong>
            </h1>
            <div className="portada-lado">
              <p className="lead">
                Hacemos sistemas de gestión, aplicaciones y automatizaciones con IA para negocios y
                empresas. Los de acá abajo ya están funcionando.
              </p>
              <div className="hero-actions">
                <ContactTrigger className="button button-primary" variant="amenity">
                  Contanos tu proyecto
                  <Icon name="arrow" />
                </ContactTrigger>
                <a className="button button-secondary" href="#proyectos">
                  Explorar proyectos
                </a>
              </div>
            </div>
          </div>

          <div className="pileta">
            <Agua />
            <div className="container pileta-escena">
              <figure className="pieza pieza-panel">
                <div className="marco">
                  <Image
                    src="/assets/casos/hotel-reservas.webp"
                    alt="Calendario de reservas del hotel: una fila por habitación y una barra de color por reserva."
                    width={1920}
                    height={1200}
                    sizes="(min-width: 1280px) 900px, (min-width: 640px) 76vw, 1px"
                    priority
                  />
                </div>
                <figcaption>Reservas de un hotel</figcaption>
              </figure>

              <figure className="pieza pieza-celular">
                <Celular
                  src="/assets/casos/casafe-cel-reservar.webp"
                  alt="Reserva de una clase de pilates desde el celular, con los lugares libres de cada horario."
                  sizes="(min-width: 1024px) 270px, (min-width: 640px) 30vw, 56vw"
                  priority
                />
                <figcaption>Una alumna reserva su clase</figcaption>
              </figure>

              <figure className="pieza pieza-chat">
                <div className="marco">
                  <Image
                    src="/assets/casos/hotel-atlas-panel.webp"
                    alt="Conversación con el asistente del hotel: preguntan por una habitación doble y responde con las que están libres."
                    width={752}
                    height={1036}
                    sizes="(min-width: 1024px) 290px, 52vw"
                    priority
                  />
                </div>
                <figcaption>El asistente busca disponibilidad</figcaption>
              </figure>
            </div>
          </div>
          <p className="container nota-demo">
            Pantallas de Hotel Mediterráneo y Casa&nbsp;Fe, con datos de ejemplo.
          </p>
        </section>

        {/* ── Clientes ─────────────────────────────────────── */}
        <section className="clientes" aria-labelledby="clientes-title">
          <div className="container">
            <h2 id="clientes-title">Trabajamos con</h2>
            <ul className="clientes-logos">
              {caseStudies.map((proyecto) => (
                <li key={proyecto.name}>
                  <span className="clientes-logo">
                    <span className="sr-only">{proyecto.name}, </span>
                    <CaseLogo caseStudy={proyecto} sizes="130px" />
                  </span>
                  <span className="clientes-rubro">{proyecto.category}</span>
                </li>
              ))}
            </ul>
            <details className="clientes-mas">
              <summary>Qué hicimos para cada uno</summary>
              <ul>
                {caseStudies.map((proyecto) => (
                  <li key={proyecto.name}>
                    <h3>
                      {proyecto.name} <span>{proyecto.category}</span>
                    </h3>
                    <p>{proyecto.result}</p>
                    {proyecto.slug ? (
                      <Link className="link-arrow" href={`/casos/${proyecto.slug}`}>
                        Ver el caso<span className="sr-only"> de {proyecto.name}</span>
                        <Icon name="arrow" />
                      </Link>
                    ) : proyecto.link ? (
                      <OptionalLink className="link-arrow" href={proyecto.link}>
                        Instagram<span className="sr-only">: publicación de {proyecto.name}</span>
                        <Icon name="arrow-up-right" />
                      </OptionalLink>
                    ) : null}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>

        {/* ── Proyectos ────────────────────────────────────── */}
        <section className="proyectos band-white" id="proyectos" aria-labelledby="proyectos-title">
          {/* Enlace viejo: /#casos circula en publicaciones. */}
          <span id="casos" className="ancla" />
          <div className="container proyectos-head">
            <SectionHead
              titleId="proyectos-title"
              title={
                <>
                  Tres negocios, <strong>tres sistemas distintos.</strong>
                </>
              }
            />
          </div>
          <HistoriaCasaFe caso={datosHistoria("casa-fe")} />
          <HistoriaHotel caso={datosHistoria("hotel-mediterraneo")} />
          <HistoriaMalala caso={datosHistoria("malala")} />
        </section>

        {/* ── Herramientas gratis ──────────────────────────── */}
        <HerramientasHome />

        {/* ── Soluciones ───────────────────────────────────── */}
        <section className="section" id="soluciones" aria-labelledby="soluciones-title">
          <span id="amenity-digital" className="ancla" />
          <div className="container">
            <SectionHead
              titleId="soluciones-title"
              title={
                <>
                  Qué podemos <strong>construir con vos.</strong>
                </>
              }
              lead="Un amenity es ese detalle que hace mejor a un lugar. Nosotros lo hacemos en digital."
            />

            <ul className="soluciones">
              {solutions.map((solution) => (
                <li key={solution.id} className="solucion">
                  <h3>{solution.title}</h3>
                  <p>{solution.description}</p>
                  <ul className="solucion-pruebas" aria-label="Proyectos donde lo hicimos">
                    {solution.proofs.map((proof) => (
                      <li key={proof.label}>
                        {proof.href ? <Link href={proof.href}>{proof.label}</Link> : <b>{proof.label}</b>}
                        : {proof.text}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Cómo trabajamos ──────────────────────────────── */}
        <section
          className="section band-white"
          id="como-trabajamos"
          aria-labelledby="proceso-title"
        >
          <div className="container">
            <div className="process-head">
              <SectionHead
                titleId="proceso-title"
                title={
                  <>
                    Primero entendemos el negocio. <strong>Después escribimos código.</strong>
                  </>
                }
              />
              <ContactTrigger className="button button-primary process-cta" variant="charla">
                Empezar con una charla
                <Icon name="arrow" />
              </ContactTrigger>
            </div>

            <ol className="process-steps">
              {processSteps.map((step, index) => (
                <li key={step.title}>
                  <span className="step-num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <p className="step-ejemplo">
                    <b>En Casa Fe.</b> {step.example}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Productos propios ────────────────────────────── */}
        <section className="productos" id="productos" aria-labelledby="productos-title">
          <div className="container productos-head">
            <Reveal>
              <SectionHead
                titleId="productos-title"
                title={
                  <>
                    También hacemos <strong>productos propios.</strong>
                  </>
                }
                lead="Citify y Countrify son dos apps para vecinos que diseñamos, desarrollamos y mantenemos nosotros."
              />
            </Reveal>
          </div>

          <div className="productos-paneles">
            {featuredProducts.map((product) => (
              <article key={product.name} className={`producto producto-${product.name.toLowerCase()}`}>
                <div className="producto-texto">
                  <span className="producto-logo">
                    <Image
                      src={product.logo}
                      alt={product.alt}
                      fill
                      sizes="160px"
                      className="contain-logo"
                    />
                  </span>
                  <p className="producto-para">{product.eyebrow}</p>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <OptionalLink className="link-arrow" href={product.cta.href}>
                    {product.cta.label}
                    <Icon name="arrow-up-right" />
                  </OptionalLink>
                </div>
                <div className="producto-visual">
                  <div className="marco">
                    <Image
                      src={product.screen.src}
                      alt={product.screen.alt}
                      width={1920}
                      height={1200}
                      sizes="(min-width: 1024px) 620px, 100vw"
                    />
                  </div>
                  <Celular src={product.phone.src} alt={product.phone.alt} sizes="240px" />
                </div>
              </article>
            ))}
          </div>
          <p className="container nota-demo">
            Pantallas de Citify y Countrify, con vecinos y comercios de ejemplo.
          </p>
        </section>

        {/* ── Preguntas frecuentes ─────────────────────────── */}
        <section className="section" id="preguntas" aria-labelledby="preguntas-title">
          <div className="container preguntas">
            <Reveal>
              <SectionHead titleId="preguntas-title" title="Preguntas frecuentes" />
            </Reveal>
            <div className="preguntas-lista">
              {faqs.map((faq) => (
                <details key={faq.question} name="preguntas">
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Contacto ─────────────────────────────────────── */}
        <section
          className="section contact on-dark"
          id="contacto"
          aria-labelledby="contacto-title"
        >
          <Image
            className="contact-seal"
            src={brandAssets.sealSilver.src}
            alt=""
            width={699}
            height={699}
          />
          <div className="container contact-grid">
            <Reveal className="contact-main">
              <h2 id="contacto-title">
                Contanos qué te <strong>complica el día.</strong>
              </h2>
              <p className="lead">
                Dejanos tus datos y dos líneas sobre tu negocio. Te respondemos para coordinar una
                primera charla.
              </p>

              <div className="contact-actions">
                <ContactTrigger className="button button-invert" variant="amenity">
                  Contanos tu proyecto
                  <Icon name="arrow" />
                </ContactTrigger>
                <OptionalLink className="button button-ghost" href={instagramUrl}>
                  <Icon name="instagram" size={18} />
                  Escribinos por Instagram
                </OptionalLink>
              </div>
            </Reveal>

            <Reveal as="dl" className="contact-details" delay={120}>
              <div>
                <dt>Instagram</dt>
                <dd>
                  <OptionalLink href={instagramUrl}>@digital.amenities</OptionalLink>
                </dd>
              </div>
              <div>
                <dt>Ubicación</dt>
                <dd>Tucumán, Argentina</dd>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />

      <MobileCtaBar />

      <script
        type="application/ld+json"
        // Contenido estático propio, no viene de entrada de usuario.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}
