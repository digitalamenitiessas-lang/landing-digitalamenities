"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { ContactTrigger, openContactModal } from "@/components/contact-trigger";
import { Icon } from "@/components/icon";
import { OptionalLink } from "@/components/optional-link";
import { useActiveSection } from "@/components/use-active-section";
import { brandAssets } from "@/data/brand-assets";
import { instagramUrl, navItems } from "@/data/site-content";

const MENU_ID = "menu-principal";
const COMPACT_QUERY = "(max-width: 1023px)";

// Solo los links a secciones de la home ("/#proyectos") se marcan por scroll; los
// de páginas propias ("/herramientas") se marcan por la ruta.
const sectionId = (href: string) => (href.startsWith("/#") ? href.slice(2) : null);

const SECTION_IDS = navItems
  .filter((item) => !item.mobileOnly)
  .map((item) => sectionId(item.href))
  .filter((id): id is string => id !== null);

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const activeSection = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Necesitamos saber si estamos en el layout compacto para poder marcar el
  // menu como inert cuando esta cerrado: opacity 0 + pointer-events none no lo
  // saca del orden de tabulacion.
  useEffect(() => {
    const media = window.matchMedia(COMPACT_QUERY);
    const sync = () => {
      setIsCompact(media.matches);

      if (!media.matches) {
        setIsOpen(false);
      }
    };

    sync();
    media.addEventListener("change", sync);

    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    navRef.current?.querySelector("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        // preventScroll: el toggle vive en el header sticky y, con el
        // scroll-padding-top del html, Chrome scrollea la página hacia arriba.
        toggleRef.current?.focus({ preventScroll: true });
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  // Cerramos el menú y abrimos el modal desde el toggle: así el modal guarda
  // como "opener" un elemento enfocable (el menú queda inert al cerrarse).
  function openContactFromMenu() {
    setIsOpen(false);
    requestAnimationFrame(() => {
      toggleRef.current?.focus({ preventScroll: true });
      openContactModal("amenity");
    });
  }

  return (
    <header
      className={scrolled ? "site-header is-scrolled" : "site-header"}
    >
      <div className="site-header-inner container">
        <Link
          className="brand-lockup"
          href="/#top"
          aria-label="Digital Amenities, ir al inicio"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src={brandAssets.headerPrimary.src}
            alt={brandAssets.headerPrimary.alt}
            width={2275}
            height={334}
            priority
          />
        </Link>

        {/* Con el menú plegado, las herramientas quedan a un toque igual. */}
        <Link className="header-herramientas" href="/herramientas" onClick={() => setIsOpen(false)}>
          Herramientas
        </Link>

        <button
          type="button"
          ref={toggleRef}
          className="mobile-menu-toggle"
          aria-expanded={isOpen}
          aria-controls={MENU_ID}
          aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id={MENU_ID}
          ref={navRef}
          className={`site-nav ${isOpen ? "is-open" : ""}`}
          aria-label="Navegación principal"
          inert={isCompact && !isOpen}
        >
          <ul className="site-nav-list">
            {navItems.map((item, index) => {
              const id = sectionId(item.href);
              const isActive =
                !item.mobileOnly &&
                (id !== null
                  ? pathname === "/" && activeSection === id
                  : pathname.startsWith(item.href));

              return (
                <li
                  key={item.href}
                  className={item.mobileOnly ? "nav-mobile-only" : undefined}
                  style={{ "--i": index } as CSSProperties}
                >
                  <a
                    href={item.href}
                    aria-current={isActive ? (id !== null ? "location" : "page") : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="nav-text">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="menu-footer">
            <button
              type="button"
              className="button button-primary menu-cta"
              onClick={openContactFromMenu}
            >
              Contanos tu proyecto
              <Icon name="arrow" />
            </button>
            <div className="menu-meta">
              <OptionalLink className="menu-instagram" href={instagramUrl}>
                <Icon name="instagram" size={16} />
                <span className="sr-only">Instagram </span>
                @digital.amenities
                <Icon name="arrow-up-right" size={14} />
              </OptionalLink>
              <span className="menu-place">Tucumán, Argentina</span>
            </div>
          </div>
        </nav>

        <ContactTrigger className="button button-primary button-sm header-cta" variant="amenity">
          Contanos tu proyecto
          <Icon name="arrow" />
        </ContactTrigger>
      </div>
    </header>
  );
}
