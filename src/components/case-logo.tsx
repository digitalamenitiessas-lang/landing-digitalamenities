import Image from "next/image";
import type { CSSProperties } from "react";

import type { CaseStudy } from "@/data/site-content";

type CaseLogoProps = {
  caseStudy: CaseStudy;
  sizes?: string;
};

/**
 * Logo del cliente en escala de grises. Va con alt vacío porque el h3 de la
 * tarjeta ya dice el nombre. Si no hay archivo, dibuja un wordmark de texto
 * monocromo en la misma caja.
 */
export function CaseLogo({ caseStudy, sizes = "(max-width: 639px) 64px, 140px" }: CaseLogoProps) {
  const { logo, logoScale, wordmark, name } = caseStudy;

  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        fill
        sizes={sizes}
        className="contain-logo case-logo-img"
        style={{ "--logo-scale": logoScale ?? 1 } as CSSProperties}
      />
    );
  }

  if (wordmark === "oakland") {
    return (
      <span className="wm wm-oakland" aria-hidden="true">
        <b>Oakland</b>
        <small>Institute</small>
      </span>
    );
  }

  if (wordmark === "eltata") {
    return (
      <span className="wm wm-eltata" aria-hidden="true">
        El Tata
      </span>
    );
  }

  return (
    <span className="wm wm-casafe" aria-hidden="true">
      {wordmark === "casafe" ? "Casa Fe" : name}
    </span>
  );
}
