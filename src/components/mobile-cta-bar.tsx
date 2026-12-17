"use client";

import { useEffect, useState } from "react";

import { ContactTrigger } from "@/components/contact-trigger";
import { Icon } from "@/components/icon";
import { OptionalLink } from "@/components/optional-link";
import { instagramUrl } from "@/data/site-content";

/**
 * Barra fija de contacto para teléfonos (<640px, el resto lo oculta el CSS).
 * Aparece cuando los botones del hero ya salieron de pantalla y se esconde
 * sobre el botón de Cómo trabajamos, Contacto y el footer, que ya tienen los
 * suyos (así nunca hay dos "Contanos tu proyecto" iguales a la vista).
 */
export function MobileCtaBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const heroActions = document.querySelector(".hero-actions");
    const processCta = document.querySelector(".process-cta");
    const contact = document.getElementById("contacto");
    const footer = document.querySelector(".site-footer");
    const targets = [heroActions, processCta, contact, footer].filter(
      (element): element is Element => element !== null
    );

    if (targets.length === 0) {
      return;
    }

    const intersecting = new Map<Element, boolean>();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => intersecting.set(entry.target, entry.isIntersecting));

      const heroVisible = heroActions ? intersecting.get(heroActions) ?? true : false;
      const otherCtaVisible = [processCta, contact, footer].some(
        (element) => (element ? intersecting.get(element) ?? false : false)
      );

      setVisible(!heroVisible && !otherCtaVisible);
    });

    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, []);

  return (
    <aside
      className={`cta-bar on-dark ${visible ? "is-visible" : ""}`}
      aria-label="Contacto rápido"
      aria-hidden={!visible}
      inert={!visible}
    >
      <ContactTrigger className="button button-invert cta-bar-main" variant="amenity">
        Contanos tu proyecto
        <Icon name="arrow" />
      </ContactTrigger>
      <OptionalLink className="button button-ghost cta-bar-icon" href={instagramUrl}>
        <Icon name="instagram" size={20} />
        <span className="sr-only">Escribinos por Instagram</span>
      </OptionalLink>
    </aside>
  );
}
