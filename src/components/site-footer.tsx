import Image from "next/image";

import { ContactTrigger } from "@/components/contact-trigger";
import { CurrentYear } from "@/components/current-year";
import { OptionalLink } from "@/components/optional-link";
import { brandAssets } from "@/data/brand-assets";
import { featuredProducts, instagramUrl, navItems } from "@/data/site-content";

/**
 * Footer negro compartido entre la home y las páginas internas. En la home va
 * pegado al bloque de contacto, que también es negro.
 */
export function SiteFooter() {
  return (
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
  );
}
