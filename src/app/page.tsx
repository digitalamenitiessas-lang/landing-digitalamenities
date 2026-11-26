import Image from "next/image";

import { CaseLogo } from "@/components/case-logo";
import { ContactModal } from "@/components/contact-modal";
import { ContactTrigger } from "@/components/contact-trigger";
import { CurrentYear } from "@/components/current-year";
import { HeroLottie } from "@/components/hero-lottie";
import { Icon } from "@/components/icon";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { OptionalLink } from "@/components/optional-link";
import { Reveal } from "@/components/reveal";
import { SectionHead } from "@/components/section-head";
import { SiteHeader } from "@/components/site-header";
import { brandAssets } from "@/data/brand-assets";
import {
  amenityPoints,
  capabilities,
  caseStudies,
  ctaLinks,
  featuredProducts,
  heroMetrics,
  instagramUrl,
  navItems,
  processSteps
} from "@/data/site-content";

const stagger = (index: number) => Math.min(index, 3) * 60;

export default function Home() {
  const featuredCase = caseStudies.find((caseStudy) => caseStudy.featured);
  const gridCases = caseStudies.filter((caseStudy) => caseStudy !== featuredCase);

  return (
    <>
      <a className="skip-link" href="#contenido">
        Ir al contenido
      </a>

      <SiteHeader />
      <ContactModal />

      <main id="contenido">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="hero section" id="top" aria-labelledby="hero-title">
          <div className="container">
            <div className="hero-grid">
              <Reveal className="hero-copy">
                <p className="label">Software a medida · Tucumán, Argentina</p>
                <h1 id="hero-title">
                  Construimos lo que a tu negocio todavía le <strong>falta.</strong>
                </h1>
                <p className="lead hero-lead">
                  Desarrollamos el software que ordena tu operación y que tus clientes notan:
                  turnos, stock, ventas y cobros en un solo sistema.
                </p>

                <div className="hero-actions">
                  <ContactTrigger className="button button-primary" variant="amenity">
                    {ctaLinks.primary.label}
                    <Icon name="arrow" />
                  </ContactTrigger>
                  <OptionalLink
                    className="button button-secondary hero-secondary"
                    href={ctaLinks.secondary.href}
                  >
                    {ctaLinks.secondary.label}
                    <Icon name="arrow" className="hero-secondary-icon" />
                  </OptionalLink>
                </div>

                <p className="hero-trust">
                  Ya trabajan con su sistema: Hotel Mediterráneo, Casa&nbsp;Fe, Malala y{" "}
                  {caseStudies.length - 3} negocios más.
                </p>
              </Reveal>

              <Reveal className="hero-visual" delay={120}>
                <figure className="hero-frame">
                  <HeroLottie label="Documentos en papel convirtiéndose en registros digitales" />
                  <figcaption>De papeles y planillas a un sistema propio.</figcaption>
                </figure>
              </Reveal>
            </div>

            <Reveal as="dl" className="stats" delay={200}>
              {heroMetrics.map((metric) => (
                <div key={metric.label}>
                  <dt>{metric.value}</dt>
                  <dd>{metric.label}</dd>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* ── 01 Qué es un amenity digital ─────────────────── */}
        <section className="section" id="amenity-digital" aria-labelledby="amenity-title">
          <div className="container">
            <Reveal>
              <SectionHead
                num="01"
                label="Qué es un amenity digital"
                titleId="amenity-title"
                title={
                  <>
                    Una herramienta propia que mejora la experiencia y{" "}
                    <strong>ordena la operación.</strong>
                  </>
                }
                lead="Como ese detalle que hace mejor a un lugar, pero en digital. Si hoy tu negocio vive entre planillas, WhatsApp y cuadernos, lo pasamos a un sistema hecho a tu medida."
              />
            </Reveal>

            <ol className="points">
              {amenityPoints.map((point, index) => (
                <Reveal as="li" key={point.title} delay={stagger(index)}>
                  <span className="point-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{point.title}</h3>
                  <p>{point.description}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ── 02 Casos ─────────────────────────────────────── */}
        <section className="section band-white" id="casos" aria-labelledby="casos-title">
          <div className="container">
            <Reveal>
              <SectionHead
                num="02"
                label="Casos"
                titleId="casos-title"
                title={
                  <>
                    Negocios que <strong>ya tienen el suyo.</strong>
                  </>
                }
                lead={`${caseStudies.length} negocios que ya trabajan con un sistema hecho a su medida.`}
              />
            </Reveal>

            {featuredCase?.featured ? (
              <Reveal as="article" className="case-featured">
                <div className="case-featured-stat">
                  <p className="stat-value">{featuredCase.featured.stat}</p>
                  <p className="stat-label">{featuredCase.featured.statLabel}</p>
                </div>
                <div className="case-featured-body">
                  {/* Con wordmark de texto no mostramos logo: repetiría el h3. Vuelve
                      solo cuando haya archivo de logo. */}
                  {featuredCase.logo ? (
                    <div className="case-logo-box">
                      <CaseLogo caseStudy={featuredCase} sizes="140px" />
                    </div>
                  ) : null}
                  <p className="case-category">{featuredCase.category}</p>
                  <h3>{featuredCase.name}</h3>
                  <p className="case-featured-text">{featuredCase.featured.body}</p>
                  {featuredCase.link ? (
                    <OptionalLink className="link-arrow" href={featuredCase.link}>
                      Ver el caso en Instagram
                      <Icon name="arrow-up-right" />
                    </OptionalLink>
                  ) : null}
                </div>
              </Reveal>
            ) : null}

            <ul className="case-grid">
              {gridCases.map((caseStudy, index) => (
                <li key={caseStudy.name}>
                  <Reveal as="article" className="case-cell" delay={stagger(index)}>
                    <div className={`case-logo-box${caseStudy.logo ? "" : " is-wordmark"}`}>
                      <CaseLogo caseStudy={caseStudy} />
                    </div>
                    <p className="case-category">{caseStudy.category}</p>
                    <h3>{caseStudy.name}</h3>
                    <p className="case-result">{caseStudy.result}</p>
                    {caseStudy.link ? (
                      <OptionalLink className="link-arrow" href={caseStudy.link}>
                        Ver caso<span className="sr-only"> de {caseStudy.name}</span>
                        <Icon name="arrow-up-right" />
                      </OptionalLink>
                    ) : null}
                  </Reveal>
                </li>
              ))}
            </ul>

            <div className="case-cta">
              <p>¿Tu negocio puede ser el próximo?</p>
              <ContactTrigger className="button button-primary" variant="amenity">
                Contanos tu proyecto
                <Icon name="arrow" />
              </ContactTrigger>
            </div>
          </div>
        </section>

        {/* ── 03 Cómo trabajamos ───────────────────────────── */}
        <section className="section" id="como-trabajamos" aria-labelledby="proceso-title">
          <div className="container">
            <div className="process-layout">
              <div className="process-head">
                <Reveal>
                  <SectionHead
                    num="03"
                    label="Cómo trabajamos"
                    titleId="proceso-title"
                    title={
                      <>
                        Primero entendemos el negocio. <strong>Después escribimos código.</strong>
                      </>
                    }
                    lead="Reemplazamos planillas, WhatsApp y cuadernos por un sistema que entiende cómo trabajás."
                  />
                </Reveal>
              </div>

              <ol className="process-steps">
                {processSteps.map((step, index) => (
                  <Reveal as="li" key={step.title} delay={stagger(index)}>
                    <span className="step-num" aria-hidden="true">
                      {index + 1}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </Reveal>
                ))}
              </ol>
            </div>

            <div className="capabilities-block">
              <p className="label">En todo lo que hacemos</p>
              <ul className="capabilities">
                {capabilities.map((capability, index) => (
                  <Reveal as="li" key={capability.title} delay={stagger(index)}>
                    <h3>{capability.title}</h3>
                    <p>{capability.description}</p>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── 04 Productos propios ─────────────────────────── */}
        <section className="section band-white" id="productos" aria-labelledby="productos-title">
          <div className="container">
            <Reveal>
              <SectionHead
                num="04"
                label="Productos propios"
                titleId="productos-title"
                title={
                  <>
                    Dos plataformas que <strong>ya están funcionando.</strong>
                  </>
                }
                lead="Además de sistemas a medida, desarrollamos y operamos los nuestros."
              />
            </Reveal>

            <ul className="product-list">
              {featuredProducts.map((product, index) => (
                <Reveal as="li" key={product.name} delay={stagger(index)}>
                  <div className="product-plate">
                    <span className="product-plate-logo">
                      <Image
                        src={product.logo}
                        alt={product.alt}
                        fill
                        sizes="(min-width: 1024px) 240px, 40vw"
                        className="contain-logo"
                      />
                    </span>
                  </div>
                  <p className="label">{product.eyebrow}</p>
                  <h3>{product.name}</h3>
                  <p className="product-text">{product.description}</p>
                  <OptionalLink className="link-arrow" href={product.cta.href}>
                    {product.cta.label}
                    <Icon name="arrow-up-right" />
                  </OptionalLink>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Empecemos ────────────────────────────────────── */}
        <section
          className="section contact on-dark"
          id="contacto"
          aria-labelledby="contacto-title"
        >
          <Image
            className="contact-seal"
            src={brandAssets.sealSilver.src}
            alt={brandAssets.sealSilver.alt}
            width={699}
            height={699}
            aria-hidden="true"
          />
          <div className="container contact-grid">
            <Reveal className="contact-main">
              <p className="label">Empecemos</p>
              <h2 id="contacto-title">
                Tu próximo diferencial puede ser un <strong>sistema propio.</strong>
              </h2>
              <p className="lead">Contanos qué necesitás y te decimos por dónde empezar.</p>

              <div className="contact-actions">
                <ContactTrigger className="button button-invert" variant="charla">
                  Coordinar una charla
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
              <div>
                <dt>Hacemos</dt>
                <dd>Sistemas a medida, apps y automatizaciones con IA</dd>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer on-dark">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <Image
                src={brandAssets.footerOnDark.src}
                alt={brandAssets.footerOnDark.alt}
                width={2274}
                height={333}
              />
              <p className="footer-tagline">
                El confort también es <strong>digital.</strong>
              </p>
              <p className="footer-place">Tucumán, Argentina</p>
            </div>

            <nav className="footer-col" aria-label="Secciones">
              <h2 className="footer-title">Secciones</h2>
              <ul>
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a className="footer-link" href={item.href}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="footer-col">
              <h2 className="footer-title">Contacto</h2>
              <ul>
                <li>
                  <ContactTrigger className="footer-link" variant="amenity">
                    Contanos tu proyecto
                  </ContactTrigger>
                </li>
                <li>
                  <OptionalLink className="footer-link" href={instagramUrl}>
                    Instagram
                  </OptionalLink>
                </li>
              </ul>
            </div>

            <div className="footer-col footer-col-products">
              <h2 className="footer-title">Productos</h2>
              <ul>
                {featuredProducts.map((product) => (
                  <li key={product.name}>
                    <OptionalLink className="footer-link" href={product.cta.href}>
                      {product.cta.href?.replace(/^https?:\/\//, "") ?? product.name}
                    </OptionalLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © <CurrentYear /> Digital Amenities
            </span>
            <span>Hecho en Tucumán</span>
            <a className="footer-link" href="#top">
              Volver arriba <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </footer>

      <MobileCtaBar />
    </>
  );
}
