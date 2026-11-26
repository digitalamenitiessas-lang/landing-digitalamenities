"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { ContactTrigger, openContactModal } from "@/components/contact-trigger";
import { Icon } from "@/components/icon";
import { OptionalLink } from "@/components/optional-link";
import { useActiveSection } from "@/components/use-active-section";
import { brandAssets } from "@/data/brand-assets";
import { instagramUrl, navItems } from "@/data/site-content";

const MENU_ID = "menu-principal";
const COMPACT_QUERY = "(max-width: 1023px)";

const SECTION_IDS = navItems
  .filter((item) => !item.mobileOnly)
  .map((item) => item.href.replace("#", ""));

export function SiteHeader() {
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
        <a
          className="brand-lockup"
          href="#top"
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
        </a>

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
              const id = item.href.replace("#", "");
              const isActive = !item.mobileOnly && activeSection === id;

              return (
                <li
                  key={item.href}
                  className={item.mobileOnly ? "nav-mobile-only" : undefined}
                  style={{ "--i": index } as CSSProperties}
                >
                  <a
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="label-num nav-num" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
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
