"use client";

import type { ReactNode } from "react";

type Variant = "amenity" | "charla";

type ContactTriggerProps = {
  className?: string;
  variant?: Variant;
  children: ReactNode;
};

/** Abre el modal de contacto (ContactModal escucha este evento). */
export function openContactModal(variant: Variant = "amenity") {
  window.dispatchEvent(
    new CustomEvent("open-contact-modal", { detail: { variant } })
  );
}

export function ContactTrigger({
  className,
  variant = "amenity",
  children,
}: ContactTriggerProps) {
  return (
    <button type="button" className={className} onClick={() => openContactModal(variant)}>
      {children}
    </button>
  );
}
